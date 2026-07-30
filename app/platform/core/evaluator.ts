import type { CellId, SceneCell } from "../../types/scene";
import { cellId } from "../../types/scene";
import type {
  ConstraintExpression,
  ConstraintLeaf,
  Placement,
  PuzzleDefinition,
  TruthValue,
} from "./types";

export type EvaluationContext = { puzzle: PuzzleDefinition; placement: Placement };
type PredicateHandler = (leaf: ConstraintLeaf, context: EvaluationContext) => TruthValue;

const cellAt = (puzzle: PuzzleDefinition, placement: Placement, suspectId: string) => {
  const target = placement[suspectId];
  return target
    ? puzzle.scene.cells.find((cell) => cellId(cell.row, cell.column) === target)
    : undefined;
};

const victimCell = (puzzle: PuzzleDefinition) =>
  puzzle.scene.cells.find(
    (cell) => cellId(cell.row, cell.column) === puzzle.victim.cellId,
  );

const orthogonal = (a: SceneCell, b: SceneCell) =>
  Math.abs(a.row - b.row) + Math.abs(a.column - b.column) === 1;
const diagonal = (a: SceneCell, b: SceneCell) =>
  Math.abs(a.row - b.row) === 1 && Math.abs(a.column - b.column) === 1;
const distance = (a: SceneCell, b: SceneCell) =>
  Math.abs(a.row - b.row) + Math.abs(a.column - b.column);
const stringArg = (leaf: ConstraintLeaf, name: string) => String(leaf.args[name] ?? "");
const numberArg = (leaf: ConstraintLeaf, name: string) => Number(leaf.args[name]);

