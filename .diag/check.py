# Disposable check: packaged Mac app downloads and plays a YouTube video. Hosted runner only.
import hashlib,json,os,shutil,subprocess as sp,sys,time
from pathlib import Path
assert sys.platform=='darwin' and os.environ.get('RUNNER_ENVIRONMENT')=='github-hosted'
here=Path(__file__).parent; out=Path(os.environ['OUT']); out.mkdir(parents=True,exist_ok=True)
ID='com.dalal35.apextelemetry'; home=Path.home()
data=home/'Library/Application Support'/ID; cache=home/'Library/Caches'/ID/'youtube-v1'
assert not data.exists() and not cache.exists()
app=Path('/Applications/Ten Tenths Telemetry.app'); exe=app/'Contents/MacOS/apex-telemetry'
def run(*a,**k): 
    print('+',*a,flush=True); return sp.run([str(x) for x in a],text=True,capture_output=True,**k)
def shot(n):
    r=run('screencapture','-x',out/f'{n}.png'); print(r.returncode,r.stderr)
def osa(s):
    r=run('osascript','-e',s,timeout=60); print(r.stdout[-6000:],r.stderr[-800:],flush=True); return r
vid=os.environ.get('VID','M7lc1UVf-VE'); url=f'https://www.youtube.com/watch?v={vid}'
r=run(exe,'--youtube-self-check','download',cache,url,timeout=600)
(out/'download.txt').write_text(f'exit {r.returncode}\n{r.stdout}\n{r.stderr}'); print(r.returncode,r.stdout[-1500:],r.stderr[-3000:],flush=True)
real=r.returncode==0
if real:
    e=json.loads((cache/vid/'entry.json').read_text())
else:   # YouTube may refuse datacentre addresses; still exercise cached playback with a synthetic clip.
    shutil.rmtree(cache/vid,ignore_errors=True); (cache/vid).mkdir(parents=True)
    clip=here/'long.mp4'; shutil.copy(clip,cache/vid/'media.mp4'); b=clip.read_bytes()
    ffp=app/'Contents/MacOS/ffprobe'
    p=json.loads(run(ffp,'-v','error','-show_entries','stream=time_base,start_time:format=duration','-of','json',clip).stdout); print(p)
    e=dict(version=1,playbackProfile='mp4-1s',videoId=vid,url=url,size=len(b),sha256=hashlib.sha256(b).hexdigest(),durationSeconds=float(p['format']['duration']),trackStartSeconds=float(p['streams'][0]['start_time']),timebaseTimescale=int(p['streams'][0]['time_base'].split('/')[1]),lastUsedMs=1,toolVersions={})
    (cache/vid/'entry.json').write_text(json.dumps(e))
(cache/'settings.json').unlink(missing_ok=True)
print('PLAYBACK SOURCE:', 'real YouTube download' if real else 'synthetic clip')
Path('/tmp/ttt-fixtures').mkdir(exist_ok=True)
shutil.copy(here/'synthetic-a.bin','/tmp/ttt-fixtures/synthetic-a.xrk')
data.mkdir(parents=True); lib=json.loads((here/'library.json').read_text()); en=lib['entries'][0]
lap=json.loads((here/'lap.json').read_text())
en['workspace']=dict(contentVersion=en['contentVersion'],primary=lap['id'],comparison=None,channels=[],axis='distance',layout='comfortable',zoom=None,view='video',
 video=dict(version=1,sessionId=en['id'],contentVersion=en['contentVersion'],selectedSegmentId=None,segments=[],preferences=dict(panelHeight=400,playbackRate=1,pausedVideoTime=0),
 source=dict(type='youtube',url=url,videoId=vid,cache={k:e[k] for k in('sha256','size','durationSeconds','trackStartSeconds')})))
lib['activeSessionId']=en['id']; (data/'library.json').write_text(json.dumps(lib))
log=open(out/'app.log','w'); p=sp.Popen([str(exe)],stdout=log,stderr=log); time.sleep(20)
print('running',p.poll()); assert p.poll() is None,'app exited at launch'
osa(f'tell application "System Events" to set frontmost of (first process whose unix id is {p.pid}) to true'); shot('1-loaded')
osa(f'tell application "System Events" to tell (first process whose unix id is {p.pid}) to get {{name, position, size}} of window 1')
# K is the app's own play/pause shortcut. It needs the page focused; tab focus first.
def dump(n):
    r=osa(f'''tell application "System Events" to tell (first process whose unix id is {p.pid})
set out to ""
repeat with e in (entire contents of window 1)
try
set out to out & (role of e) & "|" & (description of e) & "|" & (name of e) & "|" & (value of e) & linefeed
end try
end repeat
return out
end tell'''); (out/f'{n}.txt').write_text(r.stdout+r.stderr)
osa(f'''tell application "System Events" to tell (first process whose unix id is {p.pid})
repeat with e in (entire contents of window 1)
try
if role of e is "AXButton" and (name of e is "Play" or description of e is "Play") then
click e
return "clicked Play"
end if
end try
end repeat
return "Play not found"
end tell'''); time.sleep(1); shot('2-playing'); time.sleep(3); shot('3-playing-later'); dump('ax')
print('running',p.poll()); lib=json.loads((data/'library.json').read_text()); print(json.dumps(lib['entries'][0]['workspace'].get('video'),indent=1))
osa(f'tell application "System Events" to tell (first process whose unix id is {p.pid}) to keystroke "q" using command down'); time.sleep(4)
print('exit after quit',p.poll()); p.poll() is None and p.kill()
