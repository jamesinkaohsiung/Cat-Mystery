"use client";

import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  CirclePlay,
  Download,
  FilePlus2,
  Grid3X3,
  Import,
  Pause,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { analyzePuzzle } from "../core/analyzer";
import type {
  ConstraintExpression,
  ConstraintLeaf,
  DeductionStep,
  PuzzleConstraint,
  PuzzleDefinition,
} from "../core/types";
import { safeParseJournal, createJournal, type DetectiveJournal } from "../journal/journal";
import { getTheme, themes } from "../themes/themes";
import { createPuzzleSkeleton, parsePuzzleJson } from "./generator";

type Tool = "select" | "room" | "wall" | "door" | "walkable" | "blocked" | "victim" | "spawn";
type Panel = "analysis" | "replay" | "journal";
const storageKey = "cat-mystery-puzzle-editor-v4";
const journalKey = (id: string) => `cat-mystery-journal-v1:${id}`;

const operatorOptions: Array<{ value: ConstraintLeaf["operator"]; label: string }> = [
  { value: "inArea", label: "In area" },
  { value: "inArea", label: "Not in area" },
  { value: "inRow", label: "In row" },
  { value: "inColumn", label: "In column" },
  { value: "onTag", label: "On tag" },
  { value: "sameArea", label: "Same area" },
  { value: "sameArea", label: "Not same area" },
  { value: "besideObject", label: "Beside object" },
  { value: "besideSuspect", label: "Beside suspect" },
  { value: "besideSuspect", label: "Diagonal" },
  { value: "relativeDirection", label: "Relative direction" },
  { value: "distance", label: "Distance" },
  { value: "areaOccupancy", label: "Area occupancy" },
  { value: "closerToVictim", label: "Closer to victim" },
  { value: "aloneInArea", label: "Alone in area" },
  { value: "attributeInArea", label: "Attribute in area" },
];

const predicate = (
  operator: ConstraintLeaf["operator"],
  args: ConstraintLeaf["args"],
): ConstraintLeaf => ({ kind: "predicate", operator, args });

const newConstraint = (
  puzzle: PuzzleDefinition,
  selectedLabel: string,
): PuzzleConstraint => {
  const suspectId = puzzle.suspects[0]?.id ?? "";
  const otherId = puzzle.suspects[1]?.id ?? suspectId;
  const areaId = puzzle.scene.areas[0]?.id ?? "";
  let expression: ConstraintExpression;
  if (selectedLabel === "Not in area")
    expression = { kind: "not", child: predicate("inArea", { suspectId, areaId }) };
  else if (selectedLabel === "Not same area")
    expression = { kind: "not", child: predicate("sameArea", { subjectId: suspectId, otherId }) };
  else if (selectedLabel === "Diagonal")
    expression = predicate("besideSuspect", { subjectId: suspectId, otherId, diagonal: true });
  else {
    const operator =
      operatorOptions.find((option) => option.label === selectedLabel)?.value ?? "inArea";
    const args: ConstraintLeaf["args"] =
      operator === "inArea"
        ? { suspectId, areaId }
        : operator === "inRow"
          ? { suspectId, row: 1 }
          : operator === "inColumn"
            ? { suspectId, column: 1 }
            : operator === "onTag"
              ? { suspectId, tag: "" }
        : operator === "sameArea" || operator === "besideSuspect" || operator === "distance"
          ? { subjectId: suspectId, otherId, distance: 1 }
          : operator === "besideObject"
            ? { suspectId, objectType: "window", diagonal: false }
            : operator === "relativeDirection"
              ? { subjectId: suspectId, otherId, direction: "north" }
              : operator === "areaOccupancy"
                ? { areaId, count: 1 }
                : operator === "closerToVictim"
                  ? { subjectId: suspectId, otherId }
                  : operator === "aloneInArea"
                    ? { suspectId }
                    : { attribute: "color", value: "", areaId, count: 1 };
    expression = predicate(operator, args);
  }
  return {
    id: `constraint-${crypto.randomUUID()}`,
    clue: { en: selectedLabel, "zh-TW": selectedLabel, ja: selectedLabel },
    expression,
  };
};

function loadDraft() {
  if (typeof window === "undefined") return createPuzzleSkeleton("draft-v4");
  try {
    const source = window.localStorage.getItem(storageKey);
    return source ? parsePuzzleJson(source) : createPuzzleSkeleton("draft-v4");
  } catch {
    return createPuzzleSkeleton("draft-v4");
  }
}

