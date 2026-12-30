# 模型依据与边界

月相与分拣见 [案例手册](v4.md)，芯片供给模型见 [画幅示例](format.md)。

## 花盘、齿轮、星轨和球截面


| 片段 | 原理与资料 | 实现与限制 |
|---|---|---|
| 00–16 秒 花盘 | [《Modelling spiral phyllotaxis》论文](https://algorithmicbotany.org/papers/modelling-spiral-phyllotaxis.pdf) 列出 Vogel 平面模型与黄金角 | 第 n 粒的方向为 nα，距心正比于 √(n+0.5)。120° 时三步重复，黄金角 180°×(3−√5) 约 137.50776°。交互在 137.51° 档吸附精确黄金角。610 粒为绘图选择，亮线仅描出部分近邻。由内向外是排布演示，未模拟真实发育、拥挤或种子碰撞 |
| 16–32 秒 齿轮 | [Princeton 的齿轮说明](https://www.princeton.edu/~timeteam/gears.html) 讨论啮合和齿数与转速的关系 | 两个同模数外齿轮，角位移满足 θ₂=−θ₁N₁/N₂。用 18 和 54 齿演示，3 圈对应反向 1 圈。交互固定主动轮一圈。近似渐开线轮廓，不用于制造、强度或磨损计算 |
| 32–48 秒 星轨 | [NASA 对北天极和北极星的说明](https://science.nasa.gov/solar-system/what-is-the-north-star-and-how-do-you-find-it/) 及 [UMBC 天文台的恒星时资料](https://obs-web.rs.umbc.edu/doku.php?id=train%3Alectures%3Asiderealtime) | 朝北的地面固定视角，以约 23 小时 56 分作一周，4 小时绕极约 60°。角度指绕极转角，星轨长短还取决于离极距离。星点与地形为程序示意，没有重建真实星表或相机畸变。标记是北天极，北极星在其附近 |
| 独立网页 球截面 | 半径、球心到切面距离与截面半径构成直角三角形 | 用勾股定理直接推导。球半径 5 cm，离中心 3 cm 时截面半径 4 cm，面积占 16/25。改变距离的正负只改变截面位置 |

