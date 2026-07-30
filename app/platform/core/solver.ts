import { cellId } from "../../types/scene";
import { evaluateExpression, placementObeysRules } from "./evaluator";
import type {
  DeductionStep,
  DeductionTechnique,
  ExplainNode,
  Placement,
  PuzzleConstraint,
  PuzzleDefinition,
  PuzzleProfile,
  SolveResult,
} from "./types";

const enabledConstraints = (puzzle: PuzzleDefinition) =>
  puzzle.constraints.filter((constraint) => constraint.enabled !== false);

const techniqueFor = (constraint?: PuzzleConstraint): DeductionTechnique => {
  if (!constraint) return "singleCandidate";
  const serialized = JSON.stringify(constraint.expression);
  if (serialized.includes("relativeDirection")) return "direction";
  if (serialized.includes("beside")) return "adjacency";
  if (serialized.includes("areaOccupancy")) return "occupancy";
  if (serialized.includes("inArea") || serialized.includes("sameArea")) return "areaDeduction";
  if (constraint.expression.kind === "or") return "eitherOr";
  if (serialized.includes("attribute")) return "attribute";
  return constraint.expression.kind === "predicate" ? "singleCandidate" : "composite";
};

export function enumerateSolutions(
  puzzle: PuzzleDefinition,
  limit = 2,
  partial: Placement = {},
): Placement[] {
  const cells = puzzle.scene.cells
    .filter((cell) => cell.walkable && !cell.victimId)
    .map((cell) => cellId(cell.row, cell.column));
  const constraints = enabledConstraints(puzzle);
  const solutions: Placement[] = [];
  const visit = (index: number, placement: Placement) => {
    if (solutions.length >= limit) return;
    if (index === puzzle.suspects.length) {
      if (
        constraints.every(
          (constraint) =>
            evaluateExpression(constraint.expression, { puzzle, placement }) === true,
        )
      ) {
        solutions.push({ ...placement });
      }
      return;
    }
    const suspect = puzzle.suspects[index];
    if (placement[suspect.id]) {
      if (
        constraints.some(
          (constraint) =>
            evaluateExpression(constraint.expression, { puzzle, placement }) === false,
        )
      )
        return;
      visit(index + 1, placement);
      return;
    }
    for (const target of cells) {
      if (!placementObeysRules(puzzle, placement, suspect.id, target)) continue;
      const next = { ...placement, [suspect.id]: target };
      if (
        constraints.some(
          (constraint) =>
            evaluateExpression(constraint.expression, { puzzle, placement: next }) === false,
        )
      )
        continue;
      visit(index + 1, next);
    }
  };
  visit(0, { ...partial });
  return solutions;
}

function explanation(
  constraint: PuzzleConstraint | undefined,
  suspectId: string,
  target: ReturnType<typeof cellId>,
  action: "exclude" | "place",
): ExplainNode {
  const constraintId = constraint?.id;
  return {
    kind: "reason",
    label:
      action === "place"
        ? `${suspectId} has one valid cell remaining.`
        : `${target} cannot participate in any valid placement for ${suspectId}.`,
    constraintId,
    children: [
      {
        kind: "constraint",
        label: constraintId ? `Derived from ${constraintId}.` : "Derived from all active constraints.",
        constraintId,
        children: [
          {
            kind: "evidence",
            label: "The remaining solution set is the evidence.",
            evidence: [{ kind: "candidate", label: `${suspectId} at ${target}`, suspectId, cellId: target }],
          },
          {
            kind: "effect",
            label: action === "place" ? "Fix candidate." : "Remove candidate.",
            affectedCandidates: [{ suspectId, cellId: target, action }],
          },
        ],
      },
    ],
  };
}

function deriveReplay(puzzle: PuzzleDefinition, solutions: Placement[]): DeductionStep[] {
  if (!solutions.length) return [];
  const allCells = puzzle.scene.cells
    .filter((cell) => cell.walkable && !cell.victimId)
    .map((cell) => cellId(cell.row, cell.column));
  const steps: DeductionStep[] = [];
  for (const suspect of puzzle.suspects) {
    const valid = new Set(solutions.map((solution) => solution[suspect.id]));
    for (const target of allCells) {
      if (valid.has(target)) continue;
      const constraint = enabledConstraints(puzzle).find(
        (candidate) =>
          evaluateExpression(candidate.expression, {
            puzzle,
            placement: { [suspect.id]: target },
          }) === false,
      );
      steps.push({
        index: steps.length,
        technique: techniqueFor(constraint),
        action: "exclude",
        suspectId: suspect.id,
        cellId: target,
        reason: explanation(constraint, suspect.id, target, "exclude"),
        candidatesBefore: allCells.length,
        candidatesAfter: valid.size,
      });
    }
    if (valid.size === 1) {
      const target = [...valid][0];
      steps.push({
        index: steps.length,
        technique: "singleCandidate",
        action: "place",
        suspectId: suspect.id,
        cellId: target,
        reason: explanation(undefined, suspect.id, target, "place"),
        candidatesBefore: allCells.length,
        candidatesAfter: 1,
      });
    }
  }
  return steps;
}

function profileFor(steps: DeductionStep[]): PuzzleProfile {
  const techniques: PuzzleProfile["techniques"] = {
    singleCandidate: 0,
    areaDeduction: 0,
    direction: 0,
    adjacency: 0,
    eitherOr: 0,
    attribute: 0,
    occupancy: 0,
    composite: 0,
  };
  steps.forEach((step) => techniques[step.technique]++);
  const weights: Record<DeductionTechnique, number> = {
    singleCandidate: 1,
    areaDeduction: 2,
    direction: 3,
    adjacency: 3,
    eitherOr: 5,
    attribute: 4,
    occupancy: 4,
    composite: 6,
  };
  const score = steps.reduce((total, step) => total + weights[step.technique], 0);
  const label = score < 40 ? "Easy" : score < 80 ? "Medium" : score < 140 ? "Hard" : "Expert";
  return {
    label,
    score,
    logicalSteps: steps.length,
    techniques,
    guesses: 0,
    backtracking: 0,
    maxBranching: 0,
  };
}

export function solvePuzzle(
  puzzle: PuzzleDefinition,
  partial: Placement = {},
  solutionLimit = 512,
): SolveResult {
  const solutions = enumerateSolutions(puzzle, solutionLimit, partial);
  const validPlacements = Object.fromEntries(
    puzzle.suspects.map((suspect) => [
      suspect.id,
      [...new Set(solutions.map((solution) => solution[suspect.id]))],
    ]),
  );
  const steps = deriveReplay(puzzle, solutions);
  return {
    solutions,
    uniqueSolution: solutions.length === 1 ? solutions[0] : null,
    validPlacements,
    steps,
    profile: profileFor(steps),
  };
}

export function nextHint(puzzle: PuzzleDefinition, partial: Placement = {}) {
  const result = solvePuzzle(puzzle, partial);
  const step = result.steps.find(
    (candidate) =>
      !partial[candidate.suspectId] ||
      partial[candidate.suspectId] !== candidate.cellId,
  );
  return step ? { hint: step, reason: step.reason, profile: result.profile } : null;
}