function expressionLabel(expression: ConstraintExpression): string {
  if (expression.kind === "predicate")
    return `${expression.operator}(${Object.values(expression.args).join(", ")})`;
  if (expression.kind === "not") return `Not(${expressionLabel(expression.child)})`;
  return `${expression.kind === "and" ? "And" : expression.exclusive ? "Either Or" : "Or"}(${expression.children.map(expressionLabel).join(", ")})`;
}

function flattenExpression(expression: ConstraintExpression): ConstraintLeaf | null {
  if (expression.kind === "predicate") return expression;
  if (expression.kind === "not" && expression.child.kind === "predicate") return expression.child;
  return null;
}

export default function PuzzleEditor() {
  const [puzzle, setPuzzle] = useState<PuzzleDefinition>(() => loadDraft());
  const [tool, setTool] = useState<Tool>("select");
  const [selectedCell, setSelectedCell] = useState(0);
  const [selectedConstraint, setSelectedConstraint] = useState<string | null>(null);
  const [constraintType, setConstraintType] = useState("In area");
  const [panel, setPanel] = useState<Panel>("analysis");
  const [replayIndex, setReplayIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [message, setMessage] = useState("Draft loaded");
  const [journal, setJournal] = useState<DetectiveJournal>(() => {
    if (typeof window === "undefined") return createJournal(puzzle.id);
    try {
      return safeParseJournal(window.localStorage.getItem(journalKey(puzzle.id)), puzzle.id);
    } catch {
      return createJournal(puzzle.id);
    }
  });
  const importRef = useRef<HTMLInputElement>(null);
  const analysis = useMemo(() => analyzePuzzle(puzzle), [puzzle]);
  const theme = getTheme(puzzle.themeId);
  const cell = puzzle.scene.cells[selectedCell];
  const activeConstraint = puzzle.constraints.find((constraint) => constraint.id === selectedConstraint);

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(puzzle));
    } catch {}
  }, [puzzle]);

  useEffect(() => {
    try {
      window.localStorage.setItem(journalKey(puzzle.id), JSON.stringify(journal));
    } catch {}
  }, [journal, puzzle.id]);

  useEffect(() => {
    if (!playing || !analysis.steps.length) return;
    const timer = window.setInterval(
      () =>
        setReplayIndex((current) => {
          if (current >= analysis.steps.length - 1) {
            setPlaying(false);
            return current;
          }
          return current + 1;
        }),
      1200 / speed,
    );
    return () => window.clearInterval(timer);
  }, [playing, speed, analysis.steps.length]);

  const updateCell = (index: number) => {
    setSelectedCell(index);
    if (tool === "select") return;
    setPuzzle((current) => ({
      ...current,
      scene: {
        ...current.scene,
        cells: current.scene.cells.map((candidate, candidateIndex) => {
          if (candidateIndex !== index) return candidate;
          if (tool === "blocked") return { ...candidate, walkable: false };
          if (tool === "walkable" || tool === "spawn") return { ...candidate, walkable: true };
          if (tool === "wall" || tool === "door" || tool === "room")
            return { ...candidate, tileType: tool, walkable: tool !== "wall" };
          if (tool === "victim") {
            return { ...candidate, victimId: current.victim.id };
          }
          return candidate;
        }),
      },
      victim:
        tool === "victim"
          ? {
              ...current.victim,
              cellId: `r${current.scene.cells[index].row}c${current.scene.cells[index].column}`,
            }
          : current.victim,
    }));
  };

  const patchConstraint = (patch: Partial<PuzzleConstraint>) => {
    if (!selectedConstraint) return;
    setPuzzle((current) => ({
      ...current,
      constraints: current.constraints.map((constraint) =>
        constraint.id === selectedConstraint ? { ...constraint, ...patch } : constraint,
      ),
    }));
  };

  const patchLeafArg = (name: string, value: string | number | boolean) => {
    if (!activeConstraint) return;
    const leaf = flattenExpression(activeConstraint.expression);
    if (!leaf) return;
    const nextLeaf = { ...leaf, args: { ...leaf.args, [name]: value } };
    patchConstraint({
      expression:
        activeConstraint.expression.kind === "not"
          ? { kind: "not", child: nextLeaf }
          : nextLeaf,
    });
  };

  const exportJson = () => {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(puzzle, null, 2)], { type: "application/json" }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${puzzle.id}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    setMessage("Puzzle JSON exported");
  };

  const importJson = async (file?: File) => {
    if (!file) return;
    try {
      const imported = parsePuzzleJson(await file.text());
      setPuzzle(imported);
      setJournal(safeParseJournal(window.localStorage.getItem(journalKey(imported.id)), imported.id));
      setSelectedConstraint(null);
      setMessage(`Imported ${imported.id}`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Import failed");
    }
  };

  const replayStep: DeductionStep | undefined = analysis.steps[replayIndex];
  const operators = Object.entries(analysis.coverage.operators);

  return (
    <main
      className="puzzle-editor"
      style={
        {
          "--editor-canvas": theme.palette.canvas,
          "--editor-surface": theme.palette.surface,
          "--editor-accent": theme.palette.accent,
          "--editor-line": theme.palette.line,
          "--editor-text": theme.palette.text,
        } as React.CSSProperties
      }
    >
      <header className="editor-topbar">
        <div>
          <span className="editor-eyebrow">CAT MYSTERY · V4</span>
          <h1>Puzzle Authoring Platform</h1>
        </div>
        <label className="field compact">
          Theme
          <select
            value={puzzle.themeId}
            onChange={(event) => setPuzzle({ ...puzzle, themeId: event.target.value })}
          >
            {themes.map((item) => (
              <option value={item.id} key={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <div className="editor-actions">
          <button onClick={() => {
            const draft = createPuzzleSkeleton();
            setPuzzle(draft);
            setJournal(createJournal(draft.id));
          }}>
            <FilePlus2 /> New
          </button>
          <button onClick={() => importRef.current?.click()}>
            <Import /> Import
          </button>
          <button onClick={exportJson}>
            <Download /> Export JSON
          </button>
          <button className="primary" onClick={() => setMessage("Draft saved locally")}>
            <Save /> Save draft
          </button>
          <input
            ref={importRef}
            hidden
            type="file"
            accept="application/json"
            onChange={(event) => void importJson(event.target.files?.[0])}
          />
        </div>
      </header>

      <section className="editor-status" aria-live="polite">
        <span>{message}</span>
        <span className={analysis.solutions.length === 1 ? "status-good" : "status-bad"}>
          {analysis.solutions.length === 1 ? <Check /> : <AlertTriangle />}
          {analysis.solutions.length === 1
            ? "Unique solution"
            : `${analysis.solutions.length} sampled solutions`}
        </span>
        <span>{analysis.profile.label} · {analysis.profile.logicalSteps} logical steps</span>
      </section>

      <div className="editor-workspace">
        <aside className="editor-card tool-panel">
          <div className="panel-heading"><Grid3X3 /><h2>Scene Editor</h2></div>
          <p>Paint semantic scene data. Art is resolved by the selected theme.</p>
          <div className="tool-grid">
            {(["select", "room", "wall", "door", "walkable", "blocked", "victim", "spawn"] as Tool[]).map((item) => (
              <button
                key={item}
                className={tool === item ? "active" : ""}
                onClick={() => setTool(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <h3>Layers</h3>
          {["Areas", "Objects", "Victim", "Suspects", "Solution"].map((layer) => (
            <button className="layer-row" key={layer}><span>{layer}</span><span>●</span></button>
          ))}
          <button onClick={() => setPuzzle((current) => {
            const number = current.scene.areas.length + 1;
            const name = `Room ${number}`;
            return {
              ...current,
              scene: {
                ...current.scene,
                areas: [...current.scene.areas, {
                  id: `area-${number}`,
                  name: { en: name, "zh-TW": name, ja: name },
                  closed: true,
                  color: "#ead8c5",
                }],
              },
            };
          })}><Plus /> Add area</button>
          <div className="quality-principles">
            <Sparkles />
            <strong>Puzzle first</strong>
            <span>Reasonable · Verifiable · Explainable · No guessing</span>
          </div>
        </aside>

        <section className="editor-card preview-panel">
          <div className="panel-heading">
            <div><span className="editor-eyebrow">LIVE PREVIEW</span><h2>{puzzle.title.en}</h2></div>
            <span>{puzzle.scene.rows} × {puzzle.scene.columns}</span>
          </div>
          <div
            className="scene-grid"
            style={{ gridTemplateColumns: `repeat(${puzzle.scene.columns}, minmax(46px, 1fr))` }}
          >
            {puzzle.scene.cells.map((sceneCell, index) => {
              const occupant = puzzle.suspects.find(
                (suspect) => puzzle.solution?.[suspect.id] === `r${sceneCell.row}c${sceneCell.column}`,
              );
              return (
                <button
                  type="button"
                  key={`${sceneCell.row}-${sceneCell.column}`}
                  className={[
                    "scene-cell",
                    selectedCell === index ? "selected" : "",
                    sceneCell.walkable ? "" : "blocked",
                    sceneCell.tileType,
                  ].join(" ")}
                  style={{
                    backgroundColor:
                      puzzle.scene.areas.find((area) => area.id === sceneCell.areaId)?.color,
                  }}
                  onClick={() => updateCell(index)}
                >
                  <small>r{sceneCell.row}c{sceneCell.column}</small>
                  {sceneCell.victimId && <span>{puzzle.victim.emoji}</span>}
                  {occupant && <span>{occupant.emoji}</span>}
                  {replayStep?.cellId === `r${sceneCell.row}c${sceneCell.column}` && (
                    <i className={replayStep.action}>{replayStep.action === "place" ? "✓" : "×"}</i>
                  )}
                </button>
              );
            })}
          </div>
          <div className="scene-legend">
            {puzzle.scene.areas.map((area) => (
              <span key={area.id}><i style={{ background: area.color }} />{area.name.en}</span>
            ))}
          </div>
        </section>

        <aside className="editor-card property-panel">
          <div className="panel-heading"><h2>Properties</h2></div>
          <label className="field">Puzzle ID<input value={puzzle.id} onChange={(event) => setPuzzle({ ...puzzle, id: event.target.value })} /></label>
          <label className="field">Title<input value={puzzle.title.en} onChange={(event) => setPuzzle({ ...puzzle, title: { ...puzzle.title, en: event.target.value } })} /></label>
          {cell && <>
            <h3>Selected cell</h3>
            <div className="property-pair"><span>Coordinate</span><strong>r{cell.row}c{cell.column}</strong></div>
            <label className="field">Area<select value={cell.areaId ?? ""} onChange={(event) => setPuzzle((current) => ({ ...current, scene: { ...current.scene, cells: current.scene.cells.map((item, index) => index === selectedCell ? { ...item, areaId: event.target.value || null } : item) } }))}><option value="">None</option>{puzzle.scene.areas.map((area) => <option key={area.id} value={area.id}>{area.name.en}</option>)}</select></label>
            <label className="field">Tile type<input value={cell.tileType} onChange={(event) => setPuzzle((current) => ({ ...current, scene: { ...current.scene, cells: current.scene.cells.map((item, index) => index === selectedCell ? { ...item, tileType: event.target.value } : item) } }))} /></label>
            <label className="check-row"><input type="checkbox" checked={cell.walkable} onChange={(event) => setPuzzle((current) => ({ ...current, scene: { ...current.scene, cells: current.scene.cells.map((item, index) => index === selectedCell ? { ...item, walkable: event.target.checked } : item) } }))} /> Walkable</label>
            <label className="field">Solution occupant<select value={puzzle.suspects.find((suspect) => puzzle.solution?.[suspect.id] === `r${cell.row}c${cell.column}`)?.id ?? ""} onChange={(event) => setPuzzle((current) => {
              const target = `r${cell.row}c${cell.column}` as const;
              const solution = Object.fromEntries(Object.entries(current.solution ?? {}).filter(([, placed]) => placed !== target));
              if (event.target.value) solution[event.target.value] = target;
              return { ...current, solution };
            })}><option value="">None</option>{puzzle.suspects.map((suspect) => <option key={suspect.id} value={suspect.id}>{suspect.name.en}</option>)}</select></label>
            <button onClick={() => setPuzzle((current) => {
              const id = `object-${crypto.randomUUID()}`;
              const target = `r${cell.row}c${cell.column}` as const;
              return {
                ...current,
                scene: {
                  ...current.scene,
                  objects: [...current.scene.objects, {
                    id,
                    type: "chair_wood_01",
                    cellId: target,
                    name: { en: "Wooden chair", "zh-TW": "Wooden chair", ja: "Wooden chair" },
                  }],
                  cells: current.scene.cells.map((item, index) => index === selectedCell ? { ...item, objectIds: [...item.objectIds, id] } : item),
                },
              };
            })}><Plus /> Add object</button>
          </>}
        </aside>
      </div>

      <section className="editor-card constraint-panel">
        <div className="constraint-toolbar">
          <div className="panel-heading"><h2>Constraint Editor</h2><span>{puzzle.constraints.length} active clues</span></div>
          <div>
            <select value={constraintType} onChange={(event) => setConstraintType(event.target.value)}>
              {operatorOptions.map((option) => <option key={option.label}>{option.label}</option>)}
            </select>
            <button className="primary" onClick={() => {
              const constraint = newConstraint(puzzle, constraintType);
              setPuzzle({ ...puzzle, constraints: [...puzzle.constraints, constraint] });
              setSelectedConstraint(constraint.id);
            }}><Plus /> Add constraint</button>
          </div>
        </div>
        <div className="constraint-workspace">
          <div className="constraint-list">
            {puzzle.constraints.length === 0 && <div className="empty-state">Add constraints with the visual builder. Raw JSON is never required.</div>}
            {puzzle.constraints.map((constraint) => (
              <button
                key={constraint.id}
                className={selectedConstraint === constraint.id ? "selected" : ""}
                onClick={() => setSelectedConstraint(constraint.id)}
              >
                <span>{constraint.id}</span>
                <strong>{expressionLabel(constraint.expression)}</strong>
                {analysis.redundantConstraintIds.includes(constraint.id) && <em>Potentially redundant</em>}
              </button>
            ))}
          </div>
          <div className="constraint-properties">
            {!activeConstraint && <div className="empty-state">Select a constraint to edit its structured arguments.</div>}
            {activeConstraint && <>
              <div className="property-pair"><span>Expression</span><strong>{expressionLabel(activeConstraint.expression)}</strong></div>
              <label className="field">Clue text<input value={activeConstraint.clue.en} onChange={(event) => patchConstraint({ clue: { ...activeConstraint.clue, en: event.target.value } })} /></label>
              {flattenExpression(activeConstraint.expression) && Object.entries(flattenExpression(activeConstraint.expression)!.args).map(([name, value]) => (
                <label className="field" key={name}>{name}
                  {name.toLowerCase().includes("suspect") || name === "subjectId" || name === "otherId"
                    ? <select value={String(value)} onChange={(event) => patchLeafArg(name, event.target.value)}>{puzzle.suspects.map((suspect) => <option key={suspect.id} value={suspect.id}>{suspect.name.en}</option>)}</select>
                    : name === "areaId"
                      ? <select value={String(value)} onChange={(event) => patchLeafArg(name, event.target.value)}>{puzzle.scene.areas.map((area) => <option key={area.id} value={area.id}>{area.name.en}</option>)}</select>
                      : typeof value === "boolean"
                        ? <input type="checkbox" checked={value} onChange={(event) => patchLeafArg(name, event.target.checked)} />
                        : <input value={String(value)} onChange={(event) => patchLeafArg(name, typeof value === "number" ? Number(event.target.value) : event.target.value)} />}
                </label>
              ))}
              <div className="expression-actions">
                <button onClick={() => patchConstraint({ expression: { kind: "not", child: activeConstraint.expression } })}>Not(…)</button>
                <button onClick={() => patchConstraint({ expression: { kind: "and", children: [activeConstraint.expression, predicate("inArea", { suspectId: puzzle.suspects[0]?.id ?? "", areaId: puzzle.scene.areas[0]?.id ?? "" })] } })}>And(…)</button>
                <button onClick={() => patchConstraint({ expression: { kind: "or", exclusive: true, children: [activeConstraint.expression, predicate("inArea", { suspectId: puzzle.suspects[0]?.id ?? "", areaId: puzzle.scene.areas[0]?.id ?? "" })] } })}>Either Or(…)</button>
              </div>
              <button className="danger" onClick={() => {
                setPuzzle({ ...puzzle, constraints: puzzle.constraints.filter((constraint) => constraint.id !== activeConstraint.id) });
                setSelectedConstraint(null);
              }}><Trash2 /> Delete</button>
            </>}
          </div>
        </div>
      </section>

      <section className="editor-card insight-panel">
        <nav>
          <button className={panel === "analysis" ? "active" : ""} onClick={() => setPanel("analysis")}><BarChart3 /> Quality analysis</button>
          <button className={panel === "replay" ? "active" : ""} onClick={() => setPanel("replay")}><CirclePlay /> Solver replay</button>
          <button className={panel === "journal" ? "active" : ""} onClick={() => setPanel("journal")}><BookOpen /> Detective journal</button>
        </nav>
        {panel === "analysis" && <div className="analysis-grid">
          <article><h3>Difficulty profile</h3><strong className="metric">{analysis.profile.label}</strong><p>{analysis.profile.score} weighted score · {analysis.profile.logicalSteps} logical steps</p><dl>{Object.entries(analysis.profile.techniques).filter(([, count]) => count).map(([name, count]) => <div key={name}><dt>{name}</dt><dd>{count}</dd></div>)}</dl><p>Guess: {analysis.profile.guesses} · Backtracking: {analysis.profile.backtracking}</p></article>
          <article><h3>Coverage report</h3><dl>{operators.map(([name, count]) => <div key={name}><dt>{name}</dt><dd>{count}</dd></div>)}</dl><p>{analysis.coverage.uncoveredSuspectIds.length ? `Uncovered suspects: ${analysis.coverage.uncoveredSuspectIds.join(", ")}` : "All suspects covered."}</p></article>
          <article><h3>Contradictions & redundancy</h3>{analysis.issues.length ? <ul>{analysis.issues.map((issue, index) => <li className={issue.severity} key={`${issue.code}-${index}`}>{issue.message}</li>)}</ul> : <p className="status-good"><Check /> No issues detected.</p>}</article>
        </div>}
        {panel === "replay" && <div className="replay-panel">
          <div className="replay-controls">
            <button onClick={() => setReplayIndex(0)}><RotateCcw /></button>
            <button onClick={() => setReplayIndex((index) => Math.max(0, index - 1))}><ChevronLeft /></button>
            <button className="primary" onClick={() => setPlaying(!playing)}>{playing ? <Pause /> : <CirclePlay />}{playing ? "Pause" : "Auto play"}</button>
            <button onClick={() => setReplayIndex((index) => Math.min(analysis.steps.length - 1, index + 1))}><ChevronRight /></button>
            <select value={speed} onChange={(event) => setSpeed(Number(event.target.value))}><option value={0.5}>Slow</option><option value={1}>Normal</option><option value={2}>Fast</option></select>
          </div>
          {replayStep ? <article className="explain-tree"><span>Step {replayIndex + 1} / {analysis.steps.length}</span><h3>{replayStep.action === "place" ? "Place" : "Exclude"} {replayStep.suspectId} · {replayStep.cellId}</h3><ExplainTree node={replayStep.reason} /></article> : <div className="empty-state">No logical replay is available until the puzzle has a valid solution space.</div>}
        </div>}
        {panel === "journal" && <div className="journal-grid">
          <article><h3>Suspect notes</h3>{puzzle.suspects.map((suspect) => <label className="field" key={suspect.id}>{suspect.emoji} {suspect.name.en}<textarea value={journal.suspectNotes[suspect.id] ?? ""} onChange={(event) => setJournal({ ...journal, suspectNotes: { ...journal.suspectNotes, [suspect.id]: event.target.value } })} /></label>)}</article>
          <article><h3>Room notes</h3>{puzzle.scene.areas.map((area) => <label className="field" key={area.id}>{area.name.en}<textarea value={journal.roomNotes[area.id] ?? ""} onChange={(event) => setJournal({ ...journal, roomNotes: { ...journal.roomNotes, [area.id]: event.target.value } })} /></label>)}</article>
          <article><h3>Personal memo</h3><textarea className="memo" value={journal.personalMemo} onChange={(event) => setJournal({ ...journal, personalMemo: event.target.value })} /><p>Journal data is local-only and never changes Solver input.</p></article>
        </div>}
      </section>
    </main>
  );
}

function ExplainTree({ node }: { node: DeductionStep["reason"] }) {
  return (
    <div className={`explain-node ${node.kind}`}>
      <strong>{node.kind}</strong>
      <span>{node.label}</span>
      {node.children?.map((child, index) => (
        <ExplainTree node={child} key={`${child.kind}-${index}`} />
      ))}
    </div>
  );
}
