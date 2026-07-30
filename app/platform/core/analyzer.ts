import type { CellId } from "../../types/scene";
import { cellId } from "../../types/scene";
import { evaluateExpression } from "./evaluator";
import { enumerateSolutions, solvePuzzle } from "./solver";
import type {
  ConstraintExpression,
  CoverageReport,
  PuzzleDefinition,
  PuzzleIssue,
} from "./types";

const walkExpression = (
  expression: ConstraintExpression,
  visit: (expression: ConstraintExpression) => void,
) => {
  visit(expression);
  if (expression.kind === "not") walkExpression(expression.child, visit);
  if (expression.kind === "and" || expression.kind === "or")
    expression.children.forEach((child) => walkExpression(child, visit));
};

const values = (expression: ConstraintExpression) => JSON.stringify(expression);

export function buildCoverageReport(puzzle: PuzzleDefinition): CoverageReport {
  const report: CoverageReport = {
    operators: {},
    logicalKinds: { and: 0, or: 0, not: 0, predicate: 0 },
    suspectCoverage: Object.fromEntries(puzzle.suspects.map((suspect) => [suspect.id, 0])),
    areaCoverage: Object.fromEntries(puzzle.scene.areas.map((area) => [area.id, 0])),
    uncoveredSuspectIds: [],
    uncoveredAreaIds: [],
  };
  for (const constraint of puzzle.constraints) {
    walkExpression(constraint.expression, (expression) => {
      report.logicalKinds[expression.kind]++;
      if (expression.kind === "predicate")
        report.operators[expression.operator] = (report.operators[expression.operator] ?? 0) + 1;
    });
    const serialized = values(constraint.expression);
    puzzle.suspects.forEach((suspect) => {
      if (serialized.includes(`"${suspect.id}"`)) report.suspectCoverage[suspect.id]++;
    });
    puzzle.scene.areas.forEach((area) => {
      if (serialized.includes(`"${area.id}"`)) report.areaCoverage[area.id]++;
    });
  }
  report.uncoveredSuspectIds = Object.entries(report.suspectCoverage)
    .filter(([, count]) => count === 0)
    .map(([id]) => id);
  report.uncoveredAreaIds = Object.entries(report.areaCoverage)
    .filter(([, count]) => count === 0)
    .map(([id]) => id);
  return report;
}

export function findRedundantConstraints(puzzle: PuzzleDefinition) {
  return puzzle.constraints
    .filter((_, index) => {
      const reduced = {
        ...puzzle,
        constraints: puzzle.constraints.filter((__, candidateIndex) => candidateIndex !== index),
      };
      return enumerateSolutions(reduced, 2).length === 1;
    })
    .map((constraint) => constraint.id);
}

export function detectContradictions(puzzle: PuzzleDefinition): PuzzleIssue[] {
  const issues: PuzzleIssue[] = [];
  puzzle.constraints.forEach((constraint) => {
    if (
      puzzle.solution &&
      evaluateExpression(constraint.expression, {
        puzzle,
        placement: puzzle.solution,
      }) !== true
    ) {
      issues.push({
        severity: "error",
        code: "solution-constraint-conflict",
        message: `${constraint.id} rejects the authored solution.`,
        constraintIds: [constraint.id],
      });
    }
  });
  if (enumerateSolutions(puzzle, 1).length === 0)
    issues.push({
      severity: "error",
      code: "unsatisfiable",
      message: "The active constraints have no valid placement.",
      constraintIds: puzzle.constraints.map((constraint) => constraint.id),
    });
  return issues;
}

export function analyzePuzzle(puzzle: PuzzleDefinition) {
  const result = solvePuzzle(puzzle);
  const coverage = buildCoverageReport(puzzle);
  const contradictions = detectContradictions(puzzle);
  const redundantConstraintIds = findRedundantConstraints(puzzle);
  const issues: PuzzleIssue[] = [...contradictions];
  if (result.solutions.length !== 1)
    issues.push({
      severity: "error",
      code: "non-unique",
      message: `Expected one solution, found ${result.solutions.length}.`,
    });
  if (coverage.uncoveredSuspectIds.length)
    issues.push({
      severity: "warning",
      code: "suspect-coverage",
      message: `No explicit clue coverage for ${coverage.uncoveredSuspectIds.join(", ")}.`,
    });
  if (coverage.uncoveredAreaIds.length)
    issues.push({
      severity: "info",
      code: "area-coverage",
      message: `No explicit clue coverage for ${coverage.uncoveredAreaIds.join(", ")}.`,
    });
  if (redundantConstraintIds.length)
    issues.push({
      severity: "warning",
      code: "redundant",
      message: `Potentially redundant: ${redundantConstraintIds.join(", ")}.`,
      constraintIds: redundantConstraintIds,
    });
  return { ...result, coverage, redundantConstraintIds, contradictions, issues };
}

export function deriveCulprit(puzzle: PuzzleDefinition, solution: Record<string, CellId>) {
  const victim = puzzle.scene.cells.find(
    (cell) => cellId(cell.row, cell.column) === puzzle.victim.cellId,
  );
  if (!victim?.areaId) return null;
  const occupants = Object.entries(solution).filter(([, target]) => {
    const cell = puzzle.scene.cells.find(
      (candidate) => cellId(candidate.row, candidate.column) === target,
    );
    return cell?.areaId === victim.areaId;
  });
  return occupants.length === 1 ? occupants[0][0] : null;
}
