# Beat Ascent · 逐拍而上

**[Source available for noncommercial use only · 源码可见，仅限非商业使用](LICENSE)**

**[Play in your browser · 在线试玩](https://lyvo.cn/#beat-ascent)**　·　[中文玩法与开发指南](GUIDE.zh-CN.md)　·　[Lyvo CLI](https://lyvo.cn/#start)　·　[Music credits](MUSIC.md)

Run along a neon overpass, punch through walls on the beat, and take the ceiling when gravity flips. Each of the **21 tracks** has three forks and **eight routes**. Take the high road for tapes, then come back for the seeds you missed below.

跟着鼓点跳上霓虹高架，连续撞破三道墙，再穿过反重力传送门。每首歌都会遇到三次岔路。先往上走收磁带，下次换条路捡种子，已经拿到的收藏会保留。

[![Beat Ascent gameplay — Wepa, approaching the first fork · 《逐拍而上》高架分岔](docs/gameplay.png)](https://lyvo.cn/#beat-ascent)

## Play · 操作

Open the [game page](https://lyvo.cn/#beat-ascent) and choose **立即试玩**. Start with **Wepa**. Press each key when the matching symbol reaches the yellow ring. On a phone, turn the screen sideways.

| Action · 动作 | Keyboard · 键盘 | Touch · 触屏 |
| --- | --- | --- |
| Jump or take the upper path · 跳跃或上行 | ↑ | Swipe up · 上滑 |
| Slide or drop · 滑铲或下落 | ↓ | Swipe down · 下滑 |
| Wall jump · 蹬墙 | ← / → | Swipe left or right · 左右滑 |
| Punch · 出拳 | X / Space | Tap the fist · 点拳头 |
| Charge through walls · 冲撞 | Hold Space | Hold the fist · 长按拳头 |
| Pause or resume · 暂停或继续 | P | Top right · 右上角 |

The game supports English, Simplified Chinese, Traditional Chinese, Japanese and Korean. Choose a language in Settings. 进入「设置」可以切换语言、校准节拍。

## Build · 本地运行

Install [Lyvo CLI](https://lyvo.cn/#start) for Windows or Linux and Node.js 22.18 or newer. Put `lyvo` on your PATH and follow the [sign-in guide](https://lyvo.cn/guide.html). The repository includes the TypeScript game, charts, artwork, audio and replay tests. The Lyvo SDK is installed separately with the CLI.

安装 Lyvo CLI 和 Node.js 22.18 或更新版本，按[指南](https://lyvo.cn/guide.html)登录。仓库自带 21 首游戏音轨、谱面和美术素材，普通构建无需下载原曲或安装 FFmpeg。

```sh
git clone https://github.com/lovekiss2020/beat-ascent.git
cd beat-ascent
npm install
npm run build
```

Open the generated `index.html` in your browser. Run `npm run editor` to open the project in Lyvo. The build resolves the local SDK in `tsconfig.json`. Keep local path changes out of commits.

用浏览器打开生成的 `index.html` 即可游玩。运行 `npm run editor` 可打开编辑器。若构建找不到 SDK，请查看[安装说明](GUIDE.zh-CN.md#已安装-lyvo-cli)。

## Change one rule · 试着改一条规则

In [game/input.ts](game/input.ts), change `perfectTicks` from 6 to 3. At 60 ticks per second, the timing tolerance for a perfect directional input drops from ±100 ms to ±50 ms. Leave `hitTicks` at 11. Rebuild and try the same passage a little late. Can you keep the combo while losing perfect hits?

把 [game/input.ts](game/input.ts) 里的 `perfectTicks` 从 6 改成 3，保留普通命中范围。重新构建，试着稍晚一点按方向键。连击还在时，完美次数会怎么变？

```sh
npm run build
npm run verify
npm run test:arrangements
npm run test:routes -- 0 1
```

The verifier replays a fixed input sequence twice. The arrangement checks cover the structure of all 168 routes. The last command plays through the eight routes of the first track. Run `npm run test:routes` for every track. Check the actual audio, timing and touch response on the target device.

验证会双跑固定输入。编排测试检查 168 条路线的结构，最后一条命令回放首曲的八条路线。省略 `-- 0 1` 可回放全部曲目。音画同步和触屏手感还需要上机试玩。

| Explore · 继续阅读 | Source · 源码 |
| --- | --- |
| Note patterns and branches · 谱面编排与岔路 | [arrangement.ts](game/arrangement.ts) · [course.ts](game/course.ts) |
| Timing and scoring · 判定和得分 | [input.ts](game/input.ts) · [runner.ts](game/systems/runner.ts) |
| Camera and movement · 镜头与运动 | [camera.ts](game/camera.ts) · [flight.ts](game/flight.ts) |
| Replay inputs and checks · 回放输入与断言 | [trajectories](spec/trajectories/level-1.ts) · [assertions](spec/assertions/level-1.ts) |
| Percussion mix · 鼓组混音 | [remix.mjs](tools/remix.mjs) · [track credits](MUSIC.md) |

## License · 授权

The [Beat Ascent Noncommercial License 1.0](LICENSE) allows noncommercial use, modification and free redistribution of this version’s original code and documentation. Commercial use, including ad-supported hosting and paid downloads, requires prior written permission from the rights holder.

本版原创代码和配套原创文档采用[《逐拍而上》非商业许可 1.0](LICENSE)，允许非商业使用、修改和免费分发。广告变现、收费下载等商业使用须事先获得权利人书面许可。

The license change leaves [prior MIT grants for the 0.12.8 source](https://github.com/lovekiss2020/beat-ascent/blob/eed564b2fab4d7842a48ff00fdd4cd05da945f8a/LICENSE) intact. Art, music, sound effects and the Lyvo engine, runtime, plugins and SDK retain their own terms. See [ASSETS.md](ASSETS.md) and [MUSIC.md](MUSIC.md).

本次许可变更保留[此前对 0.12.8 源码授予的 MIT 权利](https://github.com/lovekiss2020/beat-ascent/blob/eed564b2fab4d7842a48ff00fdd4cd05da945f8a/LICENSE)。美术、音乐、音效以及 Lyvo 引擎、运行时、插件和 SDK 沿用各自许可。详见[素材说明](ASSETS.md)和[配乐署名](MUSIC.md)。
