import type { AnimClipDefInput } from '@engine'

export const clipReward: AnimClipDefInput = {
  "name": "reward",
  "duration": 36,
  "loop": false,
  "tracks": [
    {
      "kind": "num",
      "path": "prize",
      "target": "scale",
      "keys": [
        {
          "t": 0,
          "v": 0.46,
          "i": 0,
          "o": 0,
          "step": false
        },
        {
          "t": 6,
          "v": 1.18,
          "i": 0,
          "o": 0,
          "step": false
        },
        {
          "t": 11,
          "v": 0.95,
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
        },
        {
          "t": 26,
          "v": 0.63,
          "i": 0,
          "o": 0,
          "step": false
        },
        {
          "t": 34,
          "v": 0.38,
          "i": 0,
          "o": 0,
          "step": false
        },
        {
          "t": 36,
          "v": 0.36,
          "i": 0,
          "o": 0,
          "step": false
        }
      ]
    },
    {
      "kind": "num",
      "path": "rays",
      "target": "scale",
      "keys": [
        {
          "t": 0,
          "v": 0.25,
          "i": 0,
          "o": 0,
          "step": false
        },
        {
          "t": 5,
          "v": 0.95,
          "i": 0,
          "o": 0,
          "step": false
        },
        {
          "t": 13,
          "v": 1.18,
          "i": 0,
          "o": 0,
          "step": false
        },
        {
          "t": 20,
          "v": 1.29,
          "i": 0,
          "o": 0,
          "step": false
        }
      ]
    },
    {
      "kind": "num",
      "path": "specks",
      "target": "scale",
      "keys": [
        {
          "t": 0,
          "v": 0.25,
          "i": 0,
          "o": 0,
          "step": false
        },
        {
          "t": 4,
          "v": 1.14,
          "i": 0,
          "o": 0,
          "step": false
        },
        {
          "t": 13,
          "v": 0.86,
          "i": 0,
          "o": 0,
          "step": false
        },
        {
          "t": 24,
          "v": 0,
          "i": 0,
          "o": 0,
          "step": false
        }
      ]
    },
    {
      "kind": "num",
      "path": "badge",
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
          "t": 5,
          "v": 1.13,
          "i": 0,
          "o": 0,
          "step": false
        },
        {
          "t": 9,
          "v": 1,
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
        },
        {
          "t": 25,
          "v": 0,
          "i": 0,
          "o": 0,
          "step": false
        }
      ]
    }
  ],
  "events": []
}
