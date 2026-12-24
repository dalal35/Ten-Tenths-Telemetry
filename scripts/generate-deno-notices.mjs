// Build-host tool: regenerates DENO_THIRD_PARTY_LICENSES.txt after a pinned Deno change.
// Usage: node scripts/generate-deno-notices.mjs <directory containing the extracted deno_src.tar.gz>
// Needs cargo and network access. Review the diff; the output is a checked-in release input.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync,readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {basename,dirname,join,relative,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const targets=['x86_64-pc-windows-msvc','aarch64-apple-darwin'];
const root=fileURLToPath(new URL('../',import.meta.url)),resource=join(root,'src-tauri/resources/youtube');
const deno=resolve(process.argv[2]??'');
const pins=JSON.parse(readFileSync(join(root,'scripts/deno-notice-sources.json'),'utf8'));
const version=JSON.parse(readFileSync(join(resource,'manifest.json'),'utf8')).tools.deno.version;
assert.equal(pins.denoVersion,version,'Review deno-notice-sources.json for the new Deno version first');
assert(readFileSync(join(deno,'cli/Cargo.toml'),'utf8').includes(`version = "${version}"`),'Wrong Deno source directory');

const walk=directory=>readdirSync(directory,{withFileTypes:true}).flatMap(entry=>{const path=join(directory,entry.name);return entry.isDirectory()?walk(path):entry.isFile()?[path]:[];});
// Dependencies linked into the executable: normal edges only, without compile-time proc macros.
function linkedCrates(target){
 const data=JSON.parse(execFileSync('cargo',['metadata','--locked','--format-version','1','--filter-platform',target,'--manifest-path',join(deno,'cli/Cargo.toml')],{encoding:'utf8',cwd:deno,maxBuffer:2**28,stdio:['ignore','pipe','inherit']}));
 const packages=new Map(data.packages.map(item=>[item.id,item])),nodes=new Map(data.resolve.nodes.map(node=>[node.id,node]));
 const seen=new Set(),queue=[data.packages.find(item=>item.name==='deno').id];
 while(queue.length){
  const id=queue.pop();if(seen.has(id))continue;seen.add(id);
  for(const edge of nodes.get(id).deps)if(edge.dep_kinds.some(kind=>kind.kind===null)&&!packages.get(edge.pkg).targets.some(item=>item.kind.includes('proc-macro')))queue.push(edge.pkg);
 }
 return [...seen].map(id=>packages.get(id)).filter(item=>item.source);
}
const crates=new Map();
for(const target of targets)for(const item of linkedCrates(target))crates.set(`${item.name}@${item.version}`,item);

const texts=new Map();
const clean=text=>text.replaceAll('\r\n','\n').replace(/[ \t]+$/gm,'').trim();
function add(text,component){
 text=clean(text);if(!text)return;
 // The Apache appendix only differs in its example copyright line; print the licence once.
 const words=text.replace(/\s+/g,' ');
 const key=/Apache License Version 2\.0, January 2004/.test(words)&&words.length<12500?'apache-2.0':words;
 if(!texts.has(key))texts.set(key,{text,components:new Set()});
 texts.get(key).components.add(component);
}
async function load(url){
 if(url.startsWith('deno-source:'))return readFileSync(join(deno,url.slice(12)),'utf8');
 const response=await fetch(url,{signal:AbortSignal.timeout(60000)});assert(response.ok,`HTTP ${response.status}: ${url}`);return response.text();
}
for(const component of pins.components)for(const url of component.urls)add(await load(url),component.name);

