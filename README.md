# Pawprint Parlor — Cat Mystery v3.1.0-rc.1

Version 3 replaces the former numeric Sudoku case flow with a scene-configuration
logic game. Select a suspect, place the cat on a walkable scene cell, use the
multilingual constraints and candidate marks, then check all placements. The
culprit is derived from the only suspect sharing the victim's closed area.

V3 core modules:

- `app/types/scene.ts` — scene, case, constraint and snapshot schemas
- `app/engine/sceneConstraints.ts` — pure constraint and placement evaluation
- `app/engine/sceneSolver.ts` — unique-solution solver and culprit derivation
- `app/engine/sceneValidator.ts` — offline case validation report
- `app/engine/hintEngine.ts` — four-level scene hints
- `app/data/casesV3.ts` — three localized, deterministic cases

V2 saves are read from `pawprint-parlor-save-v2`. Settings, collection unlocks,
completed cases and best records are retained; the incompatible active Sudoku
game is safely cleared and saved as V3.

V3.1 adds pointer-event dragging, bounded zoom/pan, Manual and Assisted
reasoning, solver-proven hints, richer constraints, and Playwright validation.
Run `npm run test:e2e` after installing Chromium with
`npx playwright install chromium`.

Pawprint Parlor is an original cozy cat mystery game. Players solve a uniquely generated Sudoku board, unlock witness notes, and identify the correct cat, location, and item through elimination.

Project version: **v2.0.0**

All characters, stories, interface artwork, illustrations, and game text are original to this project. No artwork, text, code, or protected material from another commercial game is included.

## Gameplay

1. Choose an unlocked case or begin a new investigation.
2. Complete the 9×9 Sudoku board.
3. Read the unlocked witness notes.
4. Mark cats, places, and objects as possible or excluded.
5. Submit a WHO, WHERE, and WHAT deduction.
6. Earn up to three stars and unlock the next case.

## Main features

- Ten original story cases with reproducible Sudoku and clue seeds
- Easy, Medium, Hard, and Expert Sudoku
- Unique-solution Sudoku generation
- Notes, candidates, undo, redo, hint, keyboard, and touch input
- Data-driven cats, locations, items, clues, and cases
- Sequential case unlocking and best-result tracking
- One, two, and three-star case ratings
- Cat collection with profiles and unlock conditions
- Versioned device-local save data with V1 migration
- Sound, music, animation, and language preferences
- Responsive layouts for desktop, tablet, and mobile
- Friendly error recovery and asset fallbacks

## Technology

- React 19
- TypeScript
- Next.js with Vinext and Vite
- Tailwind CSS
- Framer Motion
- Lucide icons
- Vitest and Testing Library
- JSON content data
- LocalStorage persistence
- Vercel-compatible production output

Node.js 22.13 or newer is required.

## Local development

```powershell
npm install
npm run dev
```

Open the local URL printed by the development server.

## Validation

```powershell
npm test
npm run lint
npm run typecheck
npx next build
npm run build
```

`npx next build` verifies the Vercel output. `npm run build` verifies the Vinext/Vite output retained by the project.

## Vercel deployment

1. Push the repository to a Git provider.
2. Import the repository in Vercel.
3. Keep the detected framework as Next.js.
4. Vercel reads `vercel.json` and runs `next build`.
5. No environment variables or database services are required.

All game progress is stored in the player's browser. Deploying a new release does not provide cross-device synchronization.

## Data locations

- Cats: `app/data/cats.json`
- Cases: `app/data/cases.json`
- Locations: `app/data/locations.json`
- Items: `app/data/items.json`
- Clue templates: `app/data/clues.json`
- Difficulty thresholds: `app/data/difficulty.json`

The TypeScript contracts are defined in `app/types/game.ts`.

## Adding a cat

1. Add a unique entry to `app/data/cats.json`.
2. Provide every `CatProfile` field, including a stable `id`, profile data, theme color, icon, and unlock requirement.
3. Use a public-relative portrait path or leave `portrait` empty to use the built-in icon fallback.
4. Add the cat ID to applicable case `cats` arrays.
5. Run the complete validation commands.

Do not rename an existing cat ID after release because saved collection data references it.

## Adding a case

1. Add an entry to `app/data/cases.json` that satisfies `MysteryCase`.
2. Use the next stable case ID and number.
3. Reference valid cat, location, and item IDs.
4. Set explicit `sudokuSeed` and `clueSeed` values.
5. Set the previous case as the unlock requirement when the case is sequential.
6. Add original introduction, success, and failure text.
7. Run the complete test suite to verify uniqueness, clues, and unlock behavior.

Existing case answers and seeds should remain stable after release so saved and replayed cases stay reproducible.

## Save format

The current LocalStorage key is `pawprint-parlor-save-v2`, with `saveVersion: 2`.

The save contains:

- Active case and active Sudoku snapshot
- Completed-case records
- Best times and star ratings
- Unlocked cats
- Settings
- Achievements
- Last-played timestamp

The storage service is implemented in `app/services/storageService.ts`. It migrates valid `pawprint-parlor-save-v1` data and falls back to safe defaults when stored JSON is missing, corrupt, unavailable, or unwritable.

## Original assets

The main illustration is stored at `public/cat-detectives.png`. Runtime code references assets using public-relative paths only.
