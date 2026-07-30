export type PuzzleTheme = {
  id: string;
  name: string;
  assetAliases: Record<string, string>;
  palette: {
    canvas: string;
    surface: string;
    accent: string;
    line: string;
    text: string;
  };
};

export const themes: PuzzleTheme[] = [
  {
    id: "cat-cafe",
    name: "Cat Café",
    assetAliases: {},
    palette: {
      canvas: "#f7efe3",
      surface: "#fffaf3",
      accent: "#d77c59",
      line: "#d7c3ad",
      text: "#4c392f",
    },
  },
  {
    id: "haunted-mansion",
    name: "Haunted Mansion",
    assetAliases: {
      chair_wood_01: "chair_wood_01",
      table_round_02: "table_round_02",
      window_large_01: "window_large_01",
    },
    palette: {
      canvas: "#e9e3ec",
      surface: "#f9f6fa",
      accent: "#79638d",
      line: "#b8a8c1",
      text: "#3c3045",
    },
  },
  {
    id: "winter-village",
    name: "Winter Village",
    assetAliases: {},
    palette: {
      canvas: "#eaf4f6",
      surface: "#fbfeff",
      accent: "#4f93aa",
      line: "#b4d4dc",
      text: "#294b55",
    },
  },
];

export const getTheme = (themeId: string) =>
  themes.find((theme) => theme.id === themeId) ?? themes[0];
