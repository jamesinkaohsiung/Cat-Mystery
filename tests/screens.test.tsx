// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CaseSelectScreen } from "../app/components/screens/CaseSelectScreen";
import { HomeScreen } from "../app/components/screens/HomeScreen";
import { ErrorBoundary } from "../app/components/ErrorBoundary";
import { NewGameScreen } from "../app/components/screens/NewGameScreen";
import { createCaseGame } from "../app/engine/caseEngine";
import casesData from "../app/data/cases.json";
import type { MysteryCase } from "../app/types/game";
import { createDefaultSave } from "../app/services/storageService";

afterEach(cleanup);

describe("release navigation", () => {
  it("shows a clear new-player action instead of a misleading Continue button", () => {
    const actions={onContinue:vi.fn(),onNewGame:vi.fn(),onCases:vi.fn(),onCollection:vi.fn(),onSettings:vi.fn(),onCredits:vi.fn()};
    render(<HomeScreen save={createDefaultSave()} {...actions}/>);
    expect(screen.queryByText("Continue Case")).toBeNull();
    fireEvent.click(screen.getByText("Begin Adventure"));
    expect(actions.onNewGame).toHaveBeenCalledOnce();
    ["Case Select","Cat Collection","Settings","Credits"].forEach(label=>expect(screen.getByText(label)).toBeTruthy());
  });

  it("enables Case 001 and disables later locked cases", () => {
    const onSelect=vi.fn();
    render(<CaseSelectScreen save={createDefaultSave()} onSelect={onSelect}/>);
    const first=screen.getByText("The Missing Fish").closest("button");
    const second=screen.getByText("The Broken Vase").closest("button");
    expect(first?.disabled).toBe(false);
    expect(second?.disabled).toBe(true);
    if(first)fireEvent.click(first);
    expect(onSelect).toHaveBeenCalledOnce();
  });
  it("offers all four new-game difficulties", () => {
    const onChoose=vi.fn();
    render(<NewGameScreen onChoose={onChoose}/>);
    ["Easy","Medium","Hard","Expert"].forEach(label=>expect(screen.getByText(label)).toBeTruthy());
    fireEvent.click(screen.getByText("Expert"));
    expect(onChoose).toHaveBeenCalledWith("expert");
  });
  it("shows Continue only when an active case can be restored", () => {
    const save={...createDefaultSave(),activeCaseId:"case-001",activeGame:createCaseGame((casesData as MysteryCase[])[0])};
    render(<HomeScreen save={save} onContinue={vi.fn()} onNewGame={vi.fn()} onCases={vi.fn()} onCollection={vi.fn()} onSettings={vi.fn()} onCredits={vi.fn()}/>);
    expect(screen.getByText("Continue Case")).toBeTruthy();
  });
  it("renders a friendly recovery screen for unrecoverable React errors", () => {
    const original=console.error;
    console.error=vi.fn();
    const Broken=()=>{throw new Error("test failure")};
    render(<ErrorBoundary><Broken/></ErrorBoundary>);
    expect(screen.getByText("A paw slipped on the case file")).toBeTruthy();
    expect(screen.getByText("Return Home")).toBeTruthy();
    expect(screen.getByText("Reset Current Game")).toBeTruthy();
    console.error=original;
  });
});
