# 从空白场景到可播放文件

这里是单画布底层接口。画幅须先按 [交付规则](format.md) 确认，双版或常规新建工程优先用 new.py 和 produce.py。下列旧例命令演示横屏。

以下命令以技能根目录为当前目录。用任意工作目录时传绝对路径并给含空格的路径加引号。把新题的源文件和输出放在独立项目目录，保留旧版。加载的是可执行 JavaScript，只打包、运行你信任的脚本。

## 1　写一段原理

新建 UTF-8 的 scene.js。以下是接口冒烟测试，演示周期控制。成品需要重新设计内容与画面。

```js
{
 const period=2;
 scene({
   name:'周期', duration:8, label:'每圈用时', min:1, max:4, step:1, initial:period,
   presets:[['一秒',1],['四秒',4]], format:v=>v+' 秒',
   draw(t,v){
     const p=v??period, at=v==null?t:1, a=T*at/p;
     box(0,0,W,H,'#f7ead3');
     dot(W/2,H/2,220,null,'#365443',4);
     dot(W/2+220*sin(a),H/2-220*cos(a),34,'#b84720');
     txt('第 '+at.toFixed(1)+' 秒，已转 '+(at/p).toFixed(2)+' 圈',W/2,H/2+316,36,'#173d31',sans,600,'center')
   }
 })
}
```

- 每个脚本置于独立花括号内。按命令行次序拼接，共用 [pen.js](../assets/pen.js) 里的画笔与数学函数。默认 W=1600、H=900，实际画布 1920×1080。加 `--portrait` 后 W=900、H=1600，实际画布 1080×1920。自绘的构图要匹配坐标系。
- `scene({name,duration,draw})` 注册章节，秒数为正。t 是章内秒数，v 为 null 表示播放。实验模式 v 是滑块数值，选好可比较的观测时刻，进度不会推进。没有实验时省略 label 和其余控件配置。不要用 `v||default` 吞掉合法零值。
- 设计 `state(t,v)` 作为唯一真值。先算位置、数值、单位、字幕，再画。固定种子的随机数在初始化或每次绘制开头重置。不要依赖前一帧、系统时钟、未加载的字体、在线资源和 CSS 动画。复杂的不可逆仿真先预计算采样并按时间插值。静态复杂图形可用 `layer(w,h,draw,scale)` 缓存。
- `group(fn,x,y,rotation,scale)` 局部变换，角度用弧度。`E(t,start,end)` 平滑过渡，倒写淡出。可选 `film.score=seconds=>Float32Array` 返回 24 kHz 单声道浮点 PCM，振幅留余量。示例 [score.js](../assets/studies/score.js) 专为 48 秒三章写作，替换节拍和动机后再用于其他题。省略则没有音轨。外部授权录音可在导出后用 FFmpeg 与配乐混合，并相应更新网页音轨。

## 2　预览和导出

```sh
python scripts/build.py ../demo.html ../scene.js --title "我的题目"
python scripts/render.py ../demo.html ../sample.mp4 --from-sec 0 --to-sec 4
python scripts/render.py ../demo.html ../film.mp4 --fps 30
```

构建网页需要 Python 标准库。打开成品只需支持 Canvas 的现代浏览器。双击 HTML 后点击播放，点章节跳转，拖动时间条会暂停。点「动手试试」切入实验。浏览器打开后可调用 `window.seek(秒)` 定位，`window.duration` 读取总长。界面与实验控件不会烧进视频。HTML 默认拒绝覆盖，可对自己生成的可再生页面显式加 `--force`。MP4 总是用新文件名。

导出需要 Python 3.10+、Python Playwright、Edge / Chrome / Playwright Chromium 和带 libx264 的 FFmpeg。若缺少可在项目虚拟环境内装 `python -m pip install playwright`，已有浏览器时无需重复下载。也可用 `--browser` 指定浏览器可执行文件。用 `--tmp` 指定已有的临时目录。脚本在本地把每帧 JPEG 通过管道送给 FFmpeg，临时音频随进程回收。无需 npm、云服务或录屏。同机同字体下可重现，跨平台要复查中文字体回退、字宽和像素差异。

## 3　复现《转一转》

```sh
python scripts/build.py ../Turn.html assets/studies/floret.js assets/studies/gear.js assets/studies/sky.js assets/studies/score.js --title "转一转" --wipe 0.75
python scripts/render.py ../Turn.html ../Turn.mp4 --fps 30
```

`--wipe` 在上一章末段用圆形遮罩预露下一章首帧，单位秒，默认硬切。需要其他遮罩时在项目副本中修改 player.js 的 paintTime。三个场景单独打包时省略 score.js。逐章分镜与模型来源见 [models.md](models.md)。

## 4　换题示例《切开一个球》

```sh
python scripts/build.py ../Sphere.html assets/studies/sphere.js --title "切开一个球"
```

[球截面脚本](../assets/studies/sphere.js) 演示如何给画布内的物件添加拖动手柄、把浏览器坐标换算成模型坐标、复用滑块和处理窄屏。左侧取球心与截面圆心所在平面，右侧从上方看切下的圆。半径 5 cm，距中心 d 时，由勾股定理可得截面面积占最大面积的比例 (25−d²)/25。取 ±3 cm 都应该得到 64%。

## 5　复核

```sh
ffprobe -v error -show_entries stream=codec_name,width,height,avg_frame_rate,duration,nb_frames,sample_rate -of json ../film.mp4
ffmpeg -v error -i ../film.mp4 -f null -
ffmpeg -hide_banner -i ../film.mp4 -af ebur128=peak=true -f null -
```

有声导出目标约 −16 LUFS，真峰值留至少 1 dB 余量。没有音轨时跳过响度项。目检字幕逐帧出现的边缘、图形遮挡、快速运动和跨章交接。对照脚本与导出帧，相同时间应构图一致。页面端检查网络断开、键盘、手机宽度、点实验再恢复播放。字幕不可读时重排或拆句，优先保留单位、前提与结论。
