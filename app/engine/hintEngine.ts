import type { CaseV3, CellId, HintStep, SceneGameSnapshot } from "../types/scene";
import { cellId } from "../types/scene";
import { solveScene } from "./sceneSolver";
import { adaptCaseV3 } from "../platform/core/adapter";
import { nextHint } from "../platform/core/solver";
const text=(en:string,zh:string,ja:string)=>({en,"zh-TW":zh,ja});
export function getSceneHint(mysteryCase:CaseV3,game:SceneGameSnapshot,requested:1|2|3|4){
 const solutions=solveScene(mysteryCase,512,game.placements),fallback=mysteryCase.hintSteps.find(step=>step.level===1)??{level:1 as const,text:text("Review the remaining clues.","重新查看剩餘線索。","残りの手がかりを見直しましょう。")};
 let step:HintStep|undefined;
 if(requested===1)step=mysteryCase.hintSteps.find(item=>item.level===1);
 if(requested===2){const clue=mysteryCase.constraints.find(item=>"suspectId" in item&&!game.placements[item.suspectId]);step={level:2,text:clue?.clue??fallback.text,suspectId:clue&&"suspectId" in clue?clue.suspectId:undefined}}
 if(requested===3){
  for(const suspect of mysteryCase.suspects){if(game.placements[suspect.id])continue;const valid=new Set(solutions.map(solution=>solution[suspect.id]));const excluded=mysteryCase.scene.cells.find(cell=>cell.walkable&&!valid.has(cellId(cell.row,cell.column))&&game.candidateMatrix[suspect.id][cellId(cell.row,cell.column)]!=="excluded");if(excluded){const target=cellId(excluded.row,excluded.column);step={level:3,suspectId:suspect.id,cellId:target,text:text(`${suspect.name.en} cannot be at ${target}; no legal solution permits it.`,`${suspect.name.en} 不可能位於 ${target}；所有合法解皆已排除。`,`${suspect.name.en}は${target}には置けません。合法解がありません。`)};break}}
 }
 if(requested===4){
  for(const suspect of mysteryCase.suspects){if(game.placements[suspect.id])continue;const cells=new Set(solutions.map(solution=>solution[suspect.id]));if(cells.size===1){const target=[...cells][0] as CellId;step={level:4,suspectId:suspect.id,cellId:target,text:text(`${suspect.name.en} is fixed at ${target} in every legal solution.`,`${suspect.name.en} 在所有合法解中都固定於 ${target}。`,`${suspect.name.en}はすべての合法解で${target}に確定します。`)};break}}
 }
 if(!step)return getSceneHint(mysteryCase,game,Math.max(1,requested-1) as 1|2|3|4);
 const next={...game,hintsUsed:game.hintsUsed+1};
 if(step.level===3&&step.suspectId&&step.cellId){const matrix=structuredClone(game.candidateMatrix);matrix[step.suspectId][step.cellId]="excluded";next.candidateMatrix=matrix}
 if(step.level===4&&step.suspectId&&step.cellId)next.placements={...game.placements,[step.suspectId]:step.cellId};
 const explained=nextHint(adaptCaseV3(mysteryCase),game.placements);
 return {step,game:next,proof:{solutionCount:solutions.length,explain:explained?.reason??null}};
}
