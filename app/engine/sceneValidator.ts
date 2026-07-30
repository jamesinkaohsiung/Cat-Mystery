import type { CaseV3 } from "../types/scene";
import { cellId } from "../types/scene";
import { evaluateConstraint } from "./sceneConstraints";
import { findCulprit, solveScene } from "./sceneSolver";
export type ValidationReport={caseId:string;valid:boolean;solutionCount:number;culpritId:string|null;errors:string[];redundantClueIds:string[]};
export function validateCaseV3(mysteryCase:CaseV3):ValidationReport{
 const errors:string[]=[],ids=Object.values(mysteryCase.solution),cells=mysteryCase.scene.cells;
 for(const suspect of mysteryCase.suspects){const target=mysteryCase.solution[suspect.id],cell=cells.find(item=>cellId(item.row,item.column)===target);if(!target)errors.push(`Missing solution for ${suspect.id}`);else if(!cell?.walkable)errors.push(`Illegal solution cell for ${suspect.id}`)}
 if(new Set(ids).size!==ids.length)errors.push("Duplicate solution cells");
 const placedCells=ids.map(id=>cells.find(item=>cellId(item.row,item.column)===id)!);
 if(new Set(placedCells.map(c=>c.row)).size!==ids.length)errors.push("Duplicate solution rows");
 if(new Set(placedCells.map(c=>c.column)).size!==ids.length)errors.push("Duplicate solution columns");
 for(const constraint of mysteryCase.constraints)if(evaluateConstraint(constraint,mysteryCase,mysteryCase.solution)!==true)errors.push(`Constraint failed: ${constraint.id}`);
 const solutions=solveScene(mysteryCase,2),culpritId=solutions.length===1?findCulprit(mysteryCase,solutions[0]):null;
 if(solutions.length!==1)errors.push(`Expected one solution, found ${solutions.length}`);
 if(culpritId!==mysteryCase.culpritId)errors.push("Culprit is not unique or does not match");
 const redundantClueIds=mysteryCase.constraints.filter((_,index)=>solveScene({...mysteryCase,constraints:mysteryCase.constraints.filter((__,i)=>i!==index)},2).length===1).map(item=>item.id);
 return {caseId:mysteryCase.id,valid:errors.length===0,solutionCount:solutions.length,culpritId,errors,redundantClueIds};
}
