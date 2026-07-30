import cats from "../data/cats.json";
import locations from "../data/locations.json";
import items from "../data/items.json";
import templates from "../data/clues.json";
import difficultyConfig from "../data/difficulty.json";
import { generateSudoku } from "./sudoku";
import type { Answer, Clue, Difficulty, GameSnapshot, MysteryCase } from "../types/game";

export const seededRandom = (seed: number): (() => number) => {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
};

const seededShuffle = <T,>(values: T[], random: () => number): T[] => {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index--) {
    const swap = Math.floor(random() * (index + 1));
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
};

const template = (values: string[], index: number): string => values[index % values.length];

export const buildCaseClues = (mysteryCase: MysteryCase): Clue[] => {
  const random = seededRandom(mysteryCase.clueSeed);
  const clues: Clue[] = [];
  cats.filter(cat => mysteryCase.cats.includes(cat.id) && cat.id !== mysteryCase.culpritId).forEach((cat, index) => {
    clues.push({ id: `${mysteryCase.id}-cat-${cat.id}`, kind: "cat", text: template(templates.catNotCulprit, index).replace("{cat}", cat.name) });
  });
  locations.filter(place => mysteryCase.locations.includes(place.id) && place.id !== mysteryCase.locationId).forEach((place, index) => {
    clues.push({ id: `${mysteryCase.id}-location-${place.id}`, kind: "location", text: template(templates.locationNot, index).replace("{location}", place.name) });
  });
  items.filter(item => mysteryCase.items.includes(item.id) && item.id !== mysteryCase.itemId).forEach((item, index) => {
    clues.push({ id: `${mysteryCase.id}-item-${item.id}`, kind: "item", text: template(templates.itemNot, index).replace("{item}", item.name) });
  });
  return seededShuffle(clues, random);
};

export const createCaseGame = (mysteryCase: MysteryCase): GameSnapshot => {
  const sudoku = generateSudoku(mysteryCase.difficulty, seededRandom(mysteryCase.sudokuSeed));
  return {
    ...sudoku,
    board: [...sudoku.puzzle],
    notes: {},
    answer: { catId: mysteryCase.culpritId, locationId: mysteryCase.locationId, itemId: mysteryCase.itemId },
    clues: buildCaseClues(mysteryCase),
    difficulty: mysteryCase.difficulty,
    startedAt: Date.now(),
    sudokuComplete: false,
    selectedAnswer: {},
    caseId: mysteryCase.id,
    mistakes: 0,
    hintsUsed: 0,
    deductionMarks: {},
  };
};

export const calculateStars = (difficulty: Difficulty, timeSeconds: number, mistakes: number, hintsUsed: number): number => {
  if (hintsUsed > 0) return 1;
  const limit = difficultyConfig[difficulty].threeStarSeconds;
  return mistakes === 0 && timeSeconds < limit ? 3 : 2;
};

export const isCaseUnlocked = (mysteryCase: MysteryCase, completedCaseIds: string[]): boolean =>
  mysteryCase.unlockRequirement.type === "default" || completedCaseIds.includes(mysteryCase.unlockRequirement.caseId);

export const getNextUnlockedCase = (allCases: MysteryCase[], currentCase: MysteryCase, completedCaseIds: string[]): MysteryCase | null => {
  const next = allCases.find(item => item.caseNumber === currentCase.caseNumber + 1);
  return next && isCaseUnlocked(next, completedCaseIds) ? next : null;
};

export const answerForCase = (mysteryCase: MysteryCase): Answer => ({
  catId: mysteryCase.culpritId,
  locationId: mysteryCase.locationId,
  itemId: mysteryCase.itemId,
});
