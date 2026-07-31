// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SceneGameScreen } from "../app/components/screens/SceneGameScreen";
import { casesV3 } from "../app/data/casesV3";
import { createSceneGame } from "../app/engine/sceneGame";
import { defaultSettings } from "../app/services/storageService";
describe("scene board interaction",()=>{
 it("supports touch-friendly select then cell placement",()=>{
  const game=createSceneGame(casesV3[0]),onChange=vi.fn();
  const first=render(<SceneGameScreen mysteryCase={casesV3[0]} game={game} settings={defaultSettings} onChange={onChange} onSolved={()=>{}} onHome={()=>{}}/>);
  fireEvent.click(screen.getByText("Mimi"));
  const selected=onChange.mock.calls[0][0];
  first.unmount();
  onChange.mockClear();
  const view=render(<SceneGameScreen mysteryCase={casesV3[0]} game={selected} settings={defaultSettings} onChange={onChange} onSolved={()=>{}} onHome={()=>{}}/>);
 fireEvent.click(view.getByLabelText("r0c1"));
  expect(onChange.mock.calls[0][0].placements.mimi).toBe("r0c1");
 });
 it("removes only the tapped placed cat",()=>{
  const base=createSceneGame(casesV3[0]),onChange=vi.fn();
  const game={...base,placements:{mimi:"r0c1" as const,milo:"r1c2" as const}};
  const view=render(<SceneGameScreen mysteryCase={casesV3[0]} game={game} settings={defaultSettings} onChange={onChange} onSolved={()=>{}} onHome={()=>{}}/>);
  fireEvent.click(view.getAllByRole("button",{name:"Remove Mimi"})[0]);
  const next=onChange.mock.calls[0][0];
  expect(next.placements.mimi).toBeUndefined();
  expect(next.placements.milo).toBe("r1c2");
 });
});
