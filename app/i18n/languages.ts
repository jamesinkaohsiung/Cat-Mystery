import type { GameSettings } from "../types/game";

export type AppLanguage = GameSettings["language"];
export const supportedLanguages: readonly AppLanguage[] = ["en", "zh-TW", "ja"];

export function normalizeLanguage(value: unknown): AppLanguage {
  return supportedLanguages.includes(value as AppLanguage) ? value as AppLanguage : "en";
}
