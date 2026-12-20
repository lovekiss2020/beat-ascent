import { atIndex } from "./required";
import { tr } from "./i18n";
import type { IWorld } from "@engine/simulation/types";
import select from "../assets/ui/select.json";
import { songs, type Action } from "./course";
import { node, ui } from "./feedback";
import { SECOND, type Run } from "./state";

const slots = select.filter((n) => /^choose\d+$/.test(n.id));
const perPage = slots.length;
const columns = slots.filter((n) => n.y === atIndex(slots, 0).y).length;
const starts = [0, 6, 9, 15]; // Original set, extended mixes, Abstraction
const numPages = starts.length;
const previewCount = select.filter((n) => /^beatCue\d+$/.test(n.id)).length;
const pageOf = (track: number) =>
  starts.filter((start) => start <= track).length - 1;
// The previous clear unlocks a stage. Existing clears remain playable even
// when the player finished songs out of sequence in an older release.
export function unlocked(s: Run, track = s.track) {
  return (
    !!songs[track] &&
    (track === 0 ||
      atIndex(s.records, track).stars > 0 ||
      atIndex(s.records, track - 1).stars > 0)
  );
}
export function prerequisite(s: Run) {
  let track = s.track;
  while (track > 0 && !unlocked(s, track)) track--;
  return track;
}
export const previewTicks = 8 * SECOND;

// Commands always carry the absolute track index, including replays and saves.
export function selectTrack(track: number, command: string, key: Action | "") {
  if (command === "flipTape")
    return "song" + starts[(pageOf(track) + 1) % numPages];
  if (/^page[0-3]$/.test(command)) {
    const page = Number(command.slice(4));
    return page === pageOf(track) ? "" : "song" + atIndex(starts, page);
  }
  if (command === "song" + track) return "listen";
  if (command || !key || key === "tap" || key === "hold") return command;
  const offset = { left: -1, right: 1, up: -columns, down: columns }[key];
  return "song" + ((track + offset + songs.length) % songs.length);
}

export function showTracks(w: IWorld, s: Run) {
  const label = (id: string) => node(w, id);
  const page = pageOf(s.track);
  const start = atIndex(starts, page);
  const remaining = (starts[page + 1] ?? songs.length) - start;
  label("mixTag").text = tr(w, songs.length + " 首");
  for (let i = 0; i < numPages; i++)
    label("tabArt" + i).spriteId = ui(page === i ? "lime" : "paper");
  for (let slot = 0; slot < perPage; slot++) {
    const track = start + slot;
    const song = slot < remaining ? atIndex(songs, track) : undefined;
    const button = label("choose" + slot);
    label("active" + slot).visible = track === s.track;
    if (button.visible !== !!song) {
      for (const id of [
        "card",
        "sleeve",
        "song",
        "bpm",
        "stars",
        "choose",
        "duration",
      ])
        label(id + slot).visible = !!song;
    }
    const locked = !!song && !unlocked(s, track);
    label("lock" + slot).visible = locked;
    label("sleeve" + slot).alphaPct = locked ? 48 : 100;
    if (!song) continue;
    label("song" + slot).text = tr(w, song.name);
    const seconds = Math.round(song.level.finish / SECOND);
    label("duration" + slot).text =
      Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
    label("bpm" + slot).text = song.level.bpm + " BPM";
    if (button.action !== "song" + track) {
      button.action = "song" + track;

      const cover = select.find((n) => n.id === "sleeve" + track);
      label("sleeve" + slot).spriteId = cover?.spriteId ?? ui("album" + track);
    }
    const stars = atIndex(s.records, track).stars;
    label("stars" + slot).text = "★".repeat(stars) + "☆".repeat(3 - stars);
  }

  // The final partial page uses its free row for a preview of the real chart.
  const opening = label("previewStage");
  opening.visible = remaining <= perPage - columns;
  if (!opening.visible) return;
  const level = atIndex(songs, s.track).level;
  label("previewStats").text = tr(
    w,
    s.route.length + " 个动作   /   " + level.routes.length + " 条路线",
  );
  const ping = label("previewPing");
  ping.visible = false;
  const t = previewTicks - s.preview;
  for (let i = 0; i < previewCount; i++) {
    const e = s.route[i];
    const icon = label("beatCue" + i);
    const hint = label("beatMove" + i);
    icon.visible = hint.visible = !!e;
    if (!e) continue;
    icon.spriteId = ui("note-" + (e.fork ? "fork" : e.kind));
    hint.text = tr(
      w,
      e.fork ? "选路" : e.chain > 1 ? "按住" : gestures[e.kind],
    );
    const age = t - e.at;
    icon.alphaPct = hint.alphaPct = s.preview && age >= 13 ? 54 : 100;
    if (s.preview && age >= 0 && age < 13) {
      ping.visible = true;
      ping.x = icon.x + (icon.w - ping.w) / 2;
      ping.y = icon.y + (icon.h - ping.h) / 2;
    }
  }
}
const gestures = {
  up: "上滑",
  down: "下滑",
  left: "左滑",
  right: "右滑",
  tap: "单击",
  hold: "长按",
};
