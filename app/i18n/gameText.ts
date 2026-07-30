import type { TFunction } from "i18next";
import type { CatProfile, Entity, MysteryCase } from "../types/game";

export const caseText=(t:TFunction,item:MysteryCase,field:"title"|"subtitle"|"introText"|"successText"|"failureText")=>t(`case.${item.id}.${field==="introText"?"intro":field==="successText"?"success":field==="failureText"?"failure":field}`,{defaultValue:item[field]});
export const catText=(t:TFunction,cat:CatProfile,field:"name"|"nickname"|"description"|"personality"|"favoriteFood"|"hobby")=>t(`cat.${cat.id}.${field==="favoriteFood"?"food":field}`,{defaultValue:cat[field]});
export const entityName=(t:TFunction,kind:"location"|"item",entity:Entity)=>t(`${kind}.${entity.id}`,{defaultValue:entity.name});
