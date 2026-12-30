"""Create an editable starter with an explicit output format."""
from pathlib import Path
import argparse,sys,subprocess as sp,json
root=Path(__file__).resolve().parents[1]
titles=dict(chip="芯片为什么会等数据？",moon="月亮缺的那一块，去哪儿了？",sphere="切开一个球",gear="齿轮传动",sky="星轨",floret="花盘",queue="箱子为什么越积越多？")
p=argparse.ArgumentParser()
p.add_argument('dest',type=Path)
p.add_argument('--format',choices=['portrait','landscape','both'])
p.add_argument('--example',choices=titles,default='chip')
a=p.parse_args()
if a.dest.exists():p.error("请指定新目录，避免覆盖旧工程。")
if a.format is None:
    if not sys.stdin.isatty():p.error("请先让用户选择画幅，再传 --format portrait / landscape / both。")
    q=input("这条视频你想做成哪种画幅？\n1 竖屏 9:16（推荐）\n2 横屏 16:9\n3 横竖都要（分别排版）\n> ").strip()
    a.format={'1':'portrait','2':'landscape','3':'both'}.get(q)
    if not a.format:p.error("未选定画幅，请输入 1、2 或 3。")
name=a.example
if a.format!='landscape' and name!='chip':
    p.error("该 V4 旧例只有横版构图。请选 chip 作为双画幅起点，或为自己的场景实现竖版后用 produce.py。")
a.dest.mkdir(parents=True)
files=[name+'.js']+dict(moon=['tide.js'],chip=['pulse.js']).get(name,[])
for f in files:
    (a.dest/f).write_bytes((root/'assets'/'studies'/f).read_bytes())
(a.dest/'facts.md').write_text('# '+titles[name]+'\n\n示例依据见 references/format.md、references/v4.md 与 references/models.md。换题后记录实际主张、出处、简化条件与检验值。\n',encoding='utf8')
(a.dest/'project.json').write_text(json.dumps(dict(title=titles[name],format=a.format,scripts=files),ensure_ascii=False,indent=2),encoding='utf8')
sp.run([sys.executable,str(root/'scripts/produce.py'),str(a.dest)],check=True)
