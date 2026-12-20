import type { AnimClipDefInput } from '@engine'

export const clipCelebrate: AnimClipDefInput = {
  "name": "celebrate",
  "duration": 75,
  "loop": false,
  "tracks": [
    {
      "kind": "num",
      "path": "medal",
      "target": "scale",
      "keys": [
        {
          "t": 0,
          "v": 0.74,
          "i": 0,
          "o": 0,
          "step": false
        },
        {
          "t": 4,
          "v": 1.31,
          "i": 0,
          "o": 0,
          "step": false
        },
        {
          "t": 9,
          "v": 0.93,
          "i": 0,
          "o": 0,
          "step": false
        },
        {
          "t": 14,
          "v": 1.04,
          "i": 0,
          "o": 0,
          "step": false
        },
        {
          "t": 19,
          "v": 1,
          "i": 0,
          "o": 0,
          "step": false
        }
      ]
    },
    {
      "kind": "num",
      "path": "halo",
      "target": "scale",
      "keys": [
        {
          "t": 0,
          "v": 0.4,
          "i": 0,
          "o": 0,
          "step": false
        },
        {
          "t": 10,
          "v": 1.1,
          "i": 0,
          "o": 0,
          "step": false
        },
        {
          "t": 21,
          "v": 1,
          "i": 0,
          "o": 0,
          "step": false
        },
        {
          "t": 42,
          "v": 1.055,
          "i": 0,
          "o": 0,
          "step": false
        },
        {
          "t": 66,
          "v": 1,
          "i": 0,
          "o": 0,
          "step": false
        }
      ]
    },
    {
      "kind": "num",
      "path": "score",
      "target": "scale",
      "keys": [
        {
          "t": 0,
          "v": 0,
          "i": 0,
          "o": 0,
          "step": false
        },
        {
          "t": 9,
          "v": 0.03,
          "i": 0,
          "o": 0,
          "step": false
        },
        {
          "t": 39,
          "v": 0.88,
          "i": 0,
          "o": 0,
          "step": false
        },
        {
          "t": 56,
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
