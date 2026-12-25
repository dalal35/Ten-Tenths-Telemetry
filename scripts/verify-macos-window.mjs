// Hosted check: move and resize the packaged Mac app, quit, and confirm that it
// reopens in the same place. It drives System Events and clears the app's saved
// window frame, so it refuses to run on a personal Mac.
import {strict as assert} from 'node:assert';
import {execFileSync,spawn} from 'node:child_process';
import {join,resolve} from 'node:path';
import {setTimeout as pause} from 'node:timers/promises';
assert.equal(process.platform,'darwin','Run on macOS');
assert.equal(process.env.GITHUB_ACTIONS,'true','Only runs on a disposable GitHub-hosted Mac');
const bundle=resolve(process.argv[2]??'src-tauri/target/aarch64-apple-darwin/release/bundle/macos/Ten Tenths Telemetry.app');
const domain='com.dalal35.apextelemetry',key='NSWindow Frame main',name='apex-telemetry';
const osascript=source=>execFileSync('osascript',['-e',source],{encoding:'utf8',timeout:30000}).trim();
const inWindow=action=>osascript(`tell application "System Events" to tell process "${name}" to ${action}`);
let app;
async function launch(){
 app=spawn(join(bundle,'Contents/MacOS',name),{stdio:'inherit'});
 for(let i=0;i<60;i++){
  assert.equal(app.exitCode,null,'The app must stay open');
  try{if(inWindow('count windows')==='1'){await pause(2000);return;}}catch(error){if(i===59)throw error;}
  await pause(500);
 }
 throw new Error('The main window did not open');
}
const frame=()=>inWindow('get {position, size} of window 1').split(',').map(Number);
async function quit(){
 osascript(`tell application id "${domain}" to quit`);
 for(let i=0;i<60&&app.exitCode===null;i++)await pause(250);
 assert.equal(app.exitCode,0,'The app must quit normally');
}
try{
 try{execFileSync('defaults',['delete',domain,key],{stdio:'ignore'});}catch{}
 await launch();
 const initial=frame();
 inWindow('set size of window 1 to {820, 610}');inWindow('set position of window 1 to {90, 70}');await pause(1000);
 const moved=frame();
 assert.notDeepEqual(moved,initial,'The test must actually move the window');
 await quit();
 await launch();
 assert.deepEqual(frame(),moved,'The app must reopen where it was closed');
 await quit();
 console.log(`PASS: window reopened at ${moved} (first launch: ${initial})`);
}finally{if(app?.exitCode===null)app.kill('SIGKILL');}
