# Changelog

## 5.3.0

- Polished The Vanished Tuna as a public-showcase first case without changing Puzzle Core
- Rewrote the Golden Case introduction, evidence, room terminology, and conclusion for concise human reading
- Standardized every orthogonal object relationship on the same “beside” vocabulary
- Added a compact scene-area legend and persistent furniture labels so logical landmarks are visible before clue interaction
- Tuned placement and hint feedback to calm 170–200 ms motion
- Disabled redundant runtime image optimization for pre-sized local WebP artwork, fixing Vinext preview failures
- Improved animal-first wording throughout the Golden Case player flow

## 5.2.0

- Promoted Case 001, The Vanished Tuna, as the V5.2 Golden Case
- Added an original five-animal Q-style cast: cat, dog, rabbit, panda, and fox
- Made furniture occupancy, walkable cells, room areas, clue highlighting, and solver evaluation share the same Scene Model
- Replaced Golden Case hidden scene tags with structured `besideObject` and room constraints whose multilingual copy matches their exact meaning
- Centralized Manhattan distance, orthogonal adjacency, diagonal adjacency, scene-cell lookup, and object occupancy helpers
- Added interactive evidence highlighting without revealing valid answer positions
- Added a modeled fallback board for missing scene artwork
- Added explicit individual-removal feedback while preserving candidate notes and Undo/Redo history
- Expanded regression coverage for fixed board geometry, object alignment, spatial semantics, clue references, removal history, and artwork fallback

## 5.1.0

- Replaced all three case backgrounds with original flat 90-degree top-down scene art
- Locked every board row, column, and token to fixed geometry so placement cannot resize cells
- Added direct per-cat removal from both the suspect tray and the placed scene token
- Rebalanced direction clues to 30% or less in every authored case
- Added story-like furniture, room, object, count, distance, relationship, and either/or evidence
- Reworked progressive hints around visible scene evidence and the explicit route rule
- Added regression coverage for direction ratios, unique solutions, fixed placement behavior, and individual removal

## 5.0.0

- Reworked the player experience around three original illustrated scenes: Cat Café, Family House, and Library
- Added nine distinctive original Q-style cat portraits and integrated them into gameplay
- Replaced coordinate giveaway clues with solver-verified relationship, area, distance, count, and either/or evidence
- Rebalanced Easy, Medium, and Hard around logical depth while preserving unique, zero-guess solutions
- Added scene artwork to the home, case archive, case intro, board, and narrative ending
- Made the victim and legal, illegal, hover, possible, and excluded placement states visually distinct
- Restored normal page scrolling; scene zoom now requires Ctrl + wheel or the dedicated controls
- Added narrative case conclusions with a decisive-evidence recap
- Reduced the board grid to interaction-only feedback so scene art remains visually dominant
- Added gentle synthesized cues for selection, placement, removal, hints, mistakes, and case completion
- Corrected authored multilingual evidence copy so room counts and either/or statements match their constraints
- Preserved the independent V4 Solver, Editor, Validator, Replay, and Difficulty Analyzer

## 4.0.0

- Added an independent Puzzle Authoring Platform at `/editor`
- Added a pure V4 Puzzle Core with a recursive, composable Constraint AST
- Added V3 compatibility adapters without changing existing case solutions
- Added Explain Trees with evidence and affected-candidate output for hints
- Added solver-derived replay steps and logical difficulty profiles
- Added uniqueness, contradiction, redundant-clue, and coverage analyzers
- Added visual Scene and Constraint editing with Puzzle v4 JSON import/export
- Added editable case skeleton generation without automated answer authoring
- Added semantic Asset Registry and puzzle-independent Theme System
- Added a Solver-independent Detective Journal and local-only analytics boundary
- Added unit, GUI, persistence, replay, analyzer, and responsive browser tests
- Fixed Editor SSR hydration when a LocalStorage draft already exists

## 3.1.0-rc.1

- Added pointer-event cat dragging with touch-safe cancellation and tray removal
- Added bounded scene zoom, pan, coordinate transforms and responsive view controls
- Added Manual and Assisted reasoning modes with persisted safe exclusions
- Deepened Cases 002 and 003 to 18 and 24 multilingual constraints
- Added dynamic, solver-proven Level 3 and Level 4 hints
- Expanded puzzle validation with coverage, parity, effectiveness and redundancy signals
- Added Playwright desktop, mobile and eight-viewport browser validation

## 3.0.0

- Rebuilt the case gameplay around variable-size overhead scene boards
- Replaced numeric Sudoku and WHO/WHERE/WHAT guessing with cat placement deduction
- Added typed scene, area, object, victim, suspect and constraint models
- Added a UI-independent constraint evaluator, solver, hint engine and puzzle validator
- Added candidate marks, touch placement, undo, redo, clear and placement checking
- Added three multilingual scene cases and marked Cases 004–010 Coming Soon
- Added V2 save migration that preserves settings, collection and completed records
- Added responsive Scene, Suspects, Clues and Notes mobile navigation

## 2.0.1

- Replaced the settings-only language value with a single `react-i18next` architecture
- Added immediate English, Traditional Chinese, and Japanese UI switching without reload
- Added persisted language restoration and safe fallback to English
- Moved player-facing navigation and settings copy into typed locale resources
- Added locale key parity and live language-switch regression tests

## 2.0.0

- Added a formal start screen and complete screen navigation
- Added ten original, reproducible story cases
- Added sequential case unlocking
- Added one, two, and three-star case ratings
- Added the nine-cat character collection
- Added settings and credits screens
- Added versioned LocalStorage persistence
- Added safe migration from V1 save data
- Added possible, excluded, and clear deduction notes
- Improved responsive desktop, tablet, and mobile layouts
- Added friendly error recovery and image fallbacks
- Added keyboard controls and retained touch controls
- Expanded automated gameplay, storage, Sudoku, and build validation
