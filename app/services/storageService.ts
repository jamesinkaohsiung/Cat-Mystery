import cats from "../data/cats.json";
import type { CaseCompletion, GameSettings, GameSnapshot, MysteryCase, SaveData } from "../types/game";
import { normalizeLanguage } from "../i18n/languages";

export const SAVE_KEY = "pawprint-parlor-save-v3";
const V2_KEY = "pawprint-parlor-save-v2";
const LEGACY_KEY = "pawprint-parlor-save-v1";
export const SAVE_VERSION = 4;

export const defaultSettings: GameSettings = { sound: true, music: true, animations: true, language: "en", reasoningAssistance:"manual" };
export const createDefaultSave = (): SaveData => ({
  saveVersion: SAVE_VERSION,
  activeCaseId: null,
  activeGame: null,
  activeSceneGame: null,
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
  return { ...next, activeCaseId:null, activeGame:null, activeSceneGame:null, lastPlayedAt:new Date().toISOString() };
};

export const loadSave = (): SaveData => {
  if (typeof window === "undefined") return createDefaultSave();
  try {
    const current = localStorage.getItem(SAVE_KEY);
    if (current) {
      const parsed = JSON.parse(current) as Partial<SaveData>;
      if (parsed.saveVersion === SAVE_VERSION || parsed.saveVersion === 3) {
        const settings = { ...defaultSettings, ...parsed.settings };
        return { ...createDefaultSave(), ...parsed, saveVersion:SAVE_VERSION, settings: { ...settings, language: normalizeLanguage(settings.language),reasoningAssistance:settings.reasoningAssistance==="assisted"?"assisted":"manual" } };
      }
    }
    const v2 = localStorage.getItem(V2_KEY);
    if (v2) {
      const parsed = JSON.parse(v2) as Partial<SaveData>;
      const settings={...defaultSettings,...parsed.settings};
      const migrated={...createDefaultSave(),...parsed,saveVersion:SAVE_VERSION,activeCaseId:null,activeGame:null,activeSceneGame:null,settings:{...settings,language:normalizeLanguage(settings.language)}};
      saveProgress(migrated);
      return migrated;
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

export const clearActiveGame = (save: SaveData): SaveData => ({ ...save, activeCaseId: null, activeGame: null, activeSceneGame:null });

export const recordCaseCompletion = (save: SaveData, mysteryCase: MysteryCase, completion: CaseCompletion): SaveData => {
  const newlyUnlocked = cats.filter(cat => cat.unlockRequirement.type === "completeCase" && cat.unlockRequirement.caseId === mysteryCase.id).map(cat => cat.id);
  return {
    ...save,
    activeCaseId: null,
    activeGame: null,
    completedCases: { ...save.completedCases, [mysteryCase.id]: completion },
    caseBestTimes: { ...save.caseBestTimes, [mysteryCase.id]: Math.min(save.caseBestTimes[mysteryCase.id] ?? Infinity, completion.timeSeconds) },
    caseBestStars: { ...save.caseBestStars, [mysteryCase.id]: Math.max(save.caseBestStars[mysteryCase.id] ?? 0, completion.stars) },
    unlockedCats: [...new Set([...save.unlockedCats, ...newlyUnlocked])],
    achievements: [...new Set([...save.achievements, "first-case"])],
  };
};

export const resetStoredCurrentGame = (): void => {
  if (typeof window === "undefined") return;
  try {
    const save = loadSave();
    saveProgress(clearActiveGame(save));
  } catch {
    try { localStorage.removeItem(SAVE_KEY); } catch { /* storage can be unavailable */ }
  }
};