const generic=[];
for(const [id,item] of [...crates].sort(([a],[b])=>a.localeCompare(b))){
 const directory=dirname(item.manifest_path);
 const files=walk(directory).filter(path=>/licen[sc]e|copying|notice|copyright/i.test(basename(path))&&!/\.(rs|py|c|h|go|js|ts|html|toml|json|sh|pl)$/i.test(path));
 let found=false;
 for(const path of files){
  const text=readFileSync(path,'utf8');
  // Dual-licensed native code is used under its permissive option (zstd, liblzma), so its unused GPL text is left out.
  if(/^\s*(The )?GNU (LESSER |LIBRARY )?GENERAL PUBLIC LICENSE/im.test(text.slice(0,400)))continue;
  add(text,id);found=true;
 }
 if(!found&&pins.crateLicenses[id]){add(await load(pins.crateLicenses[id]),id);found=true;}
 if(!found&&/^Apache-2\.0( WITH LLVM-exception)?$/.test(item.license??'')){texts.get(item.license.includes('LLVM')?[...texts.keys()].find(key=>key.includes('LLVM Exceptions')):'apache-2.0').components.add(id);found=true;}
 if(!found){assert(/\bMIT\b/.test(item.license??''),`No licence text for ${id}: ${item.license}`);generic.push(`${id}: Copyright (c) ${item.authors.map(author=>author.replace(/\s*<.*>/,'')).join(', ')||`the ${item.name} authors`} (${item.repository??'https://crates.io/crates/'+item.name})`);}
}
// Copyright headers of third-party code embedded as JavaScript, TypeScript or Rust source in Deno itself.
const headers=new Map();
for(const directory of ['ext','runtime','cli','libs'])for(const path of walk(join(deno,directory))){
 const name=relative(deno,path).replaceAll('\\','/');
 if(!/\.(js|mjs|ts|rs)$/.test(name)||/(^|\/)(tests?|testdata|benches|examples|bench)(\/|\.|_)|cli\/tsc\/dts\/|00_typescript/.test(name))continue;
 const comments=readFileSync(path,'utf8').match(/(?:^[ \t]*\/\/.*\n?)+|\/\*[\s\S]*?\*\//gm)??[];
 for(const comment of comments){
  if(!/Copyright/i.test(comment)||comment.length>8000)continue;
  const text=clean(comment.replace(/^[ \t]*(\/\/+|\/\*+!?|\*+\/|\*)[ \t]?/gm,'').replace(/\*\/\s*$/,'')).split('\n').filter(line=>!/the Deno authors|deno-lint|deno-fmt|^@ts-/i.test(line)).join('\n').trim();
  if(!/Copyright/i.test(text))continue;
  if(!headers.has(text))headers.set(text,[]);headers.get(text).push(name);
 }
}
const denoLicense=clean(readFileSync(join(resource,'DENO_LICENSE.md'),'utf8')),mit=denoLicense.slice(denoLicense.indexOf('Permission is hereby granted'));
const rule='='.repeat(80);
const lines=[
 `THIRD-PARTY LICENSES: DENO ${version}`,'',
 `Deno itself is MIT licensed (DENO_LICENSE.md). This file covers the code compiled into the official Windows x64 and macOS arm64 executables: ${crates.size} Rust crates, V8 and its libraries, and embedded JavaScript.`,
 'Generated by scripts/generate-deno-notices.mjs from the pinned Deno source and its Cargo.lock.','',
 'LGPL NOTICE: V8 contains sine and cosine routines from the GNU C Library (glibc), Copyright (C) Free Software Foundation, Inc., used under the GNU Lesser General Public License, version 2.1 or later. The licence text is below. You may modify that library and relink Deno with it, and reverse engineer Deno to debug such modifications. The complete source is described in SOURCES.md.','',
 'MPL-2.0 NOTICE: these crates are used unmodified under the Mozilla Public License 2.0: '+[...crates].filter(([,item])=>/MPL/.test(item.license??'')).map(([id])=>id).join(', ')+'. Their source is available as described in SOURCES.md.','',
 rule,'COMPONENTS','',
 ...pins.components.map(component=>`${component.name} | ${component.license}`),'',
 ...[...crates].map(([id,item])=>`${id} | ${item.license??'see licence text'}`).sort(),'',
];
for(const {text,components} of texts.values())lines.push(rule,`Applies to: ${[...components].join(', ')}`,rule,'',text,'');
lines.push(rule,'Crates that declare the MIT licence but publish no licence file. Copyright holders are taken from their package metadata.',rule,'',...generic,'',mit,'');
lines.push(rule,'Copyright headers of third-party code embedded in Deno source files. "MIT license" refers to the MIT text above.',rule,'');
for(const [text,files] of headers)lines.push(`Files: ${files.slice(0,8).join(', ')}${files.length>8?` and ${files.length-8} more`:''}`,'',text,'','-'.repeat(40),'');
writeFileSync(join(resource,'DENO_THIRD_PARTY_LICENSES.txt'),lines.join('\n').replace(/\n+$/,'\n'));
console.log(`${crates.size} crates, ${pins.components.length} other components, ${texts.size} licence texts, ${generic.length} crates without a published licence file, ${headers.size} embedded copyright headers`);
console.log(generic.join('\n'));
