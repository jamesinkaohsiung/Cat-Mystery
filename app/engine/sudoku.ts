import type { Difficulty } from "../types/game";

const shuffle = <T,>(values: T[], random: () => number = Math.random): T[] => {
  const next = [...values];
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
};

const valid = (board: number[], index: number, value: number): boolean => {
  const row = Math.floor(index / 9);
  const col = index % 9;
  for (let i = 0; i < 9; i++) {
    if (board[row * 9 + i] === value || board[i * 9 + col] === value) return false;
  }
  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;
  for (let r = boxRow; r < boxRow + 3; r++)
    for (let c = boxCol; c < boxCol + 3; c++)
      if (board[r * 9 + c] === value) return false;
  return true;
};

export const solveBoard = (input: number[], randomize = false, random: () => number = Math.random): number[] | null => {
  const board = [...input];
  const walk = (): boolean => {
    const index = board.indexOf(0);
    if (index === -1) return true;
    const values = randomize ? shuffle([1,2,3,4,5,6,7,8,9], random) : [1,2,3,4,5,6,7,8,9];
    for (const value of values) {
      if (!valid(board, index, value)) continue;
      board[index] = value;
      if (walk()) return true;
      board[index] = 0;
    }
    return false;
  };
  return walk() ? board : null;
};

const countSolutions = (input: number[], limit = 2): number => {
  const board = [...input];
  let count = 0;
  const walk = (): void => {
    if (count >= limit) return;
    const index = board.indexOf(0);
    if (index === -1) { count++; return; }
    for (let value = 1; value <= 9; value++) {
      if (!valid(board, index, value)) continue;
      board[index] = value;
      walk();
      board[index] = 0;
    }
  };
  walk();
  return count;
};

export const hasUniqueSolution = (board: number[]): boolean => countSolutions(board) === 1;

export const generateSudoku = (difficulty: Difficulty, random: () => number = Math.random): { puzzle: number[]; solution: number[] } => {
  const solution = solveBoard(Array(81).fill(0), true, random)!;
  const targets: Record<Difficulty, number> = { easy: 42, medium: 36, hard: 31, expert: 27 };
  const puzzle = [...solution];
  for (const index of shuffle([...Array(81).keys()], random)) {
    if (puzzle.filter(Boolean).length <= targets[difficulty]) break;
    const previous = puzzle[index];
    puzzle[index] = 0;
    if (countSolutions(puzzle) !== 1) puzzle[index] = previous;
  }
  return { puzzle, solution };
};
