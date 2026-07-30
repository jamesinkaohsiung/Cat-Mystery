// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { createCaseGame } from "../app/engine/caseEngine";
import casesData from "../app/data/cases.json";
import { createDefaultSave, loadSave, migrateLegacySave, SAVE_KEY } from "../app/services/storageService";
import type { MysteryCase } from "../app/types/game";

describe("versioned storage", () => {
  beforeEach(()=>localStorage.clear());
  it("migrates a valid V1 game without losing its board", () => {
    const game=createCaseGame((casesData as MysteryCase[])[0]);
    const migrated=migrateLegacySave(game);
    expect(migrated.saveVersion).toBe(2);
    expect(migrated.activeGame?.puzzle).toEqual(game.puzzle);
  });
  it("recovers safely from corrupt JSON", () => {
    localStorage.setItem(SAVE_KEY,"{broken");
    expect(loadSave()).toEqual(createDefaultSave());
  });
  it("fills missing settings with safe defaults", () => {
    localStorage.setItem(SAVE_KEY,JSON.stringify({saveVersion:2,settings:{sound:false}}));
    const save=loadSave();
    expect(save.settings.sound).toBe(false);
    expect(save.settings.music).toBe(true);
  });
});