const predicateHandlers: Record<ConstraintLeaf["operator"], PredicateHandler> = {
  inArea: (leaf, { puzzle, placement }) => {
    const subject = cellAt(puzzle, placement, stringArg(leaf, "suspectId"));
    return subject ? subject.areaId === stringArg(leaf, "areaId") : undefined;
  },
  inRow: (leaf, { puzzle, placement }) => {
    const subject = cellAt(puzzle, placement, stringArg(leaf, "suspectId"));
    return subject ? subject.row === numberArg(leaf, "row") : undefined;
  },
  inColumn: (leaf, { puzzle, placement }) => {
    const subject = cellAt(puzzle, placement, stringArg(leaf, "suspectId"));
    return subject ? subject.column === numberArg(leaf, "column") : undefined;
  },
  onTag: (leaf, { puzzle, placement }) => {
    const subject = cellAt(puzzle, placement, stringArg(leaf, "suspectId"));
    return subject ? subject.tags.includes(stringArg(leaf, "tag")) : undefined;
  },
  besideObject: (leaf, { puzzle, placement }) => {
    const subject = cellAt(puzzle, placement, stringArg(leaf, "suspectId"));
    if (!subject) return undefined;
    return puzzle.scene.objects.some((object) => {
      if (object.type !== stringArg(leaf, "objectType")) return false;
      const target = puzzle.scene.cells.find(
        (cell) => cellId(cell.row, cell.column) === object.cellId,
      );
      return Boolean(
        target && (leaf.args.diagonal ? diagonal(subject, target) : orthogonal(subject, target)),
      );
    });
  },
  besideSuspect: (leaf, { puzzle, placement }) => {
    const subject = cellAt(puzzle, placement, stringArg(leaf, "subjectId"));
    const other = cellAt(puzzle, placement, stringArg(leaf, "otherId"));
    return subject && other
      ? leaf.args.diagonal
        ? diagonal(subject, other)
        : orthogonal(subject, other)
      : undefined;
  },
  sameArea: (leaf, { puzzle, placement }) => {
    const subject = cellAt(puzzle, placement, stringArg(leaf, "subjectId"));
    const other = cellAt(puzzle, placement, stringArg(leaf, "otherId"));
    return subject && other ? subject.areaId === other.areaId : undefined;
  },
  relativeDirection: (leaf, { puzzle, placement }) => {
    const subject = cellAt(puzzle, placement, stringArg(leaf, "subjectId"));
    const other = cellAt(puzzle, placement, stringArg(leaf, "otherId"));
    if (!subject || !other) return undefined;
    const direction = stringArg(leaf, "direction");
    const exact = leaf.args.distance === undefined ? undefined : numberArg(leaf, "distance");
    const delta =
      direction === "north"
        ? other.row - subject.row
        : direction === "south"
          ? subject.row - other.row
          : direction === "east"
            ? subject.column - other.column
            : other.column - subject.column;
    const aligned =
      direction === "north" || direction === "south"
        ? subject.column === other.column
        : subject.row === other.row;
    return exact === undefined ? delta > 0 : aligned && delta === exact;
  },
  distance: (leaf, { puzzle, placement }) => {
    const subject = cellAt(puzzle, placement, stringArg(leaf, "subjectId"));
    const other = cellAt(puzzle, placement, stringArg(leaf, "otherId"));
    return subject && other ? distance(subject, other) === numberArg(leaf, "distance") : undefined;
  },
  areaOccupancy: (leaf, { puzzle, placement }) => {
    if (Object.keys(placement).length < puzzle.suspects.length) return undefined;
    const areaId = stringArg(leaf, "areaId");
    return (
      Object.keys(placement).filter(
        (id) => cellAt(puzzle, placement, id)?.areaId === areaId,
      ).length === numberArg(leaf, "count")
    );
  },
  closerToVictim: (leaf, { puzzle, placement }) => {
    const subject = cellAt(puzzle, placement, stringArg(leaf, "subjectId"));
    const other = cellAt(puzzle, placement, stringArg(leaf, "otherId"));
    const victim = victimCell(puzzle);
    return subject && other && victim
      ? distance(subject, victim) < distance(other, victim)
      : undefined;
  },
  aloneInArea: (leaf, { puzzle, placement }) => {
    const suspectId = stringArg(leaf, "suspectId");
    const subject = cellAt(puzzle, placement, suspectId);
    if (!subject || Object.keys(placement).length < puzzle.suspects.length) return undefined;
    return !Object.keys(placement).some(
      (id) => id !== suspectId && cellAt(puzzle, placement, id)?.areaId === subject.areaId,
    );
  },
  attributeInArea: (leaf, { puzzle, placement }) => {
    if (Object.keys(placement).length < puzzle.suspects.length) return undefined;
    const attribute = stringArg(leaf, "attribute") as keyof (typeof puzzle.suspects)[number]["attributes"];
    const value = stringArg(leaf, "value");
    const areaId = stringArg(leaf, "areaId");
    const count = puzzle.suspects.filter((suspect) => {
      const attributeValue = suspect.attributes[attribute];
      const matches = Array.isArray(attributeValue)
        ? attributeValue.includes(value)
        : attributeValue === value;
      return matches && cellAt(puzzle, placement, suspect.id)?.areaId === areaId;
    }).length;
    return count === Number(leaf.args.count ?? 1);
  },
};

export function evaluateExpression(
  expression: ConstraintExpression,
  context: EvaluationContext,
): TruthValue {
  if (expression.kind === "predicate") return predicateHandlers[expression.operator](expression, context);
  if (expression.kind === "not") {
    const result = evaluateExpression(expression.child, context);
    return result === undefined ? undefined : !result;
  }
  const results = expression.children.map((child) => evaluateExpression(child, context));
  if (expression.kind === "and") {
    if (results.includes(false)) return false;
    return results.includes(undefined) ? undefined : true;
  }
  if (expression.exclusive) {
    if (results.includes(undefined)) return undefined;
    return results.filter(Boolean).length === 1;
  }
  if (results.includes(true)) return true;
  return results.includes(undefined) ? undefined : false;
}

export function placementObeysRules(
  puzzle: PuzzleDefinition,
  placement: Placement,
  suspectId: string,
  target: CellId,
) {
  const cell = puzzle.scene.cells.find((item) => cellId(item.row, item.column) === target);
  if (!cell?.walkable || cell.victimId) return false;
  return !Object.entries(placement).some(([id, placed]) => {
    if (id === suspectId) return false;
    const other = puzzle.scene.cells.find(
      (item) => cellId(item.row, item.column) === placed,
    );
    return placed === target || other?.row === cell.row || other?.column === cell.column;
  });
}
