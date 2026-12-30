# Vibe 知识大赏

把一个问题做成一条可以播放、可以暂停验证、也可以重新剪辑的科普短片。

**竖屏 9:16　·　横屏 16:9　·　横竖双版　·　纯代码画面与配乐　·　MIT**

[下载通用技能包](https://github.com/Ray-7456/vibe-knowledge-awards/releases/latest/download/vibe-knowledge-shorts.zip)　·　[看三条作品](#showcase)　·　[阅读 SKILL.md](skills/vibe-knowledge-shorts/SKILL.md)　·　[从源码开始](#build)

同一套技能可以画一张转动的齿轮图，也可以把观众带到海边看弯月。每次创作都从一个具体问题开始。先确定观众需要看见的变化，再为它选择画面、运动、声音和交互。制作与播放无需图片或视频生成模型，无需云端渲染密钥。

## 第一次使用

解压通用技能包，保留 `vibe-knowledge-shorts/` 目录。入口只有 [SKILL.md](skills/vibe-knowledge-shorts/SKILL.md)。把这一整层放进宿主支持的技能目录，或使用它的本地技能导入功能。无需复制整座仓库。

- **WorkBuddy**　通过[技能管理中的本地导入](https://www.workbuddy.ai/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Skills)添加技能。若宿主要求选择目录，选含 SKILL.md 的那一层。
- **DeepSeek Harness（DSH）**　可将技能目录放进项目的 `.agents/skills/` 或 `.dsh/skills/`。详见 [DSH 文件系统技能说明](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/skill/skill-filesystem/README.md)。
- **其他 Agent**　按 [Agent Skills](https://agentskills.io/specification) 目录约定加载。没有技能系统时，把同一目录交给 Agent，明确让它读取入口及需要的相对路径资源。

试试发出这句请求：

> 用 Vibe 知识大赏讲清楚，为什么有些芯片算得很快，却总在等数据？让观众能调节送入的数据量。

没给画幅时，Agent 会先问「这条视频你想做成哪种画幅？」。回复 **1 竖屏、2 横屏、3 横竖都要** 即可。明确写了比例或沿用已选画幅时，直接制作。

| 你选择的版本 | 这一镜怎么拍 | 成片尺寸 |
|---|---|---|
| 竖屏 | 数据从上向下流，计算单元和等待数留在视线中间，字幕分两行 | 1080 × 1920 |
| 横屏 | 供给、通道、计算阵列从左向右展开，同时比较输入和输出 | 1920 × 1080 |
| 两者都要 | 同一套数据与声音，两套构图和交互坐标 | 各一条 MP4 |

## 一条短片是怎样做出来的

### 1　把结论变成观众能验证的预测

拿芯片示例来说，先约定八个计算单元，每个每拍需要一份输入。只送来两份会有几个单元等待？让观众先猜，再亮起两个单元，让六个停下。把输入调到八份，等待数回到零。这个模型用来说明供给瓶颈，不是某款芯片的性能实测。

### 2　先做最难的一镜

暂时遮住字幕。如果观众仍能指出「数据从哪里来、在哪里等、什么变化让它跑起来」，再继续拍。单一物件尽量沿用外形与颜色。需要在微观和宏观之间切换时，给出明确的视角提示。[分领域分镜手册](skills/vibe-knowledge-shorts/references/direction.md) 记录了食物切面、喷灌覆盖、机械传动、账单与历史资料等题材的不同拍法。

### 3　用同一组计算驱动画面和交互

| 环节 | 使用的技术 | 可以修改的地方 |
|---|---|---|
| 图形和材质 | 原生 Canvas 2D、Path2D 裁剪、渐变、局部坐标、固定种子噪声和离屏缓存 | [画笔](skills/vibe-knowledge-shorts/assets/pen.js) 与 [场景工具](skills/vibe-knowledge-shorts/assets/stage.js) |
| 分镜与时间 | 按秒定位，让播放、拖动与导出都能重绘同一时刻 | [播放器](skills/vibe-knowledge-shorts/assets/player.js) 与 [双版芯片场景](skills/vibe-knowledge-shorts/assets/studies/chip.js) |
| 声音 | JavaScript 合成 PCM，浏览器用 Web Audio 播放，导出复用同一音轨 | [节拍示例](skills/vibe-knowledge-shorts/assets/studies/pulse.js) |
| 构建与出片 | Python 组装单文件 HTML，Playwright 驱动浏览器，FFmpeg 编码 H.264 与 AAC | [打包](skills/vibe-knowledge-shorts/scripts/build.py) 与 [编码](skills/vibe-knowledge-shorts/scripts/render.py) |
| 验收 | 跳回相同时间比较画面，检查输入边界与模型断言，输出抽帧联系表 | [检查器](skills/vibe-knowledge-shorts/scripts/check.py) |

### 4　找出容易讲错的地方

在月相示例中，如果新月画面上出现解释月食的字幕，观众很可能把两个现象混淆。我们专门切到侧视图，让月球进入地影。在齿轮示例中，先让开场预转结束，再从零计数。这些问题都要看切点前后几帧才能发现。数值断言与人工看帧各有用途。

<a id="build"></a>

## 本地复现

从仓库根目录开始。下列命令用技能自带的简化芯片场景制作一对 14 秒短片，和下方展示的 30 秒原片是两份作品。

```sh
cd skills/vibe-knowledge-shorts
python scripts/new.py ../../my-film --format both
python scripts/produce.py ../../my-film --force --check --render
```

第一步只用 Python 3.10+ 标准库。将 both 换成 portrait 或 landscape 可只做一版。第二步需要 Python 包 playwright、Pillow，可用的 Edge、Chrome 或 Chromium，以及带 libx264 的 FFmpeg。首次准备环境可以在虚拟环境中执行 `python -m pip install playwright Pillow`。系统没有浏览器时，可执行 `python -m playwright install chromium`。使用支持中文的系统字体。

没有 Python 时，可用[单文件模板](skills/vibe-knowledge-shorts/assets/standalone.html)直接编写可播放的网页。只有文本输出时，可以生成完整 HTML 源码。导出 MP4 需要实际的浏览器和编码环境。安装包不包含这些依赖。不同模型的绘图能力、字体和运行权限有差异，建议用[跨环境验收清单](docs/acceptance.md)核对关键步骤。

<a id="showcase"></a>

## 作品展映

点封面下载原片。三部作品均为 1080p 横屏、30 fps，来自不同阶段的实验。它们展示了不同的导演方法，未统一重制为当前版本。视频独立存放在 GitHub Releases，安装技能无需下载整套视频。

| [AI 算力芯片 · 30 秒](https://github.com/Ray-7456/vibe-knowledge-awards/releases/download/v4.1.0/ai-chip-demo.mp4) | [转一转 · 48 秒](https://github.com/Ray-7456/vibe-knowledge-awards/releases/download/v4.1.0/Turn-final.mp4) | [美拉德反应 · 24 秒](https://github.com/Ray-7456/vibe-knowledge-awards/releases/download/v4.1.0/maillard_vibe_demo.mp4) |
|---|---|---|
| [![AI 芯片的显存与计算阵列](docs/chip.jpg)](https://github.com/Ray-7456/vibe-knowledge-awards/releases/download/v4.1.0/ai-chip-demo.mp4) | [![向日葵花盘的排列](docs/turn.jpg)](https://github.com/Ray-7456/vibe-knowledge-awards/releases/download/v4.1.0/Turn-final.mp4) | [![烘焙过程中的温度与面包](docs/maillard.jpg)](https://github.com/Ray-7456/vibe-knowledge-awards/releases/download/v4.1.0/maillard_vibe_demo.mp4) |
| **Grok 版本** · 沿着显存、通道和阵列追踪数据。片中的倍率与利用率为演示值。 | **GPT / Codex 版本** · 从花盘到齿轮再到星轨，用同一个动作解释三件不同的事。 | **Gemini 版本** · 从面包的色泽切入微观反应。片中温度是具体情景的叙事刻度，不宜当作通用反应阈值。 |

## 致谢与参考

感谢 **Ray-7456** 提出跨领域创作、优先考虑手机观众和多 Agent 使用的需求，并持续提供对照作品。感谢 **WorkBuddy** 早期版本对逐帧输出和声画分离的探索，**Gemini** 版本对领域材质、适字与分层合成的尝试，**Grok** 版本对实物辨识和连续动作的强调，以及 **GPT / Codex** 版本对交互实验、确定性回放和工程复现的实现。

也感谢公开分享方法、代码与作品的创作者和维护者：

- [andyhuo520 / vibe-knowledge](https://github.com/andyhuo520/vibe-knowledge)、[worlds3 / vibe-knowledge](https://github.com/worlds3/vibe-knowledge)、[HeyChengC / vibe-knowledge-film](https://github.com/HeyChengC/vibe-knowledge-film) 和 [YT-smart / vibe-knowledge-video](https://github.com/YT-smart/vibe-knowledge-video) 启发了选题、事实核对、无声分镜与节拍检查。
- [3Blue1Brown / Manim](https://github.com/3b1b/manim) 和 [Bartosz Ciechanowski 的机械表](https://ciechanow.ski/mechanical-watch/) 展示了如何让几何关系和交互操作承担解释工作。
- [Kurzgesagt](https://kurzgesagt.org/what-we-do?visit=videos) 的科普制作流程与 [Adobe After Effects 的轨道遮罩](https://helpx.adobe.com/sa_en/after-effects/desktop/work-with-transparency-and-compositing/work-with-track-mattes-and-traveling-mattes/track-mattes-and-traveling-mattes.html) 启发了分层、遮挡与视角转换。
- [Remotion](https://github.com/remotion-dev/remotion) 与 [HyperFrames](https://github.com/heygen-com/hyperframes) 提供了时间轴和逐帧合成思路。感谢 [Playwright](https://github.com/microsoft/playwright)、[Pillow](https://github.com/python-pillow/Pillow) 与 [FFmpeg](https://ffmpeg.org/) 让离线检查和出片成为可能。

以上为本项目的参考来源与工具说明。项目代码与文档采用 [MIT 许可证](LICENSE)。外部项目保留各自的许可。
