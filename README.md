# Cat Mystery · Puzzle Platform v5.3.0

Cat Mystery is an original scene-based deduction game and puzzle-authoring
platform. Players place every cat in a walkable scene cell, use fair constraints
to eliminate impossible placements, and identify the only suspect who could
share the victim's area.

Version 4 treats the puzzle system—not the React interface or artwork—as the
project's primary asset. Every authored puzzle can be validated for
satisfiability, uniqueness, clue coverage, redundancy, contradictions, logical
difficulty, and zero-guess replay.

Version 5 keeps that pure puzzle core intact and rebuilds the player-facing
experience around readable illustrated places, distinctive cats, narrative
evidence, and relationship-driven deductions. The first three cases now take
place in a Cat Café, a Family House, and a Library rather than an abstract grid.

## Play and author

- Game: `/`
- Puzzle Authoring Platform: `/editor`

The editor is an independent surface. It does not replace or couple itself to
the player-facing game UI.

## V4 architecture

The dependency direction is deliberately one-way:

```text
React Editor / Game UI / Journal / Storage / Themes
                         ↓
                   Puzzle Core
      types → recursive evaluator → solver → analyzer
```

`app/platform/core` imports no React, browser storage, animation, sound, or UI
modules.

- `app/platform/core/types.ts` — Puzzle v4 schema, composable constraint AST,
  Explain Tree, replay step, profile, issue, and coverage contracts
- `app/platform/core/evaluator.ts` — recursive `And`, `Or`, `Not`, and
  registry-backed predicate evaluation
- `app/platform/core/solver.ts` — valid placements, unique solution,
  explainable hint, replay steps, and logical profile
- `app/platform/core/analyzer.ts` — coverage, contradiction, non-unique, and
  redundant-clue analysis
- `app/platform/core/adapter.ts` — backward-compatible V3 → V4 adapter
- `app/platform/editor` — client-side authoring UI and editable skeleton
  generator
- `app/platform/assets` — stable semantic asset registry
- `app/platform/themes` — puzzle-independent visual theme mappings
- `app/platform/journal` — player-authored notes kept outside Solver input
- `app/platform/analytics` — local-only, non-personal reasoning metrics

## Composable constraints

Puzzle JSON stores recursive expressions rather than UI-specific conditions:

```json
{
  "kind": "and",
  "children": [
    {
      "kind": "predicate",
      "operator": "relativeDirection",
      "args": { "subjectId": "mimi", "otherId": "milo", "direction": "north" }
    },
    {
      "kind": "not",
      "child": {
        "kind": "predicate",
        "operator": "sameArea",
        "args": { "subjectId": "mimi", "otherId": "tiger" }
      }
    }
  ]
}
```

The Editor exposes structured controls for current predicate types plus
`Not(…)`, `And(…)`, and exclusive `Either Or(…)` composition. Authors do not
need to hand-edit JSON.

## Explain, replay, and difficulty

Hints return an Explain Tree containing:

- Reason
- Constraint reference
- Evidence
- Affected candidates

The Solver Visualizer reuses these deduction steps for previous, next, automatic,
slow, normal, and fast replay. Difficulty is a profile of weighted logical
techniques and step counts, with explicit guess and backtracking counts, rather
than an author-entered label.

## Authoring workflow

1. Open `/editor` and create an editable scene skeleton or import Puzzle v4 JSON.
2. Paint room, wall, door, walkable, blocked, victim, and spawn semantics.
3. Add structured constraints and compose them when needed.
4. Review uniqueness, contradictions, coverage, redundancy, and difficulty.
5. Inspect the complete solver replay and Explain Tree.
6. Export JSON only after the quality report is acceptable.

The skeleton generator intentionally does not claim to produce a finished,
high-quality case. Future AI generation can produce the same `PuzzleDefinition`
input, but no AI generator is implemented in V4.

## Detective Journal

Journal data supports suspect notes, room notes, relationships, evidence-oriented
notes, and personal memo fields. It is stored under a separate LocalStorage key
and never enters the Solver or changes a puzzle result.

## Asset and theme systems

Puzzle data references semantic asset IDs such as `chair_wood_01`. Themes map
those IDs to theme-specific visuals. The same logical puzzle can therefore use
Cat Café, Haunted Mansion, or Winter Village presentation without rewriting its
constraints or solution.

## Local development

Node.js 22.13 or newer is required.

```powershell
npm install
npm run dev
```

## Validation

```powershell
npm test
npm run lint
npm run typecheck
npm run test:e2e
npx next build
npm run build
```

Install the Playwright browser once when needed:

```powershell
npx playwright install chromium
```

## Vercel

1. Push the repository to a Git provider.
2. Import it into Vercel.
3. Keep the detected framework as Next.js.
4. Vercel reads `vercel.json` and runs the configured production build.

No database or environment variable is required. Game, Editor, Journal, and
analytics persistence are device-local.

## Persistence

- Game save: `pawprint-parlor-save-v3`
- Puzzle Editor draft: `cat-mystery-puzzle-editor-v4`
- Detective Journal: `cat-mystery-journal-v1:<puzzle-id>`

All reads use guarded parsing and safe fallback values. Export Puzzle JSON before
clearing browser data if an authoring draft must be retained.

## Quality standard

A publishable case should be reasonable, verifiable, explainable,
single-solution, single-culprit, free of hidden rules, and solvable without
guessing. Visual polish must never weaken those properties.
