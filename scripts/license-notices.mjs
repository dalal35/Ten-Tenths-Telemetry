// Shared by the notice generators: which crates are linked into an executable, and their licence texts.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,readdirSync} from 'node:fs';
import {basename,dirname,join} from 'node:path';

const targets=['x86_64-pc-windows-msvc','aarch64-apple-darwin'];
export const walk=directory=>readdirSync(directory,{withFileTypes:true}).flatMap(entry=>{const path=join(directory,entry.name);return entry.isDirectory()?walk(path):entry.isFile()?[path]:[];});
// Dependencies linked into the executable: normal edges only, without compile-time proc macros.
function crateGraph(manifest,rootName,target){
 const data=JSON.parse(execFileSync('cargo',['metadata','--locked','--format-version','1','--filter-platform',target,'--manifest-path',manifest],{encoding:'utf8',cwd:dirname(manifest),maxBuffer:2**28,stdio:['ignore','pipe','inherit']}));
 const packages=new Map(data.packages.map(item=>[item.id,item])),nodes=new Map(data.resolve.nodes.map(node=>[node.id,node]));
 const seen=new Set(),queue=[data.packages.find(item=>item.name===rootName).id];
 while(queue.length){
  const id=queue.pop();if(seen.has(id))continue;seen.add(id);
  for(const edge of nodes.get(id).deps)if(edge.dep_kinds.some(kind=>kind.kind===null)&&!packages.get(edge.pkg).targets.some(item=>item.kind.includes('proc-macro')))queue.push(edge.pkg);
 }
 return [...seen].map(id=>packages.get(id)).filter(item=>item.source);
}
export function linkedCrates(manifest,rootName){
 const crates=new Map();
 for(const target of targets)for(const item of crateGraph(manifest,rootName,target))crates.set(`${item.name}@${item.version}`,item);
 return new Map([...crates].sort(([a],[b])=>a.localeCompare(b)));
}
export const clean=text=>text.replaceAll('\r\n','\n').replace(/[ \t]+$/gm,'').trim();
export async function load(url){
 if(url.startsWith('repository:'))return readFileSync(new URL(`../${url.slice(11)}`,import.meta.url),'utf8');
 const response=await fetch(url,{signal:AbortSignal.timeout(60000)});assert(response.ok,`HTTP ${response.status}: ${url}`);return response.text();
}
export function licenseCollector(){
 const texts=new Map();
 function add(text,component){
  text=clean(text);if(!text)return;
  // The Apache appendix only differs in its example copyright line; print the licence once.
  const words=text.replace(/\s+/g,' ');
  const key=/Apache License Version 2\.0, January 2004/.test(words)&&words.length<12500?'apache-2.0':words;
  if(!texts.has(key))texts.set(key,{text,components:new Set()});
  texts.get(key).components.add(component);
 }
 // Adds every crate's own licence files, then a pinned upstream copy. Returns MIT crates that publish no text at all.
 async function addCrates(crates,pinned){
  const generic=[];
  for(const [id,item] of crates){
   const directory=dirname(item.manifest_path);
   const files=walk(directory).filter(path=>/licen[sc]e|copying|notice|copyright/i.test(basename(path))&&!/\.(rs|py|c|h|go|js|ts|html|toml|json|sh|pl)$/i.test(path));
   let found=false;
   for(const path of files){
    const text=readFileSync(path,'utf8');
    // Dual-licensed native code is used under its permissive option (zstd, liblzma), so its unused GPL text is left out.
    if(/^\s*(The )?GNU (LESSER |LIBRARY )?GENERAL PUBLIC LICENSE/im.test(text.slice(0,400)))continue;
    add(text,id);found=true;
   }
   if(!found&&pinned[id]){add(await load(pinned[id]),id);found=true;}
   if(!found&&/^Apache-2\.0( WITH LLVM-exception)?$/.test(item.license??'')){texts.get(item.license.includes('LLVM')?[...texts.keys()].find(key=>key.includes('LLVM Exceptions')):'apache-2.0').components.add(id);found=true;}
   if(!found){assert(/\bMIT\b/.test(item.license??''),`No licence text for ${id}: ${item.license}`);generic.push(`${id}: Copyright (c) ${item.authors.map(author=>author.replace(/\s*<.*>/,'')).join(', ')||`the ${item.name} authors`} (${item.repository??'https://crates.io/crates/'+item.name})`);}
  }
  return generic;
 }
 return {texts,add,addCrates};
}
