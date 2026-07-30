import type { Metadata } from "next";
import { ErrorBoundary } from "../components/ErrorBoundary";
import EditorClient from "./EditorClient";
import "../platform/editor/editor.css";

export const metadata: Metadata = {
  title: "Puzzle Authoring Platform · Cat Mystery",
  description: "Author, validate, explain, and analyze Cat Mystery puzzles.",
};

export default function PuzzleEditorPage() {
  return (
    <ErrorBoundary>
      <EditorClient />
    </ErrorBoundary>
  );
}
