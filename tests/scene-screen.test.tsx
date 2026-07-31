// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SceneGameScreen } from "../app/components/screens/SceneGameScreen";
import { casesV3 } from "../app/data/casesV3";
import { createSceneGame } from "../app/engine/sceneGame";
import { defaultSettings } from "../app/services/storageService";
afterEach(cleanup);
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
 it("records individual removal in undo and redo history",()=>{
  const base=createSceneGame(casesV3[0]),onChange=vi.fn();
  const placed={...base,placements:{mimi:"r0c1" as const,milo:"r1c2" as const}};
  const first=render(<SceneGameScreen mysteryCase={casesV3[0]} game={placed} settings={defaultSettings} onChange={onChange} onSolved={()=>{}} onHome={()=>{}}/>);
  fireEvent.click(first.getAllByRole("button",{name:"Remove Mimi"})[0]);
  const removed=onChange.mock.calls[0][0];
  expect(removed.history.at(-1)?.placements.mimi).toBe("r0c1");
  first.unmount();onChange.mockClear();
  const second=render(<SceneGameScreen mysteryCase={casesV3[0]} game={removed} settings={defaultSettings} onChange={onChange} onSolved={()=>{}} onHome={()=>{}}/>);
  fireEvent.click(second.getByRole("button",{name:/Undo/}));
  const restored=onChange.mock.calls[0][0];
  expect(restored.placements.mimi).toBe("r0c1");
  second.unmount();onChange.mockClear();
  const third=render(<SceneGameScreen mysteryCase={casesV3[0]} game={restored} settings={defaultSettings} onChange={onChange} onSolved={()=>{}} onHome={()=>{}}/>);
  fireEvent.click(third.getByRole("button",{name:/Redo/}));
  expect(onChange.mock.calls[0][0].placements.mimi).toBeUndefined();
 });
 it("highlights a clue's animal and object without highlighting answer cells",()=>{
  const view=render(<SceneGameScreen mysteryCase={casesV3[0]} game={createSceneGame(casesV3[0])} settings={defaultSettings} onChange={()=>{}} onSolved={()=>{}} onHome={()=>{}}/>);
  const clue=view.getByText(/Oreo sat beside the aquarium/).closest("article")!;
  fireEvent.mouseEnter(clue);
  expect(view.getAllByRole("button",{name:"Select Oreo"})[0].classList.contains("clue-related")).toBe(true);
  expect(view.container.querySelector('[data-scene-object="aquarium"]')?.classList.contains("active")).toBe(true);
  expect(view.container.querySelector('[data-scene-cell="r3c4"]')?.classList.contains("clue-related")).toBe(false);
 });
 it("keeps a usable modeled board when scene artwork is unavailable",()=>{
  const original=casesV3[0];
  const withoutArtwork={...original,scene:{...original.scene,backgroundAsset:undefined}};
  const view=render(<SceneGameScreen mysteryCase={withoutArtwork} game={createSceneGame(withoutArtwork)} settings={defaultSettings} onChange={()=>{}} onSolved={()=>{}} onHome={()=>{}}/>);
  expect(view.container.querySelector('[data-scene-fallback="true"]')?.classList.contains("art-fallback")).toBe(true);
  expect(view.container.querySelectorAll("[data-scene-cell]")).toHaveLength(36);
  expect(view.container.querySelector('[data-scene-object="aquarium"]')).toBeTruthy();
 });
});
