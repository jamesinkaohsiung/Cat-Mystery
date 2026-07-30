import type { CaseV3, CellId, Constraint, PlacementState, SceneCell } from "../types/scene";
import { cellId } from "../types/scene";

const position=(mysteryCase:CaseV3,placements:PlacementState,id:string)=>{const target=placements[id];return target?mysteryCase.scene.cells.find(cell=>cellId(cell.row,cell.column)===target):undefined};
export const orthogonallyAdjacent=(a:SceneCell,b:SceneCell)=>Math.abs(a.row-b.row)+Math.abs(a.column-b.column)===1;
export const diagonallyAdjacent=(a:SceneCell,b:SceneCell)=>Math.abs(a.row-b.row)===1&&Math.abs(a.column-b.column)===1;
export function evaluateConstraint(constraint:Constraint,mysteryCase:CaseV3,placements:PlacementState):boolean|undefined{
 const at=(id:string)=>position(mysteryCase,placements,id), subject="suspectId" in constraint?at(constraint.suspectId):undefined;
 switch(constraint.type){
  case"inArea":return subject?subject.areaId===constraint.areaId:undefined;
  case"notInArea":return subject?subject.areaId!==constraint.areaId:undefined;
  case"inRow":return subject?subject.row===constraint.row:undefined;
  case"inColumn":return subject?subject.column===constraint.column:undefined;
  case"onTag":return subject?subject.tags.includes(constraint.tag):undefined;
  case"besideObject":{if(!subject)return undefined;return mysteryCase.scene.objects.some(object=>object.type===constraint.objectType&&((target=>target&&(constraint.diagonal?diagonallyAdjacent(subject,target):orthogonallyAdjacent(subject,target)))(mysteryCase.scene.cells.find(cell=>cellId(cell.row,cell.column)===object.cellId))))}
  case"relativeDirection":{const a=at(constraint.subjectId),b=at(constraint.otherId);if(!a||!b)return undefined;const distance=constraint.distance;return constraint.direction==="north"?(distance?a.column===b.column&&a.row===b.row-distance:a.row<b.row):constraint.direction==="south"?(distance?a.column===b.column&&a.row===b.row+distance:a.row>b.row):constraint.direction==="east"?(distance?a.row===b.row&&a.column===b.column+distance:a.column>b.column):(distance?a.row===b.row&&a.column===b.column-distance:a.column<b.column)}
  case"besideSuspect":{const a=at(constraint.subjectId),b=at(constraint.otherId);if(!a||!b)return undefined;const result=constraint.diagonal?diagonallyAdjacent(a,b):orthogonallyAdjacent(a,b);return constraint.negated?!result:result}
  case"sameArea":{const a=at(constraint.subjectId),b=at(constraint.otherId);if(!a||!b)return undefined;const result=a.areaId===b.areaId;return constraint.negated?!result:result}
  case"aloneInArea":{if(!subject)return undefined;return Object.keys(placements).filter(id=>id!==constraint.suspectId&&at(id)?.areaId===subject.areaId).length===0}
  case"areaOccupancy":return Object.keys(placements).length<mysteryCase.suspects.length?undefined:Object.keys(placements).filter(id=>at(id)?.areaId===constraint.areaId).length===constraint.count;
  case"closerToVictim":{const a=at(constraint.subjectId),b=at(constraint.otherId),v=mysteryCase.scene.cells.find(cell=>cellId(cell.row,cell.column)===mysteryCase.victim.cellId);return a&&b&&v?Math.abs(a.row-v.row)+Math.abs(a.column-v.column)<Math.abs(b.row-v.row)+Math.abs(b.column-v.column):undefined}
  case"eitherOr":{const left=evaluateConstraint(constraint.left,mysteryCase,placements),right=evaluateConstraint(constraint.right,mysteryCase,placements);return left===undefined||right===undefined?undefined:left!==right}
  case"attributeInArea":{if(Object.keys(placements).length<mysteryCase.suspects.length)return undefined;const count=mysteryCase.suspects.filter(suspect=>{const value=suspect.attributes[constraint.attribute];return (Array.isArray(value)?value.includes(constraint.value):value===constraint.value)&&at(suspect.id)?.areaId===constraint.areaId}).length;const result=count===(constraint.count??1);return constraint.negated?!result:result}
 }
}
export const placementObeysHardRules=(mysteryCase:CaseV3,placements:PlacementState,suspectId:string,target:CellId)=>{
 const cell=mysteryCase.scene.cells.find(item=>cellId(item.row,item.column)===target);if(!cell?.walkable)return false;
 return !Object.entries(placements).some(([id,placed])=>{if(id===suspectId)return false;const other=mysteryCase.scene.cells.find(item=>cellId(item.row,item.column)===placed);return placed===target||other?.row===cell.row||other?.column===cell.column});
};
