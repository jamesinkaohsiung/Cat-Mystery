import { cellId } from "../../types/scene";
import type { PuzzleDefinition } from "../core/types";

const localized = (value: string) => ({ en: value, "zh-TW": value, ja: value });

export function createPuzzleSkeleton(id = `puzzle-${Date.now()}`): PuzzleDefinition {
  const rows = 4;
  const columns = 4;
  return {
    schemaVersion: 4,
    id,
    title: localized("Untitled mystery"),
    themeId: "cat-cafe",
    scene: {
      rows,
      columns,
      backgroundAsset: "cat-cafe-floor",
      areas: [
        { id: "area-a", name: localized("Room A"), closed: true, color: "#f5d6b8" },
        { id: "area-b", name: localized("Room B"), closed: true, color: "#d9e7cb" },
      ],
      objects: [],
      cells: Array.from({ length: rows * columns }, (_, index) => {
        const row = Math.floor(index / columns) + 1;
        const column = (index % columns) + 1;
        return {
          row,
          column,
          tileType: "floor",
          areaId: column <= 2 ? "area-a" : "area-b",
          walkable: true,
          objectIds: [],
          tags: [],
        };
      }),
    },
    suspects: [
      { id: "mimi", name: localized("Mimi"), emoji: "🐱", color: "#df8f73", attributes: {} },
      { id: "milo", name: localized("Milo"), emoji: "😺", color: "#95b8a4", attributes: {} },
    ],
    victim: { id: "victim", name: localized("Missing snack"), emoji: "🍪", cellId: cellId(2, 2) },
    constraints: [],
    metadata: { generatedSkeleton: true },
  };
}

export function parsePuzzleJson(source: string): PuzzleDefinition {
  const value = JSON.parse(source) as Partial<PuzzleDefinition>;
  if (
    value.schemaVersion !== 4 ||
    !value.id ||
    !value.scene ||
    !Array.isArray(value.suspects) ||
    !Array.isArray(value.constraints)
  )
    throw new Error("This is not a valid Puzzle Platform v4 document.");
  return value as PuzzleDefinition;
}
