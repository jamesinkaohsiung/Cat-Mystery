import { describe,expect,it } from "vitest";
import { clampPan,clampScale,sceneToScreen,screenToScene,zoomAtPoint } from "../app/lib/sceneViewport";
import { applySafeExclusions } from "../app/engine/reasoningAssistance";
import { casesV3 } from "../app/data/casesV3";
import { createSceneGame } from "../app/engine/sceneGame";
describe("scene viewport",()=>{
 it("clamps zoom between supported bounds",()=>{expect(clampScale(.1)).toBe(.75);expect(clampScale(4)).toBe(2.5)});
 it("round trips screen and scene coordinates after zoom and pan",()=>{const view={scale:1.8,x:-42,y:33},origin={x:15,y:20},point={x:120,y:80};expect(screenToScene(sceneToScreen(point,view,origin),view,origin)).toEqual(point)});
 it("keeps the zoom anchor stationary and clamps pan",()=>{expect(zoomAtPoint({scale:1,x:0,y:0},2,{x:100,y:100})).toEqual({scale:2,x:-100,y:-100});expect(clampPan({scale:1,x:-999,y:-999},{x:300,y:300},{x:400,y:400}).x).toBe(-148)});
});
describe("reasoning assistance",()=>{
 it("manual mode leaves walkable authored candidates untouched",()=>{const game=createSceneGame(casesV3[0]);expect(game.candidateMatrix.mimi.r0c3).toBe("unknown")});
 it("assisted mode excludes only candidates disproven by hard rules or a constraint",()=>{const game=createSceneGame(casesV3[0]),matrix=applySafeExclusions(casesV3[0],game);expect(matrix.mimi.r1c1).toBe("excluded");expect(Object.keys(game.placements)).toHaveLength(0)});
});
