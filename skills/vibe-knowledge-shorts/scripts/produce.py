"""Bundle and optionally review/render one or both authored compositions."""
import argparse,json,subprocess as sp,sys
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument('project',type=Path)
p.add_argument('--check',action='store_true')
p.add_argument('--render',action='store_true')
p.add_argument('--tmp',type=Path)
p.add_argument('--force',action='store_true',help='Replace generated HTML only')
a=p.parse_args()
root=Path(__file__).resolve().parent
proj=a.project.resolve()
m=json.loads((proj/'project.json').read_text(encoding='utf-8-sig'))
fmt=m['format']
if fmt not in ('portrait','landscape','both'):p.error('Set format to portrait, landscape or both')
files=[(proj/f).resolve() for f in m['scripts']]
if not files or not all(f.is_file() and f.is_relative_to(proj) and f.suffix=='.js' for f in files):p.error('Expected project-local JS files')
modes=['portrait','landscape'] if fmt=='both' else [fmt]
jobs=[]
for mode in modes:
    stem=mode if fmt=='both' else 'index'
    page=proj/(stem+'.html')
    report=proj/('check-'+mode)
    video=proj/(mode+'.mp4')
    for target,guard in ((page,not a.force),(video,a.render),(report,a.check)):
        if guard and target.exists():p.error('Output already exists: '+str(target))
    jobs.append((mode,page,report,video))
def run(tool,*args):
    sp.run([sys.executable,'-X','utf8',str(root/tool),*args],check=True)
for mode,page,report,video in jobs:
    run('build.py',page,*files,'--title',m['title'],*(['--portrait'] if mode=='portrait' else []),*(['--force'] if a.force else []))
if a.check:
    for mode,page,report,video in jobs:
        run('check.py',page,report)
        checks=json.loads((report/'check.json').read_text(encoding='utf8'))
        if (checks['width'],checks['height'])!=((1080,1920) if mode=='portrait' else (1920,1080)):p.error('Unexpected video geometry')
if a.render:
    for mode,page,report,video in jobs:
        run('render.py',page,video,*(['--tmp',a.tmp] if a.tmp else []))
