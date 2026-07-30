import catsData from "./cats.json";
import type { CatProfile } from "../types/game";
import type { CaseV3, Constraint, LocalizedText, SceneArea, SceneCell, Suspect } from "../types/scene";
import { cellId } from "../types/scene";
const cats=catsData as CatProfile[];
const text=(en:string,zh:string,ja:string):LocalizedText=>({en,"zh-TW":zh,ja});
const areas:SceneArea[]=[
 {id:"west",name:text("West Room","西側房間","西の部屋"),closed:true,color:"#f7d9c4"},
 {id:"center",name:text("Main Hall","中央大廳","中央ホール"),closed:true,color:"#f8edcf"},
 {id:"east",name:text("East Room","東側房間","東の部屋"),closed:true,color:"#d9ead3"},
];
const makeSuspects=(count:number):Suspect[]=>cats.slice(0,count).map(cat=>({id:cat.id,name:text(cat.name,cat.name,cat.name),emoji:cat.emoji||"🐱",color:cat.themeColor,attributes:{color:cat.color,personality:[cat.personality.toLowerCase()]}}));
function makeCase(id:string,caseNumber:number,size:number,count:number,difficulty:CaseV3["difficulty"],title:LocalizedText,description:LocalizedText,solutionColumns:number[],sceneName:string):CaseV3{
 const suspects=makeSuspects(count),victimCell=cellId(size-1,0),solution=Object.fromEntries(suspects.map((suspect,index)=>[suspect.id,cellId(index,solutionColumns[index])]));
 const cells:SceneCell[]=[];
 for(let row=0;row<size;row++)for(let column=0;column<size;column++){
  const areaId=column<2?"west":column<size-2?"center":"east",wall=column===0&&row>0&&row<size-1;
  cells.push({row,column,tileType:wall?"wall":row===size-1&&column===0?"carpet":column===size-1?"shelf":column===0?"counter":"floor",areaId,walkable:!wall,objectIds:[],tags:[row===size-1&&column===0?"carpet":"floor"],...(row===size-1&&column===0?{victimId:"victim"}:{})});
 }
 const constraints:Constraint[]=suspects.flatMap((suspect,index)=>[
  {id:`${suspect.id}-row`,type:"inRow",suspectId:suspect.id,row:index,clue:text(`${suspect.name.en} was in row ${index+1}.`,`${suspect.name.en} 在第 ${index+1} 列。`,`${suspect.name.en}は${index+1}行目にいました。`)},
  {id:`${suspect.id}-column`,type:"inColumn",suspectId:suspect.id,column:solutionColumns[index],clue:text(`${suspect.name.en} was in column ${solutionColumns[index]+1}.`,`${suspect.name.en} 在第 ${solutionColumns[index]+1} 欄。`,`${suspect.name.en}は${solutionColumns[index]+1}列目にいました。`)},
 ]);
 const add=(constraint:Constraint)=>constraints.push(constraint);
 if(caseNumber>=2){
  add({id:"pair-diagonal",type:"besideSuspect",subjectId:"milo",otherId:"luna",diagonal:true,clue:text("Milo was diagonally beside Luna.","Milo 與 Luna 對角相鄰。","MiloはLunaの斜め隣でした。")});
  add({id:"pair-same-area",type:"sameArea",subjectId:"milo",otherId:"luna",clue:text("Milo and Luna shared a room.","Milo 與 Luna 在同一房間。","MiloとLunaは同じ部屋でした。")});
  add({id:"center-count",type:"areaOccupancy",areaId:"center",count:caseNumber===2?3:4,clue:text(`Exactly ${caseNumber===2?3:4} cats were in the main hall.`,`中央大廳正好有 ${caseNumber===2?3:4} 隻貓。`,`中央ホールには${caseNumber===2?3:4}匹いました。`)});
  add({id:"mimi-counter",type:"besideObject",suspectId:"mimi",objectType:"counter",clue:text("Mimi was beside the counter.","Mimi 在櫃台旁。","Mimiはカウンターの隣でした。")});
  add({id:"exclusive-rooms",type:"eitherOr",left:{id:"either-left",type:"inArea",suspectId:"mimi",areaId:"west",clue:text("Mimi west","Mimi 西側","Mimi 西側")},right:{id:"either-right",type:"inArea",suspectId:"coco",areaId:"west",clue:text("Coco west","Coco 西側","Coco 西側")},clue:text("Either Mimi was west or Coco was west, but not both.","Mimi 在西側或 Coco 在西側，但不可同時成立。","MimiかCocoのどちらか一方だけが西側にいました。")});
  add({id:"mimi-north-milo",type:"relativeDirection",subjectId:"mimi",otherId:"milo",direction:"north",clue:text("Mimi was farther north than Milo.","Mimi 比 Milo 更北。","MimiはMiloより北にいました。")});
 }
 if(caseNumber===3){
  add({id:"mimi-alone",type:"aloneInArea",suspectId:"mimi",clue:text("Mimi was alone in the west room.","Mimi 單獨在西側房間。","Mimiは西の部屋に一人でした。")});
  add({id:"luna-closer",type:"closerToVictim",subjectId:"luna",otherId:"milo",clue:text("Luna was closer to the victim than Milo.","Luna 比 Milo 更靠近受害者。","LunaはMiloより被害者の近くでした。")});
  add({id:"thoughtful-west",type:"attributeInArea",attribute:"personality",value:"thoughtful",areaId:"west",count:1,clue:text("Exactly one thoughtful cat was in the west room.","西側房間正好有一隻細心的貓。","西の部屋には思慮深い猫が1匹いました。")});
  add({id:"oreo-not-tiger-room",type:"sameArea",subjectId:"oreo",otherId:"tiger",negated:true,clue:text("Oreo was not in Tiger's room.","Oreo 不在 Tiger 的房間。","OreoはTigerと別の部屋でした。")});
 }
 return {id,version:3,caseNumber,title,description,difficulty,scene:{rows:size,columns:size,cells,areas,objects:[{id:"counter",type:"counter",cellId:cellId(0,0),name:text("Counter","櫃台","カウンター")},{id:"shelf",type:"shelf",cellId:cellId(size-1,size-1),name:text("Shelf","書架","棚")}],backgroundAsset:sceneName},suspects,victim:{id:"victim",name:text("Tuna","鮪魚","ツナ"),emoji:"🐟",cellId:victimCell},constraints,solution,culpritId:suspects[0].id,hintSteps:[{level:1,text:text("Start with the row clues.","先查看列位置線索。","行の手がかりから始めましょう。")},{level:2,text:text("Compare each cat's row and column.","比較每隻貓的列與欄。","猫ごとの行と列を比べましょう。")},{level:3,text:text("Mimi cannot be placed outside row 1.","Mimi 不可能在第一列以外。","Mimiは1行目以外には置けません。"),suspectId:"mimi"},{level:4,text:text("Mimi belongs in the marked west-room cell.","Mimi 位於西側房間的指定格。","Mimiは西の部屋の指定マスです。"),suspectId:"mimi",cellId:solution.mimi}],successText:text("Only Mimi shared the victim's closed room.","只有 Mimi 與受害者單獨位於同一封閉房間。","被害者と同じ閉じた部屋にいたのはMimiだけでした。"),unlockRequirement:caseNumber===1?{type:"default"}:{type:"completeCase",caseId:`case-${String(caseNumber-1).padStart(3,"0")}`},rewards:[{catId:suspects.at(-1)?.id}]};
}
export const casesV3:CaseV3[]=[
 makeCase("case-001",1,6,5,"easy",text("The Missing Tuna","消失的鮪魚","消えたツナ"),text("Place every cat in the Cat Café and discover who was alone with the tuna.","在貓咪咖啡館配置所有貓咪，找出誰與鮪魚單獨相處。","猫カフェに全員を配置し、ツナと二人きりだった猫を探そう。"),[1,2,3,4,5],"cat-cafe"),
 makeCase("case-002",2,7,6,"medium",text("The Midnight Pawprints","午夜貓掌印","真夜中の足あと"),text("Reconstruct where everyone stood inside the family house.","重建每隻貓在家庭住宅中的位置。","家の中でみんながいた場所を再現しよう。"),[1,3,2,4,6,5],"family-house"),
 makeCase("case-003",3,8,7,"hard",text("The Silent Library","寂靜圖書館","静かな図書館"),text("Arrange seven suspects among the library rooms.","在圖書館各區域配置七名嫌疑貓。","図書館の各部屋に7匹の容疑者を配置しよう。"),[1,3,2,5,4,7,6],"library"),
];
export const getCaseV3=(id:string)=>casesV3.find(item=>item.id===id);
