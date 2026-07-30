# V3.1 RC Puzzle Validation Report

| Case | Grid | Suspects | Clues | Solutions | Culprit | Constraint coverage | Difficulty signals |
|---|---:|---:|---:|---:|---|---|---|
| 001 — The Missing Tuna | 6×6 | 5 | 10 | 1 | Mimi | inRow 5, inColumn 5 | direct elimination, single candidate |
| 002 — The Midnight Pawprints | 7×7 | 6 | 18 | 1 | Mimi | inRow 6, inColumn 6, besideSuspect 1, sameArea 1, areaOccupancy 1, besideObject 1, eitherOr 1, relativeDirection 1 | direct elimination, pair relation, area count, conditional branch |
| 003 — The Silent Library | 8×8 | 7 | 24 | 1 | Mimi | inRow 7, inColumn 7, besideSuspect 1, sameArea 2, areaOccupancy 1, besideObject 1, eitherOr 1, relativeDirection 1, aloneInArea 1, closerToVictim 1, attributeInArea 1 | direct elimination, pair relation, area count, conditional branch |

The offline validator checks legal solution cells, unique rows and columns,
constraint consistency, unique solution, unique closed-area culprit,
English/Traditional Chinese/Japanese parity, constraint coverage, clue
effectiveness, necessary clues, potentially redundant clues, success-text
consistency, and difficulty signals.

Potentially redundant clues remain an editorial signal rather than a build
failure. No case has multiple solutions, contradictory constraints, missing
translations, invalid suspect/cell IDs, or a mismatched culprit.
