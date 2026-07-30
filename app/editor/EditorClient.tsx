"use client";

import dynamic from "next/dynamic";

const PuzzleEditor = dynamic(() => import("../platform/editor/PuzzleEditor"), {
  ssr: false,
  loading: () => (
    <main className="puzzle-editor">
      <section className="editor-card empty-state">Opening the authoring workspace…</section>
    </main>
  ),
});

export default function EditorClient() {
  return <PuzzleEditor />;
}
