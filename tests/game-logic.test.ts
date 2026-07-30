import { describe, expect, it } from "vitest";
import casesData from "../app/data/cases.json";
import catsData from "../app/data/cats.json";
import locationsData from "../app/data/locations.json";
import itemsData from "../app/data/items.json";
import { buildCaseClues, calculateStars, createCaseGame, getNextUnlockedCase, isCaseUnlocked } from "../app/engine/caseEngine";
import { createDefaultSave, recordCaseCompletion } from "../app/services/storageService";
import { generateSudoku, hasUniqueSolution } from "../app/engine/sudoku";
import type { CatProfile, Difficulty, MysteryCase } from "../app/types/game";

const cases = casesData as MysteryCase[];

describe("Sudoku generator", () => {
  it.each(["easy","medium","hard","expert"] as Difficulty[])("creates a unique %s board", difficulty => {
    for (let run=0;run<5;run++) {
      const game = generateSudoku(difficulty);
      expect(game.puzzle).toHaveLength(81);
      expect(game.solution).toHaveLength(81);
      expect(hasUniqueSolution(game.puzzle)).toBe(true);
    }
  });
});

describe("case engine", () => {
  it("reproduces the same puzzle and answer from seeds", () => {
    const first = createCaseGame(cases[0]);
    const second = createCaseGame(cases[0]);
    expect(first.puzzle).toEqual(second.puzzle);
    expect(first.answer).toEqual(second.answer);
    expect(first.clues).toEqual(second.clues);
  });
  it.each(cases)("has one complete answer for $id", mysteryCase => {
    const game = createCaseGame(mysteryCase);
    expect(game.answer).toEqual({ catId:mysteryCase.culpritId, locationId:mysteryCase.locationId, itemId:mysteryCase.itemId });
    expect(new Set(Object.values(game.answer)).size).toBe(3);
  });
  it.each(cases)("generates non-contradictory exclusion clues for $id", mysteryCase => {
    const clues = buildCaseClues(mysteryCase);
    expect(clues).toHaveLength(24);
    expect(clues.some(clue=>clue.id.endsWith(mysteryCase.culpritId))).toBe(false);
    expect(clues.some(clue=>clue.id.endsWith(mysteryCase.locationId))).toBe(false);
    expect(clues.some(clue=>clue.id.endsWith(mysteryCase.itemId))).toBe(false);
  });
  it("locks sequential cases until the previous case is complete", () => {
    expect(isCaseUnlocked(cases[0],[])).toBe(true);
    expect(isCaseUnlocked(cases[1],[])).toBe(false);
    expect(isCaseUnlocked(cases[1],["case-001"])).toBe(true);
  });
  it("simulates all ten cases, unlocking each next case and stopping safely after Case 010", () => {
    let save=createDefaultSave();
    cases.forEach((mysteryCase,index)=>{
      expect(isCaseUnlocked(mysteryCase,Object.keys(save.completedCases))).toBe(true);
      const game=createCaseGame(mysteryCase);
      game.board=[...game.solution];
      game.sudokuComplete=true;
      game.selectedAnswer={...game.answer};
      expect(game.selectedAnswer).toEqual(game.answer);
      save=recordCaseCompletion(save,mysteryCase,{completedAt:`case-${index}`,timeSeconds:300,mistakes:0,hintsUsed:0,stars:3});
      const next=getNextUnlockedCase(cases,mysteryCase,Object.keys(save.completedCases));
      if(index<cases.length-1)expect(next?.id).toBe(cases[index+1].id);
      else expect(next).toBeNull();
    });
    expect(Object.keys(save.completedCases)).toHaveLength(10);
  });
});

describe("star rating", () => {
  it("awards one star when a hint was used", () => expect(calculateStars("easy",100,0,1)).toBe(1));
  it("awards two stars for a clean but slow solve", () => expect(calculateStars("easy",700,0,0)).toBe(2));
  it("awards two stars when mistakes were made", () => expect(calculateStars("easy",100,1,0)).toBe(2));
  it("awards three stars for a fast perfect solve", () => expect(calculateStars("easy",100,0,0)).toBe(3));
});

describe("JSON data", () => {
  it("contains ten distinct playable cases", () => expect(new Set(cases.map(item=>item.id)).size).toBe(10));
  it("references only valid entity IDs in every case", () => {
    const catIds=new Set(catsData.map(item=>item.id)),locationIds=new Set(locationsData.map(item=>item.id)),itemIds=new Set(itemsData.map(item=>item.id));
    cases.forEach(item=>{
      expect(catIds.has(item.culpritId)).toBe(true);
      expect(locationIds.has(item.locationId)).toBe(true);
      expect(itemIds.has(item.itemId)).toBe(true);
      item.cats.forEach(id=>expect(catIds.has(id)).toBe(true));
      item.locations.forEach(id=>expect(locationIds.has(id)).toBe(true));
      item.items.forEach(id=>expect(itemIds.has(id)).toBe(true));
    });
  });
  it("contains nine fully described cat profiles", () => {
    const cats = catsData as CatProfile[];
    expect(cats).toHaveLength(9);
    cats.forEach(cat=>expect([cat.nickname,cat.birthday,cat.personality,cat.favoriteFood,cat.hobby,cat.description]).not.toContain(""));
  });
});
