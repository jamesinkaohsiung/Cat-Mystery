import type { CandidateMatrix, CaseV3, SceneGameSnapshot } from "../types/scene";
import { cellId } from "../types/scene";
import { evaluateConstraint, placementObeysHardRules } from "./sceneConstraints";
export function applySafeExclusions(mysteryCase:CaseV3,game:SceneGameSnapshot):CandidateMatrix{
 const matrix=structuredClone(game.candidateMatrix);
 for(const suspect of mysteryCase.suspects)for(const cell of mysteryCase.scene.cells){
  const target=cellId(cell.row,cell.column);
  if(matrix[suspect.id][target]==="possible")continue;
  const trial={...game.placements,[suspect.id]:target};
  if(!placementObeysHardRules(mysteryCase,game.placements,suspect.id,target)||mysteryCase.constraints.some(constraint=>evaluateConstraint(constraint,mysteryCase,trial)===false))matrix[suspect.id][target]="excluded";
 }
 return matrix;
}
