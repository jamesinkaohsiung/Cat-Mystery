import type { Difficulty, UnlockRequirement } from "./game";

export type LocalizedText={en:string;"zh-TW":string;ja:string};
export type CellId=`r${number}c${number}`;
export type CandidateMark="unknown"|"possible"|"excluded"|"placed";
export type SceneCell={row:number;column:number;tileType:string;areaId:string|null;walkable:boolean;objectIds:string[];tags:string[];victimId?:string};
export type SceneArea={id:string;name:LocalizedText;closed:boolean;color:string};
export type SceneObject={id:string;type:string;cellId:CellId;name:LocalizedText};
export type SceneModel={rows:number;columns:number;cells:SceneCell[];areas:SceneArea[];objects:SceneObject[];backgroundAsset?:string};
export type Suspect={id:string;name:LocalizedText;emoji:string;portrait?:string;color:string;attributes:{species?:string;gender?:string;color?:string;occupation?:string;accessory?:string;personality?:string[]}};
export type Victim={id:string;name:LocalizedText;emoji:string;cellId:CellId};
type ConstraintBase={id:string;clue:LocalizedText};
export type Constraint=
 | ConstraintBase&{type:"inArea";suspectId:string;areaId:string}
 | ConstraintBase&{type:"notInArea";suspectId:string;areaId:string}
 | ConstraintBase&{type:"inRow";suspectId:string;row:number}
 | ConstraintBase&{type:"inColumn";suspectId:string;column:number}
 | ConstraintBase&{type:"onTag";suspectId:string;tag:string}
 | ConstraintBase&{type:"besideObject";suspectId:string;objectType:string;diagonal?:boolean}
 | ConstraintBase&{type:"relativeDirection";subjectId:string;otherId:string;direction:"north"|"south"|"east"|"west";distance?:number}
 | ConstraintBase&{type:"besideSuspect";subjectId:string;otherId:string;diagonal?:boolean;negated?:boolean}
 | ConstraintBase&{type:"sameArea";subjectId:string;otherId:string;negated?:boolean}
 | ConstraintBase&{type:"aloneInArea";suspectId:string}
 | ConstraintBase&{type:"areaOccupancy";areaId:string;count:number}
 | ConstraintBase&{type:"closerToVictim";subjectId:string;otherId:string}
 | ConstraintBase&{type:"eitherOr";left:Constraint;right:Constraint}
 | ConstraintBase&{type:"attributeInArea";attribute:keyof Suspect["attributes"];value:string;areaId:string;count?:number;negated?:boolean};
export type HintStep={level:1|2|3|4;text:LocalizedText;suspectId?:string;cellId?:CellId};
export type CaseV3={id:string;version:3;caseNumber:number;title:LocalizedText;description:LocalizedText;difficulty:Difficulty;scene:SceneModel;suspects:Suspect[];victim:Victim;constraints:Constraint[];solution:Record<string,CellId>;culpritId:string;hintSteps:HintStep[];successText:LocalizedText;unlockRequirement:UnlockRequirement;rewards:{catId?:string;story?:string}[]};
export type PlacementState=Record<string,CellId>;
export type CandidateMatrix=Record<string,Record<CellId,CandidateMark>>;
export type SceneGameSnapshot={version:3;caseId:string;placements:PlacementState;candidateMatrix:CandidateMatrix;selectedSuspectId:string|null;history:{placements:PlacementState;candidateMatrix:CandidateMatrix}[];future:{placements:PlacementState;candidateMatrix:CandidateMatrix}[];startedAt:number;mistakes:number;hintsUsed:number};
export const cellId=(row:number,column:number):CellId=>`r${row}c${column}`;
