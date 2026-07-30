import type { CaseV3, Constraint } from "../types/scene";
import { cellId } from "../types/scene";
import { evaluateConstraint } from "./sceneConstraints";
import { findCulprit, solveScene } from "./sceneSolver";
export type ValidationReport={caseId:string;valid:boolean;solutionCount:number;culpritId:string|null;errors:string[];warnings:string[];redundantClueIds:string[];necessaryClueIds:string[];ineffectiveClueIds:string[];constraintCoverage:Partial<Record<Constraint["type"],number>>;difficultySignals:string[]};
export function validateCaseV3(mysteryCase:CaseV3):ValidationReport{
 const errors:string[]=[],warnings:string[]=[],ids=Object.values(mysteryCase.solution),cells=mysteryCase.scene.cells,coverage:ValidationReport["constraintCoverage"]={};
 for(const suspect of mysteryCase.suspects){const target=mysteryCase.solution[suspect.id],cell=cells.find(item=>cellId(item.row,item.column)===target);if(!target)errors.push(`Missing solution for ${suspect.id}`);else if(!cell?.walkable)errors.push(`Illegal solution cell for ${suspect.id}`)}
 if(new Set(ids).size!==ids.length)errors.push("Duplicate solution cells");
 const placedCells=ids.map(id=>cells.find(item=>cellId(item.row,item.column)===id)!);
 if(new Set(placedCells.map(c=>c.row)).size!==ids.length)errors.push("Duplicate solution rows");
 if(new Set(placedCells.map(c=>c.column)).size!==ids.length)errors.push("Duplicate solution columns");
 for(const constraint of mysteryCase.constraints){coverage[constraint.type]=(coverage[constraint.type]??0)+1;if(evaluateConstraint(constraint,mysteryCase,mysteryCase.solution)!==true)errors.push(`Constraint failed: ${constraint.id}`);for(const language of ["en","zh-TW","ja"] as const)if(!constraint.clue[language]?.trim())errors.push(`Missing ${language} clue: ${constraint.id}`)}
 const solutions=solveScene(mysteryCase,2),culpritId=solutions.length===1?findCulprit(mysteryCase,solutions[0]):null;
 if(solutions.length!==1)errors.push(`Expected one solution, found ${solutions.length}`);
 if(culpritId!==mysteryCase.culpritId)errors.push("Culprit is not unique or does not match");
 if(!mysteryCase.successText.en.includes(mysteryCase.suspects.find(s=>s.id===culpritId)?.name.en??""))warnings.push("Success text does not name derived culprit");
 const redundantClueIds:string[]=[],necessaryClueIds:string[]=[],ineffectiveClueIds:string[]=[];
 mysteryCase.constraints.forEach((constraint,index)=>{const without=solveScene({...mysteryCase,constraints:mysteryCase.constraints.filter((_,i)=>i!==index)},2);if(without.length===1)redundantClueIds.push(constraint.id);else necessaryClueIds.push(constraint.id);const candidates=mysteryCase.scene.cells.filter(cell=>cell.walkable).some(cell=>{if(!("suspectId" in constraint))return true;return evaluateConstraint(constraint,mysteryCase,{[constraint.suspectId]:cellId(cell.row,cell.column)})===false});if(!candidates)ineffectiveClueIds.push(constraint.id)});
 if(ineffectiveClueIds.length)warnings.push(`Ineffective clues: ${ineffectiveClueIds.join(", ")}`);
 const difficultySignals=[coverage.inRow||coverage.inColumn?"direct elimination":"",coverage.besideSuspect||coverage.relativeDirection?"pair relation":"",coverage.areaOccupancy?"area count":"",coverage.eitherOr?"conditional branch":""].filter(Boolean);
 return {caseId:mysteryCase.id,valid:errors.length===0,solutionCount:solutions.length,culpritId,errors,warnings,redundantClueIds,necessaryClueIds,ineffectiveClueIds,constraintCoverage:coverage,difficultySignals};
}
