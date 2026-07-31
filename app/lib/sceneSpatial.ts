import type { CellId, SceneCell, SceneModel } from "../types/scene";
import { cellId } from "../types/scene";

export const manhattanDistance = (a: SceneCell, b: SceneCell): number =>
  Math.abs(a.row - b.row) + Math.abs(a.column - b.column);

export const orthogonallyAdjacent = (a: SceneCell, b: SceneCell): boolean =>
  manhattanDistance(a, b) === 1;

export const diagonallyAdjacent = (a: SceneCell, b: SceneCell): boolean =>
  Math.abs(a.row - b.row) === 1 && Math.abs(a.column - b.column) === 1;

export const sceneCellById = (scene: SceneModel, target: CellId): SceneCell | undefined =>
  scene.cells.find((cell) => cellId(cell.row, cell.column) === target);

export const objectOccupiedCellIds = (scene: SceneModel): Set<CellId> =>
  new Set(scene.objects.map((object) => object.cellId));

export const objectsAtCell = (scene: SceneModel, target: CellId) =>
  scene.objects.filter((object) => object.cellId === target);
