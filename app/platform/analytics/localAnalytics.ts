export type PuzzleAnalytics = {
  version: 1;
  puzzleId: string;
  sessions: number;
  totalPlaySeconds: number;
  hints: number;
  mistakes: number;
  undo: number;
  redo: number;
  constraintStalls: Record<string, number>;
};

export const emptyAnalytics = (puzzleId: string): PuzzleAnalytics => ({
  version: 1,
  puzzleId,
  sessions: 0,
  totalPlaySeconds: 0,
  hints: 0,
  mistakes: 0,
  undo: 0,
  redo: 0,
  constraintStalls: {},
});

export function mergeAnalytics(
  current: PuzzleAnalytics,
  event:
    | { type: "session"; seconds: number }
    | { type: "hint" | "mistake" | "undo" | "redo" }
    | { type: "stall"; constraintId: string },
): PuzzleAnalytics {
  if (event.type === "session")
    return {
      ...current,
      sessions: current.sessions + 1,
      totalPlaySeconds: current.totalPlaySeconds + Math.max(0, event.seconds),
    };
  if (event.type === "stall")
    return {
      ...current,
      constraintStalls: {
        ...current.constraintStalls,
        [event.constraintId]: (current.constraintStalls[event.constraintId] ?? 0) + 1,
      },
    };
  if (event.type === "hint") return { ...current, hints: current.hints + 1 };
  if (event.type === "mistake") return { ...current, mistakes: current.mistakes + 1 };
  if (event.type === "undo") return { ...current, undo: current.undo + 1 };
  return { ...current, redo: current.redo + 1 };
}
