import { writeFileSync } from "node:fs";
import { calibrationWav } from "./calibration.mjs";

writeFileSync("assets/bgm/calibration.wav", calibrationWav());
