import type { CaseV3, SceneGameSnapshot } from "../types/scene";
export function getSceneHint(mysteryCase:CaseV3,game:SceneGameSnapshot,level:1|2|3|4){
 const authored=mysteryCase.hintSteps.find(step=>step.level===level)??mysteryCase.hintSteps[0];
 if(level!==4||!authored.suspectId||!authored.cellId)return {step:authored,game:{...game,hintsUsed:game.hintsUsed+1}};
 if(game.placements[authored.suspectId])return {step:authored,game:{...game,hintsUsed:game.hintsUsed+1}};
 return {step:authored,game:{...game,placements:{...game.placements,[authored.suspectId]:authored.cellId},hintsUsed:game.hintsUsed+1}};
}
