"""Check trusted local V4 films. Captures a contact sheet plus machine-readable evidence."""
import argparse, base64, io, json, math, os
from pathlib import Path
from playwright.sync_api import sync_playwright, Error
from PIL import Image, ImageDraw, ImageStat

parser=argparse.ArgumentParser()
parser.add_argument("page",type=Path)
parser.add_argument("output",type=Path)
parser.add_argument("--fps",type=int,default=30)
parser.add_argument("--browser",default=os.getenv("CHROME_PATH"))
args=parser.parse_args()
if not args.page.is_file() or args.output.exists() or args.fps<=0:parser.error("Supply an HTML file, a new report folder and a positive fps")
args.output.mkdir(parents=True)
def open_browser(pw):
    if args.browser:return pw.chromium.launch(executable_path=args.browser)
    for channel in ("msedge","chrome",None):
        try:return pw.chromium.launch(channel=channel)
        except Error:pass
    raise RuntimeError("Set CHROME_PATH")
errors=[]
with sync_playwright() as pw:
    b=open_browser(pw)
    page=b.new_page(viewport={"width":1366,"height":850})
    page.on("pageerror",lambda err:errors.append(str(err)))
    page.context.set_offline(True)
    page.goto(args.page.resolve().as_uri()+"?export")
    page.evaluate("document.fonts.ready.then(()=>true)")
    meta=page.evaluate("study.scenes")
    checks=page.evaluate("study.check()")
    D=page.evaluate("window.duration")
    w,h=page.evaluate("[canvas.width,canvas.height]")
    tall=h>w
    cw,ch=(270,470) if tall else (380,240)
    def frame(t):
        return base64.b64decode(page.evaluate("t=>frameAt(t)",t))
    def thumb(raw):
        im=Image.open(io.BytesIO(raw)).convert("RGB")
        im.thumbnail((cw-12,ch-33))
        return im
    times=set()
    labels=[]
    for i,m in enumerate(meta):
        a,d=m["start"],m["duration"]
        times.update([a,a+d*.5,max(a,a+d-1/args.fps)])
        for cut in [0,*m["cuts"]]:
            if not 0<=cut<d:errors.append("Invalid local cut "+str(cut))
            for off in (-1/args.fps,0,.06):
                if 0<=a+cut+off<D:times.add(a+cut+off)
        if "label" in m:
            page.evaluate("t=>seek(t)",a+d*.5)
            page.click("#experiment")
            for val in [m["min"],m["initial"],m["max"]]:
                page.locator("#knob").fill(str(val))
                html=page.inner_text("#val")
                if not html.strip() or "NaN" in html:errors.append("Invalid readout")
                labels.append([i,val,html])
            page.click("#experiment")
    times=sorted({round(t,5) for t in times})
    sheet=Image.new('RGB',(3*cw,math.ceil(len(times)/3)*ch),"#101821")
    draw=ImageDraw.Draw(sheet)
    flags=[]
    for i,t in enumerate(times):
        raw=frame(t)
        frame((t+D*.37)%D)
        if raw!=frame(t):errors.append(f"seek mismatch at {t}")
        im=thumb(raw)
        if ImageStat.Stat(im.convert("L")).stddev[0]<5:flags.append(t)
        x,y=(i%3)*cw,(i//3)*ch
        sheet.paste(im,(x+(cw-im.width)//2,y+3))
        draw.text((x+7,y+ch-27),f"{t:.3f} s",fill="#ffcf83")
    sheet.save(args.output/'contact.jpg',quality=91)
    for item in checks:
        for case in item["tests"]:
            if not case["ok"]:errors.append(str(case))
    report=dict(width=w,height=h,duration=D,scenes=meta,times=times,readouts=labels,model=checks,review_low_contrast=flags,errors=errors)
    (args.output/'check.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf8")
    b.close()
print(len(times),"seek pairs;",len(labels),"inputs;",len(errors),"errors")
if errors:raise SystemExit(1)
