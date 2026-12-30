"""Stream deterministic browser frames to ffmpeg without a frame directory."""
import argparse, base64, math, os, shutil, subprocess, tempfile, wave
from pathlib import Path
from playwright.sync_api import sync_playwright, Error

p=argparse.ArgumentParser()
p.add_argument('page',type=Path)
p.add_argument('output',type=Path)
p.add_argument('--fps',type=int,default=30,choices=[24,25,30,50,60])
p.add_argument('--browser',default=os.environ.get('CHROME_PATH'))
p.add_argument('--from-sec',type=float,default=0)
p.add_argument('--to-sec',type=float)
p.add_argument('--tmp',type=Path,help='Existing scratch directory')
a=p.parse_args()
if not a.page.is_file() or a.page.suffix.lower()!='.html': p.error('Expected trusted local .html')
if a.output.exists() or a.output.suffix.lower()!='.mp4': p.error('Use a new .mp4 path')
if not shutil.which('ffmpeg'): p.error('ffmpeg is required')
def browser(pw):
    if a.browser:
        return pw.chromium.launch(executable_path=a.browser)
    for channel in ['msedge','chrome',None]:
        try: return pw.chromium.launch(channel=channel)
        except Error: pass
    raise RuntimeError('Set CHROME_PATH or install Chromium using python -m playwright install chromium')
with tempfile.TemporaryDirectory(dir=a.tmp) as temp, sync_playwright() as pw:
    b=browser(pw)
    page=b.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file:') else r.abort())
    page.goto(a.page.resolve().as_uri()+'?export')
    page.evaluate('document.fonts.ready.then(()=>true)')
    if errors: raise RuntimeError(errors)
    duration=page.evaluate('window.duration')
    end=duration if a.to_sec is None else a.to_sec
    if not 0<=a.from_sec<end<=duration: p.error('Range outside film')
    frames=math.ceil((end-a.from_sec)*a.fps-1e-8)
    audio=page.evaluate('window.pcm()')
    args=['ffmpeg','-hide_banner','-loglevel','error','-n','-f','image2pipe','-framerate',str(a.fps),'-vcodec','mjpeg','-i','pipe:0']
    if audio:
        wav=Path(temp)/'temp-master.wav'
        with wave.open(str(wav),'wb') as w:
            w.setparams((1,2,24000,0,'NONE','PCM'))
            w.writeframes(base64.b64decode(audio))
        args+=['-ss',str(a.from_sec),'-t',str(end-a.from_sec),'-i',str(wav),
               '-af','loudnorm=I=-16:TP=-2:LRA=10','-ar','48000','-c:a','aac','-b:a','160k']
    args+=['-c:v','libx264','-threads','6','-crf','16','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart',str(a.output)]
    proc=subprocess.Popen(args,stdin=subprocess.PIPE)
    try:
        for i in range(frames):
            data=page.evaluate('t=>window.frameAt(t)',a.from_sec+i/a.fps)
            if errors: raise RuntimeError(errors)
            proc.stdin.write(base64.b64decode(data))
            if i%120==0: print(f'{i}/{frames}',flush=True)
        proc.stdin.close()
        if proc.wait(): raise RuntimeError('ffmpeg failed')
    finally:
        if proc.poll() is None: proc.kill();proc.wait()
        b.close()
    print(f'{frames} frames, {frames/a.fps:.3f} seconds',flush=True)
