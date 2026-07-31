import type { Constraint } from "../types/scene";

export type ConstraintReferences = {
  suspectIds: Set<string>;
  areaIds: Set<string>;
  objectTypes: Set<string>;
};

export function constraintReferences(
  constraint: Constraint,
  result: ConstraintReferences = {
    suspectIds: new Set<string>(),
    areaIds: new Set<string>(),
    objectTypes: new Set<string>(),
  },
): ConstraintReferences {
  if ("suspectId" in constraint) result.suspectIds.add(constraint.suspectId);
  if ("subjectId" in constraint) result.suspectIds.add(constraint.subjectId);
  if ("otherId" in constraint) result.suspectIds.add(constraint.otherId);
  if ("areaId" in constraint) result.areaIds.add(constraint.areaId);
  if (constraint.type === "besideObject") result.objectTypes.add(constraint.objectType);
  if (constraint.type === "eitherOr") {
    constraintReferences(constraint.left, result);
    constraintReferences(constraint.right, result);
  }
  return result;
}
