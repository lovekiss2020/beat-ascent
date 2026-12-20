# 逐拍而上 · 音乐与授权

选曲页循环播放《星球防线》的菜单音乐，原文件为 `planet-native/assets/music/Menu.mp3`。游戏内文件名为 `assets/bgm/planet-menu.mp3`，保留原音频和原有授权，单独用于菜单，不参与官卡解锁。

本版 21 首官卡曲目均使用项目原创鼓组重新混音。底鼓、军鼓、踩镲和过门按原曲 BPM 合成，保留原曲节拍和长度。选曲菜单及校准曲目保持独立。

All 21 stage tracks have been remixed with original synthesized percussion by Beat Ascent. Original credits and licenses follow.

游戏收录 21 首配乐。下表七首由 Kevin MacLeod（incompetech.com）创作，使用 [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/) 许可。原始 MP3 来自作者网站。请随分发保留曲名、作者、来源、许可及修改说明。作者未为本游戏背书。

| 曲目及来源 | 原曲起点 | 游戏片段 | BPM |
| --- | ---: | ---: | ---: |
| [Wepa](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1700020) | 16.197 秒 | 32.60 秒 | 120 |
| [Funkorama](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100474) | 20.221 秒 | 38.62 秒 | 101 |
| [EDM Detection Mode](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1500026) | 135.015 秒 | 60.00 秒 | 128 |
| [Cipher](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100844) | 32.024 秒 | 26.20 秒 | 150 |
| [Cold Funk](https://incompetech.com/music/royalty-free/index.html?Search=Search&isrc=USUAN1100499) | 34.306 秒 | 180.000 秒 | 112 |
| [Digital Lemonade](https://incompetech.com/music/royalty-free/index.html?Search=Search&isrc=USUAN1700010) | 0.020 秒 | 180.000 秒 | 120 |
| [Breakdown](https://incompetech.com/music/royalty-free/index.html?Search=Search&isrc=USUAN1100796) | 6.879 秒 | 178.283 秒 | 140 |

所有片段均按节拍剪辑、淡入淡出并转码。表中《Wepa》《Funkorama》《Cipher》的音频长度含 64 拍正关与约 0.6 秒收尾。《EDM Detection Mode》选用连续 128 拍。三首新歌《Cold Funk》《Digital Lemonade》《Breakdown》依次选用连续 336、360、416 拍，按 60 Hz 逻辑帧取整时长。这四段长曲另加本项目合成的打击乐，按判定时刻混入，调整音量后转码。三首新歌使用 44.1 kHz 双声道、112 kbps MP3。

Cold Funk, Digital Lemonade and Breakdown by Kevin MacLeod (incompetech.com). Licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Edits include excerpts, fades, level adjustments, layered percussion and transcoding.

Wepa, Funkorama, EDM Detection Mode and Cipher by Kevin MacLeod (incompetech.com). Licensed under CC BY 4.0. Audio edits include excerpting, fades and transcoding. An earlier Wepa gameplay video also includes the preceding six seconds of Wepa and synthesized cues. The overview video starts at 5.25 seconds into Wepa, pauses for the countdown, and restarts the level excerpt at 16.25 seconds into the source track.

《逐拍而上》V8 的 32.5 秒回放 `edm-charge.mp4` 使用 Kevin MacLeod 的《EDM Detection Mode》（128 BPM），从原曲第 120.060 秒截取 64 拍和收尾，混入单击攻击、长按冲撞、收集和结算提示音。曲目来源与 CC BY 4.0 许可见上表。

《树冠电台》和《暴雨追击》是本项目用 `art/music.mjs` 合成的原创配乐。后者以另一套旋律、和声、节奏和重采样播放。游戏音效使用引擎音效，演示片另外混入合成动作声与收集提示声。

游戏中的一分钟版本和 `edm-extended.mp4` 使用 Kevin MacLeod 创作的《EDM Detection Mode》（见上表曲源和 CC BY 4.0 许可）。从原曲 135.015 秒起连续截取 60 秒，经过淡入淡出、转码和音量调整，另加本项目合成的鼓组与动作提示音。开发手记第一期采用《树冠电台》和《暴雨追击》，第二期另有上述 EDM 选段。宣传短片剪入同一关卡的音乐和音效。

EDM Detection Mode by Kevin MacLeod (incompetech.com), [source](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1500026), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The new cut starts at 135.015 s and includes fades, edits, layered percussion and gameplay sounds.

节拍校准伴奏由本项目使用 `art/count-in.mjs` 合成，和关卡曲目分开播放。

## Abstraction · 新曲与重拍

第 10 至 21 首取自 Abstraction 的 [FREE Music Loop Bundle](https://tallbeard.itch.io/music-loop-bundle)。作者以 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) 提供。使用 itch.io 页面播放器提供的 Ogg 版本，按需循环、截取 64 拍，保留约 0.6 秒余音，做淡入淡出并转码为 MP3。作者未为本游戏背书。

| 游戏曲名 | 原文件 | BPM |
| --- | --- | ---: |
| Piecemeal | `Scritch/Week 34 - Piecemeal COLLECTED.ogg` | 100 |
| Schmoovin | `Scritch/Week 37 - Schmoovin.ogg` | 114 |
| Crushing It | `Scritch/Week 30 - Crushing It SMOOV.ogg` | 118 |
| Freefall | `Scritch/Week 21 - Freefall WHAT A VIEW.ogg` | 128 |
| Never Miss | `Scritch/Week 6 - Never Miss FIRE.ogg` | 140 |
| Seaside | `Scritch/Week 26 - Seaside ENDLESS WAVES.ogg` | 144 |
| Mischief | `Scritch/Week 10 - Mischief MELODY.ogg` | 115 |
| Sketchbook 10-14 | `Scritch/Sketchbook 2024-10-14.ogg` | 125 |
| Sketchbook 08-01 | `Scritch/Sketchbook 2024-08-01.ogg` | 128 |
| Sketchbook 07-03 | `Scritch/Sketchbook 2024-07-03.ogg` | 130 |
| Cloak of Darkness | `Scritch/Week 4 - Cloak of Darkness STAGE 2.ogg` | 140 |
| Penguin Town | `Scritch/Three Red Hearts Penguin Town.ogg` | 150 |

Music by Abstraction, [Music Loop Bundle](https://tallbeard.itch.io/music-loop-bundle), [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The 12 tracks above were excerpted, looped where needed, faded and converted to MP3.
