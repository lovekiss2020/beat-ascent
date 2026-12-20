// 动画数据：AI 与 Web 编辑器共同维护此文件。
import type { AnimClipDefInput } from '@engine'

export const clipBeatPulse: AnimClipDefInput = {
  "name": "beatPulse",
  "duration": 15,
  "loop": false,
  "tracks": [
    {
      "kind": "num",
      "path": "ring",
      "target": "scale",
      "keys": [
        {
          "t": 0,
          "v": 1,
          "i": 0,
          "o": 0,
          "step": false
        },
        {
          "t": 3,
          "v": 0.961,
          "i": 0,
          "o": 0,
          "step": false
        },
        {
          "t": 7,
          "v": 1.055,
          "i": 0,
          "o": 0,
          "step": false
        },
        {
          "t": 11,
          "v": 0.995,
          "i": 0,
          "o": 0,
          "step": false
        },
        {
          "t": 15,
          "v": 1,
          "i": 0,
          "o": 0,
          "step": false
        }
      ]
    },
    {
      "kind": "num",
      "path": "light",
      "target": "scale",
      "keys": [
        {
          "t": 0,
          "v": 1,
          "i": 0,
          "o": 0,
          "step": false
        },
        {
          "t": 3,
          "v": 1.45,
          "i": 0,
          "o": 0,
          "step": false
        },
        {
          "t": 7,
          "v": 1.2,
          "i": -0.052,
          "o": -0.052,
          "step": false
        },
        {
          "t": 15,
          "v": 1,
          "i": 0,
          "o": 0,
          "step": false
        }
      ]
    }
  ],
  "events": []
}
