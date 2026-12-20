import { atIndex } from "./required";
import type { IWorld } from "@engine/simulation/types";
import type { Blackboard } from "@engine/components/built-in/blackboard";
import messages from "./messages.json";

export const languages = {
  "zh-Hans": "语言  ·  简体中文",
  "zh-Hant": "語言  ·  繁體中文",
  en: "Language  ·  English",
  ja: "言語  ·  日本語",
  ko: "언어  ·  한국어",
};
export type Locale = keyof typeof languages;
const locales = Object.keys(languages) as Locale[];
export function localeFor(device = "", saved = ""): Locale {
  const choice = locales.find((code) => code === saved);
  if (choice) return choice;
  const [lang, ...tags] = device.toLowerCase().split(/[-_]/);
  if (lang === "zh")
    return tags.some((t) => ["hant", "tw", "hk", "mo"].includes(t))
      ? "zh-Hant"
      : "zh-Hans";
  return lang === "ja" || lang === "ko" ? lang : "en";
}
function language(w: IWorld) {
  return (
    w
      .getEntity("route")!
      .getComponent<Blackboard>("Blackboard")!
      .get<Locale>("language") ?? "zh-Hans"
  );
}
export function nextLanguage(w: IWorld) {
  return atIndex(locales, (locales.indexOf(language(w)) + 1) % locales.length);
}
// Replace phrases in one pass so translated text, names and counters remain intact.
const phrases: Record<string, string[]> = messages;
const pattern = new RegExp(
  Object.keys(phrases)
    .sort((a, b) => b.length - a.length)
    .map((key) => key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|"),
  "g",
);
export function tr(w: IWorld, source: string) {
  const index = locales.indexOf(language(w)) - 1;
  if (index < 0) return source;
  return source.replace(pattern, (key) => phrases[key]?.[index] ?? key);
}
