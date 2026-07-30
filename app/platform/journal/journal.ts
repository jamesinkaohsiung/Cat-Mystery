export type JournalCheck = {
  id: string;
  label: string;
  state: "unknown" | "possible" | "excluded";
};
export type JournalNote = { id: string; title: string; body: string; createdAt: number };
export type JournalRelationship = {
  id: string;
  fromId: string;
  toId: string;
  label: string;
  direction: "forward" | "both";
};
export type DetectiveJournal = {
  version: 1;
  puzzleId: string;
  suspectChecks: Record<string, JournalCheck[]>;
  timeline: JournalNote[];
  evidence: JournalNote[];
  roomNotes: Record<string, string>;
  suspectNotes: Record<string, string>;
  personalMemo: string;
  relationships: JournalRelationship[];
};

export const createJournal = (puzzleId: string): DetectiveJournal => ({
  version: 1,
  puzzleId,
  suspectChecks: {},
  timeline: [],
  evidence: [],
  roomNotes: {},
  suspectNotes: {},
  personalMemo: "",
  relationships: [],
});

export function safeParseJournal(value: string | null, puzzleId: string): DetectiveJournal {
  if (!value) return createJournal(puzzleId);
  try {
    const parsed = JSON.parse(value) as Partial<DetectiveJournal>;
    if (parsed.version !== 1 || parsed.puzzleId !== puzzleId) return createJournal(puzzleId);
    return { ...createJournal(puzzleId), ...parsed };
  } catch {
    return createJournal(puzzleId);
  }
}
