import { describe, expect, it } from "vitest";
import { casesV3 } from "../app/data/casesV3";
import { diagonallyAdjacent, evaluateConstraint, orthogonallyAdjacent, placementObeysHardRules } from "../app/engine/sceneConstraints";
import { findCulprit, solveScene } from "../app/engine/sceneSolver";
import { validateCaseV3 } from "../app/engine/sceneValidator";
import { cellId } from "../app/types/scene";
import { createSceneGame, isSceneSolved, wrongPlacements } from "../app/engine/sceneGame";
import { getSceneHint } from "../app/engine/hintEngine";
import { manhattanDistance, objectOccupiedCellIds, sceneCellById } from "../app/lib/sceneSpatial";
import { constraintReferences } from "../app/lib/constraintReferences";

describe("V3 scene logic core",()=>{
 it("distinguishes beside from diagonal adjacency",()=>{
  const a={row:1,column:1,tileType:"floor",areaId:"a",walkable:true,objectIds:[],tags:[]};
  expect(orthogonallyAdjacent(a,{...a,row:1,column:2})).toBe(true);
  expect(orthogonallyAdjacent(a,{...a,row:2,column:2})).toBe(false);
  expect(diagonallyAdjacent(a,{...a,row:2,column:2})).toBe(true);
 });
 it("uses one spatial model for objects, rooms, adjacency, and victim distance",()=>{
  const mysteryCase=casesV3[0];
  const occupied=objectOccupiedCellIds(mysteryCase.scene);
  for(const object of mysteryCase.scene.objects){
   const cell=sceneCellById(mysteryCase.scene,object.cellId);
   expect(occupied.has(object.cellId)).toBe(true);
   expect(cell?.objectIds).toContain(object.id);
   expect(cell?.walkable).toBe(false);
  }
  const aquarium=mysteryCase.scene.objects.find(object=>object.type==="aquarium")!;
  const oreo=sceneCellById(mysteryCase.scene,mysteryCase.solution.oreo)!;
  const aquariumCell=sceneCellById(mysteryCase.scene,aquarium.cellId)!;
  expect(orthogonallyAdjacent(oreo,aquariumCell)).toBe(true);
  const sameArea=mysteryCase.constraints.find(clue=>clue.id==="oreo-lounge-room")!;
  expect(evaluateConstraint(sameArea,mysteryCase,mysteryCase.solution)).toBe(true);
  const victim=sceneCellById(mysteryCase.scene,mysteryCase.victim.cellId)!;
  expect(manhattanDistance(oreo,victim)).toBe(6);
 });
 it("extracts only explicit clue references without exposing answer cells",()=>{
  const clue=casesV3[0].constraints.find(item=>item.id==="scene-oreo-aquarium")!;
  const references=constraintReferences(clue);
  expect([...references.suspectIds]).toEqual(["oreo"]);
  expect([...references.objectTypes]).toEqual(["aquarium"]);
  expect(references.areaIds.size).toBe(0);
 });
 it.each(casesV3)("$id has one complete solution and one culprit",mysteryCase=>{
  const report=validateCaseV3(mysteryCase);
  expect(report.errors).toEqual([]);
  expect(report.solutionCount).toBe(1);
  expect(report.culpritId).toBe(mysteryCase.culpritId);
  expect(solveScene(mysteryCase,2)).toEqual([mysteryCase.solution]);
  expect(findCulprit(mysteryCase,mysteryCase.solution)).toBe(mysteryCase.culpritId);
  expect(mysteryCase.constraints.every(clue=>clue.clue.en&&clue.clue["zh-TW"]&&clue.clue.ja)).toBe(true);
 },10000);
 it("meets V5 clue depth targets without coordinate giveaway clues",()=>{
  const ranges=[[6,10],[10,14],[12,18]] as const;
  casesV3.forEach((mysteryCase,index)=>{
   expect(mysteryCase.constraints.length).toBeGreaterThanOrEqual(ranges[index][0]);
   expect(mysteryCase.constraints.length).toBeLessThanOrEqual(ranges[index][1]);
   expect(mysteryCase.constraints.some(clue=>clue.type==="inRow"||clue.type==="inColumn")).toBe(false);
   const directionCount=mysteryCase.constraints.filter(clue=>clue.type==="relativeDirection").length;
   expect(directionCount/mysteryCase.constraints.length).toBeLessThanOrEqual(.3);
  });
  expect(new Set(casesV3[1].constraints.map(c=>c.type)).size).toBeGreaterThanOrEqual(3);
  expect(new Set(casesV3[2].constraints.map(c=>c.type)).size).toBeGreaterThanOrEqual(5);
  expect(new Set(casesV3.map(item=>item.scene.backgroundAsset)).size).toBe(3);
 });
 it("rejects blocked, occupied, same-row and same-column placements",()=>{
  const mysteryCase=casesV3[0];
  expect(placementObeysHardRules(mysteryCase,{},"mimi",cellId(1,0))).toBe(false);
  const placements={mimi:cellId(0,1)};
  expect(placementObeysHardRules(mysteryCase,placements,"milo",cellId(0,2))).toBe(false);
  expect(placementObeysHardRules(mysteryCase,placements,"milo",cellId(2,1))).toBe(false);
  expect(placementObeysHardRules(mysteryCase,placements,"milo",cellId(1,2))).toBe(true);
 });
 it("evaluates every authored clue against its solution",()=>{
  for(const mysteryCase of casesV3)for(const clue of mysteryCase.constraints)expect(evaluateConstraint(clue,mysteryCase,mysteryCase.solution),clue.id).toBe(true);
 });
 it("keeps narrative clue copy aligned with authored constraints",()=>{
  const houseClue=casesV3[1].constraints.find(clue=>clue.id==="coco-tiger-different-room");
  const archiveCount=casesV3[2].constraints.find(clue=>clue.id==="archive-count");
  const eitherOr=casesV3[2].constraints.find(clue=>clue.id==="study-either-or");
  expect(houseClue?.clue.en).toContain("different rooms");
  expect(archiveCount?.clue.en).toContain("two witnesses");
  expect(eitherOr?.clue.en).toContain("archives");
 });
 it("uses concise, consistent spatial vocabulary in the Golden Case",()=>{
  const golden=casesV3[0];
  const objectClues=golden.constraints.filter(clue=>clue.type==="besideObject");
  for(const clue of objectClues){
   expect(clue.clue.en.toLowerCase()).toContain("beside");
   expect(clue.clue["zh-TW"]).toContain("旁");
   expect(clue.clue.ja).toContain("そば");
  }
  expect(golden.description.en).toContain("preparing to open");
  expect(golden.successText.en).toMatch(/^Case closed!/);
 });
 it("never completes a wrong placement and completes the full solution",()=>{
  const mysteryCase=casesV3[0],game=createSceneGame(mysteryCase);
  const wrong={...game,placements:{...mysteryCase.solution,mimi:cellId(0,2)}};
  expect(wrongPlacements(mysteryCase,wrong)).toContain("mimi");
  expect(isSceneSolved(mysteryCase,wrong)).toBe(false);
  expect(isSceneSolved(mysteryCase,{...game,placements:mysteryCase.solution})).toBe(true);
 });
 it("level four hint only places the authored correct suspect",()=>{
  const mysteryCase=casesV3[0],result=getSceneHint(mysteryCase,createSceneGame(mysteryCase),4);
  expect(result.game.placements.mimi).toBe(mysteryCase.solution.mimi);
  expect(result.proof.solutionCount).toBe(1);
 });
 it("serializes placements and candidate marks for reload recovery",()=>{
  const mysteryCase=casesV3[0],game=createSceneGame(mysteryCase);
  game.placements.mimi=mysteryCase.solution.mimi;
  game.candidateMatrix.milo[cellId(2,3)]="excluded";
  expect(JSON.parse(JSON.stringify(game))).toEqual(game);
 });
});
