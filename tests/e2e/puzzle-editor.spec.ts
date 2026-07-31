import { expect, test } from "@playwright/test";

const sizes = [
  { width: 1440, height: 900 },
  { width: 1024, height: 768 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
  { width: 360, height: 800 },
];

test.beforeEach(async ({ page }) => {
  await page.goto("/editor");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.getByRole("heading", { name: "Puzzle Authoring Platform" })).toBeVisible();
});

test("constraint GUI composes expressions and persists the draft", async ({ page }) => {
  await page.locator(".constraint-toolbar select").selectOption({ label: "Relative direction" });
  await page.getByRole("button", { name: "Add constraint" }).click();
  await expect(page.getByText("relativeDirection(mimi, milo, north)").first()).toBeVisible();
  await page.getByLabel("Clue text").fill("Mimi is north of Milo.");
  await page.getByRole("button", { name: "And(…)" }).click();
  await expect(page.getByText(/And\(relativeDirection/).first()).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() => localStorage.getItem("cat-mystery-puzzle-editor-v4")),
    )
    .toContain("Mimi is north of Milo.");
});

test("scene tools, analyzer, replay, and journal remain independent", async ({ page }) => {
  await page.getByRole("button", { name: "blocked" }).click();
  await page.getByRole("button", { name: "r1c1" }).click();
  await expect(page.getByRole("checkbox", { name: "Walkable" })).not.toBeChecked();
  await page.getByRole("button", { name: "Solver replay" }).click();
  await expect(page.getByText(/No logical replay|Step \d/)).toBeVisible();
  await page.getByRole("button", { name: "Detective journal" }).click();
  await page.getByRole("textbox", { name: "🐱 Mimi" }).fill("Check the window clue.");
  await expect
    .poll(() =>
      page.evaluate(() => localStorage.getItem("cat-mystery-journal-v1:draft-v4")),
    )
    .toContain("Check the window clue.");
  const draft = await page.evaluate(() =>
    localStorage.getItem("cat-mystery-puzzle-editor-v4"),
  );
  expect(draft).not.toContain("Check the window clue.");
});

test("editor has no page-level horizontal overflow at supported breakpoints", async ({ page }) => {
  for (const size of sizes) {
    await page.setViewportSize(size);
    const metrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      minSceneCell: Math.min(
        ...[...document.querySelectorAll<HTMLElement>(".scene-cell")].map(
          (cell) => cell.getBoundingClientRect().width,
        ),
      ),
    }));
    expect(metrics.scrollWidth, `${size.width}x${size.height}`).toBe(metrics.clientWidth);
    expect(metrics.minSceneCell, `${size.width}x${size.height}`).toBeGreaterThanOrEqual(44);
  }
});
