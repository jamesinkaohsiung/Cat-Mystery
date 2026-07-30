// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import PuzzleEditor from "../app/platform/editor/PuzzleEditor";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe("Puzzle Editor", () => {
  it("opens as an independent authoring surface", async () => {
    render(<PuzzleEditor />);
    expect(screen.getByRole("heading", { name: "Puzzle Authoring Platform" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Scene Editor" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Constraint Editor" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Export JSON/i })).toBeTruthy();
  });

  it("adds and edits a constraint through the GUI", async () => {
    render(<PuzzleEditor />);
    const section = screen.getByRole("heading", { name: "Constraint Editor" }).closest("section");
    expect(section).not.toBeNull();
    fireEvent.change(within(section!).getByRole("combobox"), {
      target: { value: "Relative direction" },
    });
    fireEvent.click(within(section!).getByRole("button", { name: /Add constraint/i }));
    expect((await within(section!).findAllByText(/relativeDirection/)).length).toBe(2);
    const clue = within(section!).getByLabelText("Clue text");
    fireEvent.change(clue, { target: { value: "Mimi is north of Milo." } });
    expect((clue as HTMLInputElement).value).toBe("Mimi is north of Milo.");
  });

  it("switches between analyzer, replay, and journal without navigation", async () => {
    render(<PuzzleEditor />);
    fireEvent.click(screen.getByRole("button", { name: /Solver replay/i }));
    expect(screen.getByText(/No logical replay|Step \d/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Detective journal/i }));
    expect(screen.getByRole("heading", { name: "Personal memo" })).toBeTruthy();
    fireEvent.change(screen.getByRole("textbox", { name: /Mimi/i }), {
      target: { value: "Check the window clue." },
    });
    await waitFor(() =>
      expect(window.localStorage.getItem("cat-mystery-journal-v1:draft-v4")).toContain(
        "Check the window clue.",
      ),
    );
  });
});
