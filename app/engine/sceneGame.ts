import type { CandidateMatrix, CaseV3, SceneGameSnapshot } from "../types/scene";
import { cellId } from "../types/scene";
export const createSceneGame=(mysteryCase:CaseV3):SceneGameSnapshot=>{
 const candidateMatrix:CandidateMatrix={};
 for(const suspect of mysteryCase.suspects)candidateMatrix[suspect.id]=Object.fromEntries(mysteryCase.scene.cells.map(cell=>[cellId(cell.row,cell.column),cell.walkable?"unknown":"excluded"])) as CandidateMatrix[string];
 return {version:3,caseId:mysteryCase.id,placements:{},candidateMatrix,selectedSuspectId:null,history:[],future:[],startedAt:Date.now(),mistakes:0,hintsUsed:0};
};
export const wrongPlacements=(mysteryCase:CaseV3,game:SceneGameSnapshot)=>Object.entries(game.placements).filter(([id,target])=>mysteryCase.solution[id]!==target).map(([id])=>id);
export const isSceneSolved=(mysteryCase:CaseV3,game:SceneGameSnapshot)=>Object.keys(game.placements).length===mysteryCase.suspects.length&&wrongPlacements(mysteryCase,game).length===0;
