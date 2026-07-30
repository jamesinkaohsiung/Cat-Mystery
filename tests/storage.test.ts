// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createCaseGame } from "../app/engine/caseEngine";
import casesData from "../app/data/cases.json";
import { clearActiveGame, createDefaultSave, loadSave, migrateLegacySave, recordCaseCompletion, SAVE_KEY, saveProgress } from "../app/services/storageService";
import type { MysteryCase } from "../app/types/game";

describe("versioned storage", () => {
  beforeEach(()=>localStorage.clear());
  it("safely clears an incompatible V1 active board", () => {
    const game=createCaseGame((casesData as MysteryCase[])[0]);
    const migrated=migrateLegacySave(game);
    expect(migrated.saveVersion).toBe(4);
    expect(migrated.activeGame).toBeNull();
    expect(migrated.activeSceneGame).toBeNull();
  });
  it("recovers safely from corrupt JSON", () => {
    localStorage.setItem(SAVE_KEY,"{broken");
    expect(loadSave()).toEqual(createDefaultSave());
  });
  it("fills missing settings with safe defaults", () => {
    localStorage.setItem(SAVE_KEY,JSON.stringify({saveVersion:4,settings:{sound:false}}));
    const save=loadSave();
    expect(save.settings.sound).toBe(false);
    expect(save.settings.music).toBe(true);
  });
  it("migrates V3 fields and defaults reasoning assistance without losing scene progress",()=>{
    const scene={version:3,caseId:"case-001",placements:{mimi:"r0c1"},candidateMatrix:{},selectedSuspectId:null,history:[],future:[],startedAt:1,mistakes:0,hintsUsed:0};
    localStorage.setItem(SAVE_KEY,JSON.stringify({...createDefaultSave(),saveVersion:3,activeCaseId:"case-001",activeSceneGame:scene,settings:{sound:true,music:true,animations:true,language:"en"}}));
    const save=loadSave();
    expect(save.saveVersion).toBe(4);
    expect(save.activeSceneGame?.placements.mimi).toBe("r0c1");
    expect(save.settings.reasoningAssistance).toBe("manual");
  });
  it("returns defaults when no current or legacy save exists", () => {
    expect(loadSave()).toEqual(createDefaultSave());
  });
  it("does not throw when browser storage rejects a write", () => {
    const spy=vi.spyOn(Storage.prototype,"setItem").mockImplementation(()=>{throw new DOMException("Quota exceeded","QuotaExceededError")});
    expect(()=>saveProgress(createDefaultSave())).not.toThrow();
    spy.mockRestore();
  });
  it("clears only the active game after completion", () => {
    const save={...createDefaultSave(),activeCaseId:"case-001",activeGame:createCaseGame((casesData as MysteryCase[])[0])};
    const cleared=clearActiveGame(save);
    expect(cleared.activeGame).toBeNull();
    expect(cleared.unlockedCats).toEqual(save.unlockedCats);
  });
  it("preserves better replay records and accepts a faster time", () => {
    const mysteryCase=(casesData as MysteryCase[])[0];
    const initial=recordCaseCompletion(createDefaultSave(),mysteryCase,{completedAt:"a",timeSeconds:300,mistakes:0,hintsUsed:0,stars:3});
    const worse=recordCaseCompletion(initial,mysteryCase,{completedAt:"b",timeSeconds:450,mistakes:2,hintsUsed:1,stars:1});
    expect(worse.caseBestStars[mysteryCase.id]).toBe(3);
    expect(worse.caseBestTimes[mysteryCase.id]).toBe(300);
    const faster=recordCaseCompletion(worse,mysteryCase,{completedAt:"c",timeSeconds:250,mistakes:1,hintsUsed:0,stars:2});
    expect(faster.caseBestTimes[mysteryCase.id]).toBe(250);
    expect(faster.caseBestStars[mysteryCase.id]).toBe(3);
  });
});
