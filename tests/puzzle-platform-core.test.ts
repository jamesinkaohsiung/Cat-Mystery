import { describe, expect, it } from "vitest";
import { readFile } from "node:fs/promises";
import { casesV3 } from "../app/data/casesV3";
import { adaptCaseV3 } from "../app/platform/core/adapter";
import { analyzePuzzle, buildCoverageReport, detectContradictions } from "../app/platform/core/analyzer";
import { evaluateExpression } from "../app/platform/core/evaluator";
import { enumerateSolutions, nextHint, solvePuzzle } from "../app/platform/core/solver";
import type { ConstraintExpression } from "../app/platform/core/types";
import { createPuzzleSkeleton, parsePuzzleJson } from "../app/platform/editor/generator";
import { createJournal, safeParseJournal } from "../app/platform/journal/journal";
import { getTheme } from "../app/platform/themes/themes";

describe("Puzzle Platform pure core", () => {
  it("has no reverse dependency on React, storage, animation, or audio", async () => {
    const modules = ["types", "evaluator", "adapter", "solver", "analyzer"];
    const sources = await Promise.all(
      modules.map((name) =>
        readFile(new URL(`../app/platform/core/${name}.ts`, import.meta.url), "utf8"),
      ),
    );
    const core = sources.join("\n");
    expect(core).not.toMatch(/from ["']react|localStorage|framer-motion|sound|audio/i);
  });

  it("adapts every V3 case without changing its unique solution", () => {
    for (const source of casesV3) {
      const puzzle = adaptCaseV3(source);
      const solutions = enumerateSolutions(puzzle, 2);
      expect(solutions).toHaveLength(1);
      expect(solutions[0]).toEqual(source.solution);
    }
  });

  it("recursively evaluates Not, And, and exclusive Or", () => {
    const puzzle = adaptCaseV3(casesV3[0]);
    const inArea: ConstraintExpression = {
      kind: "predicate",
      operator: "inArea",
      args: { suspectId: puzzle.suspects[0].id, areaId: puzzle.scene.areas[0].id },
    };
    const notInArea: ConstraintExpression = { kind: "not", child: inArea };
    const expression: ConstraintExpression = {
      kind: "and",
      children: [
        { kind: "or", exclusive: true, children: [inArea, notInArea] },
        { kind: "not", child: { kind: "and", children: [inArea, notInArea] } },
      ],
    };
    expect(
      evaluateExpression(expression, { puzzle, placement: puzzle.solution ?? {} }),
    ).toBe(true);
  });

  it("returns explainable hints and a zero-guess profile", () => {
    const puzzle = adaptCaseV3(casesV3[0]);
    const result = solvePuzzle(puzzle);
    const hint = nextHint(puzzle);
    expect(result.uniqueSolution).toEqual(casesV3[0].solution);
    expect(result.profile.guesses).toBe(0);
    expect(result.profile.backtracking).toBe(0);
    expect(result.steps.length).toBeGreaterThan(0);
    expect(hint?.reason.children?.[0].children?.[0].evidence?.length).toBeGreaterThan(0);
    expect(hint?.reason.children?.[0].children?.[1].affectedCandidates?.length).toBe(1);
  });

  it("reports coverage, redundant clues, and contradictions", () => {
    const puzzle = adaptCaseV3(casesV3[0]);
    const coverage = buildCoverageReport(puzzle);
    const report = analyzePuzzle(puzzle);
    expect(Object.values(coverage.operators).reduce((sum, count) => sum + (count ?? 0), 0)).toBeGreaterThan(0);
    expect(report.solutions).toHaveLength(1);
    const conflict = {
      ...puzzle,
      constraints: [
        ...puzzle.constraints,
        {
          id: "impossible",
          clue: { en: "Conflict", "zh-TW": "Conflict", ja: "Conflict" },
          expression: {
            kind: "not" as const,
            child: puzzle.constraints[0].expression,
          },
        },
      ],
    };
    expect(detectContradictions(conflict).map((issue) => issue.code)).toContain("unsatisfiable");
  });
});

describe("authoring boundaries", () => {
  it("generates editable skeletons but does not claim a solved puzzle", () => {
    const puzzle = createPuzzleSkeleton("editor-test");
    expect(puzzle.metadata?.generatedSkeleton).toBe(true);
    expect(puzzle.constraints).toEqual([]);
    expect(enumerateSolutions(puzzle, 2)).toHaveLength(2);
  });

  it("validates imported JSON and rejects invalid data", () => {
    const puzzle = createPuzzleSkeleton("json-test");
    expect(parsePuzzleJson(JSON.stringify(puzzle))).toEqual(puzzle);
    expect(() => parsePuzzleJson('{"id":"bad"}')).toThrow(/not a valid/i);
  });

  it("recovers corrupted journal data and keeps it separate", () => {
    const fallback = safeParseJournal("{broken", "puzzle-1");
    expect(fallback).toEqual(createJournal("puzzle-1"));
    const otherPuzzle = safeParseJournal(
      JSON.stringify(createJournal("puzzle-2")),
      "puzzle-1",
    );
    expect(otherPuzzle.puzzleId).toBe("puzzle-1");
  });

  it("falls back to the default theme", () => {
    expect(getTheme("missing").id).toBe("cat-cafe");
  });
});
