import type { CellId, LocalizedText, SceneModel, Suspect, Victim } from "../../types/scene";

export type ConstraintOperator =
  | "inArea"
  | "inRow"
  | "inColumn"
  | "onTag"
  | "besideObject"
  | "besideSuspect"
  | "sameArea"
  | "relativeDirection"
  | "distance"
  | "areaOccupancy"
  | "closerToVictim"
  | "aloneInArea"
  | "attributeInArea";

export type ConstraintLeaf = {
  kind: "predicate";
  operator: ConstraintOperator;
  args: Record<string, string | number | boolean | string[]>;
};

export type ConstraintExpression =
  | ConstraintLeaf
  | { kind: "and"; children: ConstraintExpression[] }
  | { kind: "or"; children: ConstraintExpression[]; exclusive?: boolean }
  | { kind: "not"; child: ConstraintExpression };

export type PuzzleConstraint = {
  id: string;
  clue: LocalizedText;
  expression: ConstraintExpression;
  enabled?: boolean;
  tags?: string[];
};

export type PuzzleDefinition = {
  schemaVersion: 4;
  id: string;
  title: LocalizedText;
  scene: SceneModel;
  suspects: Suspect[];
  victim: Victim;
  constraints: PuzzleConstraint[];
  solution?: Record<string, CellId>;
  culpritId?: string;
  themeId: string;
  metadata?: Record<string, string | number | boolean>;
};

export type Placement = Record<string, CellId>;
export type TruthValue = true | false | undefined;

export type Evidence = {
  kind: "placement" | "candidate" | "scene" | "constraint";
  label: string;
  suspectId?: string;
  cellId?: CellId;
  constraintId?: string;
};

export type ExplainNode = {
  kind: "reason" | "constraint" | "evidence" | "effect";
  label: string;
  constraintId?: string;
  evidence?: Evidence[];
  affectedCandidates?: Array<{ suspectId: string; cellId: CellId; action: "exclude" | "place" }>;
  children?: ExplainNode[];
};

export type DeductionTechnique =
  | "singleCandidate"
  | "areaDeduction"
  | "direction"
  | "adjacency"
  | "eitherOr"
  | "attribute"
  | "occupancy"
  | "composite";

export type DeductionStep = {
  index: number;
  technique: DeductionTechnique;
  action: "exclude" | "place";
  suspectId: string;
  cellId: CellId;
  reason: ExplainNode;
  candidatesBefore: number;
  candidatesAfter: number;
};

export type PuzzleProfile = {
  label: "Easy" | "Medium" | "Hard" | "Expert";
  score: number;
  logicalSteps: number;
  techniques: Record<DeductionTechnique, number>;
  guesses: number;
  backtracking: number;
  maxBranching: number;
};

export type SolveResult = {
  solutions: Placement[];
  uniqueSolution: Placement | null;
  validPlacements: Record<string, CellId[]>;
  steps: DeductionStep[];
  profile: PuzzleProfile;
};

export type PuzzleIssue = {
  severity: "error" | "warning" | "info";
  code: string;
  message: string;
  constraintIds?: string[];
};

export type CoverageReport = {
  operators: Partial<Record<ConstraintOperator, number>>;
  logicalKinds: { and: number; or: number; not: number; predicate: number };
  suspectCoverage: Record<string, number>;
  areaCoverage: Record<string, number>;
  uncoveredSuspectIds: string[];
  uncoveredAreaIds: string[];
};
