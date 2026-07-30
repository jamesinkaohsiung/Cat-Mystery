# Changelog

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
