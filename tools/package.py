"""Build portable and registry ZIPs from a single authored skill. Python 3.10+."""
from pathlib import Path
from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED
import re
root=Path(__file__).resolve().parents[1]
name='vibe-knowledge-shorts'
skill=root/'skills'/name
dest=root/'dist'
dest.mkdir(exist_ok=True)
release=(skill/'SKILL.md').read_text(encoding='utf8')
version=re.search(r'(?m)^  version: "([^"]+)"',release).group(1)
extra=f"""slug: {name}
version: {version}
displayName: 知识大赏 · Vibe Knowledge Awards
summary: 用代码把知识点做成竖屏、横屏或双版科普动画，带可操作的 HTML 和逐帧视频导出。
tags: [animation, education, canvas, video]
homepage: https://github.com/Ray-7456/vibe-knowledge-awards
"""
for hub in (False,True):
    target=dest/(name+('-skillhub' if hub else '')+'.zip')
    with ZipFile(target,'w') as z:
        for path in sorted(skill.rglob('*')):
            if not path.is_file() or path.is_symlink() or '__pycache__' in path.parts:continue
            rel=path.relative_to(skill).as_posix()
            if path.name!='LICENSE' and path.suffix not in ('.md','.py','.js','.html'):continue
            data=path.read_text(encoding='utf-8-sig')
            # SkillHub rejects extensionless files during web submission.
            if hub and rel=='LICENSE':rel='LICENSE.txt'
            if hub and rel=='SKILL.md':
                data=data.replace('metadata:\n  version: "'+version+'"\n',extra)
            item=ZipInfo(rel if hub else name+'/'+rel)
            item.external_attr=0o100644<<16
            z.writestr(item,data.encode('utf8'),compress_type=ZIP_DEFLATED,compresslevel=9)
    with ZipFile(target) as z:assert z.testzip() is None
    print(target.name,target.stat().st_size)
