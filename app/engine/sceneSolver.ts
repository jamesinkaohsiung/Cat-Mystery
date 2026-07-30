import type { CaseV3, PlacementState } from "../types/scene";
import { cellId } from "../types/scene";
import { evaluateConstraint, placementObeysHardRules } from "./sceneConstraints";

export function solveScene(mysteryCase:CaseV3,limit=2,initial:PlacementState={}):PlacementState[]{
 const cells=mysteryCase.scene.cells.filter(cell=>cell.walkable&&!cell.victimId).map(cell=>cellId(cell.row,cell.column)),solutions:PlacementState[]=[];
 const visit=(index:number,placements:PlacementState)=>{
  if(solutions.length>=limit)return;
  if(index===mysteryCase.suspects.length){if(mysteryCase.constraints.every(c=>evaluateConstraint(c,mysteryCase,placements)===true))solutions.push({...placements});return}
  const suspect=mysteryCase.suspects[index];
  if(placements[suspect.id]){if(mysteryCase.constraints.some(c=>evaluateConstraint(c,mysteryCase,placements)===false))return;visit(index+1,placements);return}
  for(const target of cells){if(!placementObeysHardRules(mysteryCase,placements,suspect.id,target))continue;const next={...placements,[suspect.id]:target};if(mysteryCase.constraints.some(c=>evaluateConstraint(c,mysteryCase,next)===false))continue;visit(index+1,next)}
 };
 visit(0,{...initial});return solutions;
}
export function findCulprit(mysteryCase:CaseV3,solution:PlacementState):string|null{
 const victimCell=mysteryCase.scene.cells.find(cell=>cellId(cell.row,cell.column)===mysteryCase.victim.cellId);if(!victimCell?.areaId)return null;
 const occupants=Object.entries(solution).filter(([,id])=>mysteryCase.scene.cells.find(cell=>cellId(cell.row,cell.column)===id)?.areaId===victimCell.areaId);
 return occupants.length===1?occupants[0][0]:null;
}
