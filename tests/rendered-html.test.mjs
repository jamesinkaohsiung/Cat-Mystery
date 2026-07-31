import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

test("release metadata and application shell are configured", async () => {
  const [page, editorPage, layout, packageJson, vercel, nextConfig] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/editor/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
    readFile(new URL("../vercel.json", import.meta.url), "utf8"),
    readFile(new URL("../next.config.ts", import.meta.url), "utf8"),
  ]);

  assert.match(page, /<ErrorBoundary><AppShell \/><\/ErrorBoundary>/);
  assert.match(page, /Pawprint Parlor/);
  assert.match(layout, /title:\s*"Pawprint Parlor"/);
  assert.match(editorPage, /PuzzleEditorPage/);
  assert.match(editorPage, /<EditorClient \/>/);
  assert.match(packageJson, /"version":\s*"5\.3\.0"/);
  assert.match(vercel, /"framework":\s*"nextjs"/);
  assert.match(vercel, /"buildCommand":\s*"next build"/);
  assert.match(nextConfig, /images:\s*\{\s*unoptimized:\s*true\s*\}/);
  assert.doesNotMatch(`${page}${layout}`, /codex-preview|SkeletonPreview|Your site is taking shape/i);
});

test("release assets and JSON content are present", async () => {
  const [cases, cats] = await Promise.all([
    readFile(new URL("../app/data/cases.json", import.meta.url), "utf8"),
    readFile(new URL("../app/data/cats.json", import.meta.url), "utf8"),
    access(new URL("../public/cat-detectives.png", import.meta.url)),
  ]);

  assert.equal(JSON.parse(cases).length, 10);
  assert.equal(JSON.parse(cats).length, 9);
});
