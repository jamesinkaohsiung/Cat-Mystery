import type { CaseV3, Constraint } from "../../types/scene";
import type {
  ConstraintExpression,
  ConstraintLeaf,
  PuzzleConstraint,
  PuzzleDefinition,
} from "./types";

const predicate = (
  operator: ConstraintLeaf["operator"],
  args: ConstraintLeaf["args"],
): ConstraintLeaf => ({ kind: "predicate", operator, args });

export function adaptConstraint(constraint: Constraint): ConstraintExpression {
  switch (constraint.type) {
    case "notInArea":
      return {
        kind: "not",
        child: predicate("inArea", {
          suspectId: constraint.suspectId,
          areaId: constraint.areaId,
        }),
      };
    case "besideSuspect": {
      const leaf = predicate("besideSuspect", {
        subjectId: constraint.subjectId,
        otherId: constraint.otherId,
        diagonal: Boolean(constraint.diagonal),
      });
      return constraint.negated ? { kind: "not", child: leaf } : leaf;
    }
    case "sameArea": {
      const leaf = predicate("sameArea", {
        subjectId: constraint.subjectId,
        otherId: constraint.otherId,
      });
      return constraint.negated ? { kind: "not", child: leaf } : leaf;
    }
    case "eitherOr":
      return {
        kind: "or",
        exclusive: true,
        children: [adaptConstraint(constraint.left), adaptConstraint(constraint.right)],
      };
    case "attributeInArea": {
      const leaf = predicate("attributeInArea", {
        attribute: constraint.attribute,
        value: constraint.value,
        areaId: constraint.areaId,
        count: constraint.count ?? 1,
      });
      return constraint.negated ? { kind: "not", child: leaf } : leaf;
    }
    default: {
      const args = Object.fromEntries(
        Object.entries(constraint).filter(([key]) => !["id", "clue", "type"].includes(key)),
      ) as ConstraintLeaf["args"];
      return predicate(constraint.type, args);
    }
  }
}

export function adaptCaseV3(mysteryCase: CaseV3): PuzzleDefinition {
  const constraints: PuzzleConstraint[] = mysteryCase.constraints.map((constraint) => ({
    id: constraint.id,
    clue: constraint.clue,
    expression: adaptConstraint(constraint),
  }));
  return {
    schemaVersion: 4,
    id: mysteryCase.id,
    title: mysteryCase.title,
    scene: mysteryCase.scene,
    suspects: mysteryCase.suspects,
    victim: mysteryCase.victim,
    constraints,
    solution: mysteryCase.solution,
    culpritId: mysteryCase.culpritId,
    themeId: "cat-cafe",
    metadata: { sourceVersion: 3, difficulty: mysteryCase.difficulty },
  };
}
