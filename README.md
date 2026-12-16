# 开元全盛日

[![封面：上元灯轮](docs/cover.jpg)](https://threerocks.github.io/kaiyuan-quanshengri/)

一部在浏览器里实时渲染的三维短片，片长 6 分 46 秒。它依据唐代史籍和考古报告，还原盛唐长安的十个场面，开头另有 15 秒的快切。建筑、衣冠、牲畜、动作和配乐由代码生成；人物的面部与手、地面和墙面的材质起伏，用了公有领域（CC0）的素材。讲解由 AI 语音模型合成，不是真人录音；封面图由 AI 生成，参照了片中的画面。没有使用任何现成的场景、服装模型或录音。

**在线观看：<https://threerocks.github.io/kaiyuan-quanshengri/>**

## 怎样观看

打开上面的网址，点“开演”。想离线看，就先按下文构建，再双击 `dist/index.html`；它是单个文件，不需要联网，也不需要服务器。建议用 Chrome、Edge 或 Safari，戴耳机，横屏。

| 操作 | 作用 |
|---|---|
| 空格，或点一下画面 | 播放、暂停 |
| 左右方向键 | 后退、前进 5 秒 |
| 拖动画面、滚轮 | 环视、推拉 |
| 暂停时按 W A S D、Q E | 在场景里走动、升降（按住 Shift 加速） |
| K | 打开“考据”，看这一幕的文献原文、尺寸和推想部分 |
| N、M、C、F | 讲解、配乐、字幕、全屏 |

“高清”按钮可以切换画质。帧率不足时，程序会自动降低分辨率。讲解和配乐可以分别开关；讲解响起时，配乐会自动压低。

## 十个场面

| 幕 | 内容 | 主要依据 |
|---|---|---|
| 开场 | 灯轮、舞马、船队、胡旋、鼓阵、大朝会 | 各幕的依据 |
| 序 | 长安全城 108 坊、约十万座房屋 | 《唐六典》《长安志》 |
| 明德门 | 五门道城门、朱雀大街 | 《长安志》、1972—1973 年发掘 |
| 含元殿 | 元正大朝会，2880 人的黄麾仗 | 《新唐书·仪卫志》《含元殿赋》 |
| 西市 | 市鼓、店铺、胡旋舞 | 《唐六典》《旧唐书·音乐志》 |
| 坊间街市 | 胡饼、茶铺、花摊、斗鸡、拔河、掌灯 | 《长安志》《封氏闻见记》《东城老父传》、白居易诗 |
| 广运潭 | 231 条船，挂郡名牌，载各地特产 | 《旧唐书·韦坚传》 |
| 曲江 | 上巳踏青、红裙宴幄、彩舟 | 《剧谈录》《开元天宝遗事》 |
| 勤政楼 | 舞马三十匹、戴竿、走绳、宫女击鼓 | 《旧唐书·音乐志》《明皇杂录》 |
| 上元灯轮 | 高二十丈，五万盏灯 | 《朝野佥载》 |
| 尾声 | 长安夜色 | 《旧唐书》《新唐书·食货志》、杜甫《忆昔》 |

每一处的原文、做法和推想，见 [docs/考据.md](docs/考据.md)。

## 修改和构建

```sh
npm install
npm run build        # 生成 dist/index.html
npm run dev          # http://localhost:5173，刷新即重新构建
```

| 位置 | 内容 |
|---|---|
| `src/engine.js` | 材质、雾、天空、后期 |
| `src/kit/people.js`、`wear.js`、`rig.js` | 人群渲染与三级精度、唐代衣冠裁剪、骨架与动作 |
| `src/kit/beast.js` | 马、骆驼、牛、象、斗鸡的雕塑与步态 |
| `src/kit/` 其余文件 | 建筑、店铺、道具的生成器 |
| `src/scenes/` | 每一幕的布景、镜头、字幕和考据 |
| `src/audio.js` | 合成配乐与环境声，播放讲解 |
| `tools/narration.json` | 讲解词和每段的起始时间；`v` 是给语音模型的读音替换 |
| `tools/voice.py` | 把合成好的讲解拼成音轨，算出分句字幕 |
| `tools/video.mjs` | 逐帧渲染并导出视频（需要 ffmpeg） |
| `tools/audio.mjs` | 离线渲染声音，供检查 |
| `tools/sheet.mjs` | 每半秒取一帧拼成总表，检查镜头穿模 |
| `tools/clash.mjs` | 全片检查车马与人是否重叠、走动的人是否突然消失 |
| `tools/deploy.sh` | 发布到 GitHub Pages |
| `tools/shot.mjs` | 截取指定时刻的画面 |
| `tools/play.mjs` | 实时播放并统计帧率 |
| `tools/subset.py` | 改了文字以后，重新裁剪字体（需要 fonttools、brotli） |
| `tools/kaoju.mjs` | 重新生成考据文档 |
| `tools/bake/` | 从原始素材重新烘焙面孔、手和材质（需要 numpy、pillow） |

改动字幕或引文以后，要先运行 `tools/subset.py`，否则新字可能缺字形。

## 许可

讲解音色由 [VoxCPM2](https://github.com/OpenBMB/VoxCPM) 按文字描述合成，没有模仿任何真人。配乐旋律是自拟的五声音阶曲调，不是唐代古谱。

Three.js 使用 MIT 许可。人体基础网格、变形数据和骨骼权重来自 [MakeHuman](https://github.com/makehumancommunity/makehuman)，材质扫描来自 [Poly Haven](https://polyhaven.com)（dirt_floor、painted_plaster_wall、grey_plaster_02、large_grey_tiles、fine_grained_wood、leafy_grass、rough_linen），两者都是 CC0。马善政楷书、霞鹜文楷 TC、思源宋体（Noto Serif SC）使用 SIL 开放字体许可 1.1，成品内嵌的是裁剪后的子集。
