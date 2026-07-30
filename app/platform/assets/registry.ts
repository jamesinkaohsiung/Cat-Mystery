export type AssetKind = "tile" | "furniture" | "object" | "character" | "background";
export type AssetEntry = {
  id: string;
  kind: AssetKind;
  label: string;
  src: string;
  fallback: string;
  tags: string[];
};

export type AssetRegistry = Record<string, AssetEntry>;

export const assetRegistry: AssetRegistry = {
  chair_wood_01: {
    id: "chair_wood_01",
    kind: "furniture",
    label: "Wooden chair",
    src: "/assets/themes/cat-cafe/chair-wood-01.png",
    fallback: "🪑",
    tags: ["chair", "wood", "indoor"],
  },
  table_round_02: {
    id: "table_round_02",
    kind: "furniture",
    label: "Round table",
    src: "/assets/themes/cat-cafe/table-round-02.png",
    fallback: "◉",
    tags: ["table", "round", "indoor"],
  },
  window_large_01: {
    id: "window_large_01",
    kind: "object",
    label: "Large window",
    src: "/assets/themes/cat-cafe/window-large-01.png",
    fallback: "🪟",
    tags: ["window", "wall"],
  },
};

export const resolveAsset = (registry: AssetRegistry, assetId: string) =>
  registry[assetId] ?? {
    id: assetId,
    kind: "object" as const,
    label: "Missing asset",
    src: "",
    fallback: "◇",
    tags: ["missing"],
  };
