// Release-host step: packs the exact source of the bundled yt-dlp and Deno executables
// into one archive that is published beside the installers (GPLv3 section 6d, LGPL 2.1 section 6d, MPL 2.0 section 3.2).
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {copyFileSync,existsSync,mkdirSync,mkdtempSync,readFileSync,renameSync,rmSync,statSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {fileIdentity,verifyFile} from './prepare-youtube-tools.mjs';

const root=fileURLToPath(new URL('../',import.meta.url)),resource=join(root,'src-tauri/resources/youtube');
const read=name=>JSON.parse(readFileSync(join(resource,name),'utf8'));
export const sourceArchiveName=version=>`Ten-Tenths-Telemetry_${version}_third-party-sources.tar`;
export function lockedCrates(lock){
 return lock.split('[[package]]').slice(1).flatMap(block=>{
  const field=name=>block.match(new RegExp(`^${name} = "([^"]+)"$`,'m'))?.[1];
  const name=field('name'),version=field('version'),source=field('source'),sha256=field('checksum');
  if(!source)return [];
  assert.equal(source,'registry+https://github.com/rust-lang/crates.io-index',`Unsupported crate source: ${name}`);
  assert(/^[\w-]+$/.test(name)&&/^[\w.+-]+$/.test(version)&&/^[a-f0-9]{64}$/.test(sha256),`Invalid locked crate: ${name}`);
  return [{file:`deno-crates/${name}-${version}.crate`,url:`https://static.crates.io/crates/${name}/${name}-${encodeURIComponent(version)}.crate`,sha256}];
 });
}
async function download(input,destination){
 if(existsSync(destination)){await verifyFile(destination,input);return;}
 mkdirSync(dirname(destination),{recursive:true});
 for(let attempt=1;;attempt++)try{
  const response=await fetch(input.url,{signal:AbortSignal.timeout(300000)});
  assert(response.ok,`Source download failed: HTTP ${response.status} (${input.url})`);
  writeFileSync(`${destination}.partial`,Buffer.from(await response.arrayBuffer()));
  await verifyFile(`${destination}.partial`,input);renameSync(`${destination}.partial`,destination);return;
 }catch(error){rmSync(`${destination}.partial`,{force:true});if(attempt===4)throw error;await new Promise(done=>setTimeout(done,1000*2**attempt));}
}
async function downloadAll(inputs,directory){
 const queue=[...inputs];
 await Promise.all(Array.from({length:12},async()=>{for(let input;(input=queue.shift());)await download(input,join(directory,input.file));}));
}
export async function assemble(output,version,cache=join(root,'.tools/third-party-sources')){
 assert.match(version,/^\d+\.\d+\.\d+$/,'Invalid version');
 // FFmpeg's source is installed with the app itself.
 const archives=[...read('corresponding-sources.json').archives,...read('manifest.json').sourceArchives.filter(item=>!item.file.startsWith('ffmpeg-'))];
 const files=archives.map(item=>item.file);assert.equal(new Set(files).size,files.length,'Duplicate source archive');
 await downloadAll(archives,cache);
 const deno=archives.find(item=>/^deno-.*-src\.tar\.gz$/.test(item.file));
 const crates=lockedCrates(execFileSync('tar',['-xzOf',join(cache,deno.file),'deno/Cargo.lock'],{encoding:'utf8',maxBuffer:2**26}));
 assert(crates.length>1000&&crates.some(item=>item.file.startsWith('deno-crates/v8-')),'Incomplete Deno crate list');
 await downloadAll(crates,cache);
 const stage=mkdtempSync(join(tmpdir(),'ttt-sources-')),name=sourceArchiveName(version),folder=name.replace(/\.tar$/,'');
 try{
  const inputs=[...archives,...crates];
  for(const {file} of inputs){mkdirSync(dirname(join(stage,folder,file)),{recursive:true});copyFileSync(join(cache,file),join(stage,folder,file));}
  for(const file of ['SOURCES.md','NOTICE.md','manifest.json','corresponding-sources.json','GPL-3.0.txt','YT_DLP_THIRD_PARTY_LICENSES.txt','YT_DLP_ADDITIONAL_LICENSES.txt','DENO_LICENSE.md','DENO_THIRD_PARTY_LICENSES.txt'])copyFileSync(join(resource,file),join(stage,folder,file));
  writeFileSync(join(stage,folder,'SHA256SUMS'),inputs.map(item=>`${item.sha256}  ${item.file}\n`).sort().join(''));
  mkdirSync(output,{recursive:true});
  execFileSync('tar',['-cf',join(output,name),'-C',stage,folder],{stdio:'inherit'});
 }finally{rmSync(stage,{recursive:true,force:true});}
 const path=join(output,name),identity=await fileIdentity(path);
 assert(statSync(path).size<2**31,'GitHub release assets must stay below 2 GiB');
 console.log(`${name}: ${archives.length} archives, ${crates.length} Deno crates, ${identity.bytes} bytes, SHA-256 ${identity.sha256}`);
 return {path,name,size:identity.bytes,sha256:identity.sha256};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))await assemble(resolve(process.argv[2]),process.argv[3]);
