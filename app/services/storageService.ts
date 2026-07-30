import cats from "../data/cats.json";
import type { GameSettings, GameSnapshot, SaveData } from "../types/game";

export const SAVE_KEY = "pawprint-parlor-save-v2";
const LEGACY_KEY = "pawprint-parlor-save-v1";
export const SAVE_VERSION = 2;

export const defaultSettings: GameSettings = { sound: true, music: true, animations: true, language: "en" };
export const createDefaultSave = (): SaveData => ({
  saveVersion: SAVE_VERSION,
  activeCaseId: null,
  activeGame: null,
  completedCases: {},
  caseBestTimes: {},
  caseBestStars: {},
  unlockedCats: cats.filter(cat => cat.unlockedByDefault).map(cat => cat.id),
  settings: defaultSettings,
  achievements: [],
  lastPlayedAt: null,
});

const isGameSnapshot = (value: unknown): value is GameSnapshot => {
  if (!value || typeof value !== "object") return false;
  const game = value as Partial<GameSnapshot>;
  return Array.isArray(game.puzzle) && game.puzzle.length === 81 && Array.isArray(game.solution) && game.solution.length === 81;
};

export const migrateLegacySave = (legacy: unknown): SaveData => {
  const next = createDefaultSave();
  if (!isGameSnapshot(legacy)) return next;
  return {
    ...next,
    activeCaseId: legacy.caseId ?? "case-001",
    activeGame: { ...legacy, caseId: legacy.caseId ?? "case-001", mistakes: legacy.mistakes ?? 0, hintsUsed: legacy.hintsUsed ?? 0, deductionMarks: legacy.deductionMarks ?? {} },
    lastPlayedAt: new Date().toISOString(),
  };
};

export const loadSave = (): SaveData => {
  if (typeof window === "undefined") return createDefaultSave();
  try {
    const current = localStorage.getItem(SAVE_KEY);
    if (current) {
      const parsed = JSON.parse(current) as Partial<SaveData>;
      if (parsed.saveVersion === SAVE_VERSION) return { ...createDefaultSave(), ...parsed, settings: { ...defaultSettings, ...parsed.settings } };
    }
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      const migrated = migrateLegacySave(JSON.parse(legacy));
      saveProgress(migrated);
      return migrated;
    }
  } catch {
    return createDefaultSave();
  }
  return createDefaultSave();
};

export const saveProgress = (save: SaveData): void => {
  if (typeof window === "undefined") return;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ ...save, saveVersion: SAVE_VERSION, lastPlayedAt: new Date().toISOString() })); } catch { /* storage can be unavailable */ }
};

export const clearActiveGame = (save: SaveData): SaveData => ({ ...save, activeCaseId: null, activeGame: null });
