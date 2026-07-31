"use client";
import { useEffect, useState } from "react";
import { LocalImage as Image } from "../ui/LocalImage";
import { Check, Home, Lightbulb, Minus, PawPrint, Plus, Redo2, RotateCcw, Undo2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { getSceneHint } from "../../engine/hintEngine";
import { applySafeExclusions } from "../../engine/reasoningAssistance";
import { isSceneSolved, wrongPlacements } from "../../engine/sceneGame";
import { placementObeysHardRules } from "../../engine/sceneConstraints";
import { useScenePointerDrag } from "../../hooks/useScenePointerDrag";
import { useSceneViewport } from "../../hooks/useSceneViewport";
import { useSceneGestures } from "../../hooks/useSceneGestures";
import { normalizeLanguage } from "../../i18n/languages";
import type { GameSettings } from "../../types/game";
import type { CandidateMark, CaseV3, CellId, SceneGameSnapshot } from "../../types/scene";
import { cellId } from "../../types/scene";
import { playTone } from "../../lib/sound";
import { constraintReferences } from "../../lib/constraintReferences";

const cycle=(mark:CandidateMark):CandidateMark=>mark==="unknown"?"excluded":mark==="excluded"?"possible":"unknown";
const clueKind=(type:string)=>type==="relativeDirection"?"Relationship":type==="onTag"||type==="besideObject"?"Scene detail":type.includes("Area")||type==="areaOccupancy"?"Room":type==="closerToVictim"?"Distance":type==="eitherOr"?"Either / Or":type==="sameArea"?"Relationship":"Evidence";

export function SceneGameScreen({mysteryCase,game,settings,onChange,onSolved,onHome}:{mysteryCase:CaseV3;game:SceneGameSnapshot;settings:GameSettings;onChange:(game:SceneGameSnapshot)=>void;onSolved:(elapsed:number)=>void;onHome:()=>void}){
 const {i18n}=useTranslation(),language=normalizeLanguage(i18n.language),[message,setMessage]=useState(""),[activeClueId,setActiveClueId]=useState<string|null>(null),[sceneImageFailed,setSceneImageFailed]=useState(!mysteryCase.scene.backgroundAsset),[tab,setTab]=useState<"scene"|"suspects"|"clues"|"notes">("scene"),[elapsed,setElapsed]=useState(0),viewport=useSceneViewport(mysteryCase.id);
 useEffect(()=>{const timer=setInterval(()=>setElapsed(Math.floor((Date.now()-game.startedAt)/1000)),1000);return()=>clearInterval(timer)},[game.startedAt]);
 useEffect(()=>{if(!mysteryCase.scene.backgroundAsset)return;const image=new window.Image();image.onload=()=>setSceneImageFailed(false);image.onerror=()=>setSceneImageFailed(true);image.src=mysteryCase.scene.backgroundAsset},[mysteryCase.id,mysteryCase.scene.backgroundAsset]);
 const snapshot=()=>({placements:{...game.placements},candidateMatrix:structuredClone(game.candidateMatrix)});
 const commit=(next:SceneGameSnapshot)=>onChange({...next,history:[...game.history.slice(-39),snapshot()],future:[]});
 const withAssistance=(next:SceneGameSnapshot)=>settings.reasoningAssistance==="assisted"?{...next,candidateMatrix:applySafeExclusions(mysteryCase,next)}:next;
 const sound=(cue:Parameters<typeof playTone>[0])=>settings.sound&&playTone(cue);
 const select=(id:string)=>{sound("tap");onChange({...game,selectedSuspectId:game.selectedSuspectId===id?null:id})};
 const place=(target:CellId,suspectId=game.selectedSuspectId)=>{
  if(!suspectId)return false;
  if(!placementObeysHardRules(mysteryCase,game.placements,suspectId,target)){sound("error");setMessage(language==="zh-TW"?"這個位置不符合案件規則。":language==="ja"?"この場所は配置ルールに合いません。":"That spot breaks a placement rule.");return false}
  sound("place");commit(withAssistance({...game,placements:{...game.placements,[suspectId]:target},selectedSuspectId:null}));setMessage("");return true;
 };
 const remove=(suspectId:string)=>{const placements={...game.placements};delete placements[suspectId];const suspect=mysteryCase.suspects.find(item=>item.id===suspectId);sound("remove");commit(withAssistance({...game,placements}));setMessage(language==="zh-TW"?`${suspect?.name[language]??suspectId} 已撤回。`:language==="ja"?`${suspect?.name[language]??suspectId} を戻しました。`:`${suspect?.name[language]??suspectId} returned to the suspect tray.`)};
 const pointer=useScenePointerDrag({onDrop:(suspect,target)=>place(target,suspect),onReturn:remove,onCancel:()=>setMessage("")});
 const gestures=useSceneGestures({pan:(dx,dy)=>viewport.pan(dx,dy,{x:640,y:640},{x:640,y:640}),zoom:viewport.zoom});
 const mark=(suspectId:string,target:CellId)=>{const matrix=structuredClone(game.candidateMatrix);matrix[suspectId][target]=cycle(matrix[suspectId][target]);commit({...game,candidateMatrix:matrix})};
 const undo=()=>{const previous=game.history.at(-1);if(previous)onChange({...game,...previous,history:game.history.slice(0,-1),future:[snapshot(),...game.future]})};
 const redo=()=>{const next=game.future[0];if(next)onChange({...game,...next,history:[...game.history,snapshot()],future:game.future.slice(1)})};
 const check=()=>{if(Object.keys(game.placements).length<mysteryCase.suspects.length){sound("error");setMessage(language==="zh-TW"?"還有動物尚未放入場景。":language==="ja"?"まだ配置されていない動物がいます。":"Some animals are still unplaced.");return}const wrong=wrongPlacements(mysteryCase,game);if(wrong.length){sound("error");onChange({...game,mistakes:game.mistakes+1});setMessage(language==="zh-TW"?"有些路線與證詞不符，再檢查一次。":language==="ja"?"証言と合わない経路があります。":"Some routes conflict with the evidence. Take another look.");return}if(isSceneSolved(mysteryCase,game)){sound("complete");onSolved(elapsed)}};
 const hint=()=>{const level=Math.min(4,(game.hintsUsed%4)+1) as 1|2|3|4,result=getSceneHint(mysteryCase,game,level),next=settings.reasoningAssistance==="assisted"?{...result.game,candidateMatrix:applySafeExclusions(mysteryCase,result.game)}:result.game;sound("hint");onChange(next);setMessage(result.step.text[language])};
 const tray=mysteryCase.suspects.filter(s=>!game.placements[s.id]);
 const activeConstraint=mysteryCase.constraints.find(item=>item.id===activeClueId);
 const activeReferences=activeConstraint?constraintReferences(activeConstraint):null;
 const chooseSuspect=(id:string)=>game.placements[id]?remove(id):select(id);
 return <main className={`scene-game screen ${pointer.drag?.dragging?"is-dragging":""}`}>
  <div className="case-toolbar"><button onClick={onHome}><Home/> Save & Home</button><span>CASE {String(mysteryCase.caseNumber).padStart(3,"0")} · {mysteryCase.title[language]}</span><div><b>{Math.floor(elapsed/60)}:{String(elapsed%60).padStart(2,"0")}</b><small>{game.mistakes} mistakes · {game.hintsUsed} hints</small></div></div>
  <nav className="scene-tabs">{(["scene","suspects","clues","notes"] as const).map(value=><button className={tab===value?"active":""} onClick={()=>setTab(value)} key={value}>{value}</button>)}</nav>
  <div className="scene-layout">
   <aside className={`scene-sidebar suspects-side ${tab==="suspects"?"mobile-active":""}`} data-suspect-tray><h2><PawPrint/> Suspects</h2>{mysteryCase.suspects.map(s=><button {...pointer.handlersFor(s.id)} className={`${game.selectedSuspectId===s.id?"selected":""} ${game.placements[s.id]?"placed":""} ${activeReferences?.suspectIds.has(s.id)?"clue-related":activeReferences?"clue-muted":""}`} key={s.id} onClick={()=>chooseSuspect(s.id)} aria-label={game.placements[s.id]?`Remove ${s.name[language]}`:`Select ${s.name[language]}`}>{s.portrait?<Image src={s.portrait} width={48} height={48} alt=""/>:<span>{s.emoji}</span>}<b>{s.name[language]}</b><small>{game.placements[s.id]?"Tap to remove":"Unplaced"}</small>{game.placements[s.id]&&<i className="remove-cat" aria-hidden>×</i>}</button>)}</aside>
   <section {...gestures} className={`scene-board-wrap ${tab==="scene"?"mobile-active":""}`} onWheel={event=>{if(!event.ctrlKey)return;event.preventDefault();viewport.zoom(event.deltaY<0?.1:-.1,{x:event.nativeEvent.offsetX,y:event.nativeEvent.offsetY})}}>
    <div className="view-controls"><button aria-label="Zoom Out" onClick={()=>viewport.zoom(-.15)}><Minus/></button><button onClick={viewport.reset}>Reset View</button><button aria-label="Zoom In" onClick={()=>viewport.zoom(.15)}><Plus/></button></div>
    <p className="scene-rule"><PawPrint/> Each animal used a different horizontal and vertical route.</p>
    <div className="scene-area-legend" aria-label="Scene areas">{mysteryCase.scene.areas.map(area=><span key={area.id}><i style={{backgroundColor:area.color}}/>{area.name[language]}</span>)}</div>
    <div className="scene-transform" style={{transform:`translate(${viewport.view.x}px,${viewport.view.y}px) scale(${viewport.view.scale})`}}><div data-scene-fallback={sceneImageFailed||!mysteryCase.scene.backgroundAsset?"true":"false"} className={`scene-board ${sceneImageFailed||!mysteryCase.scene.backgroundAsset?"art-fallback":""}`} style={{gridTemplateColumns:`repeat(${mysteryCase.scene.columns},minmax(0,1fr))`,gridTemplateRows:`repeat(${mysteryCase.scene.rows},minmax(0,1fr))`,backgroundImage:sceneImageFailed?undefined:`url(${mysteryCase.scene.backgroundAsset})`}}>{mysteryCase.scene.cells.map(cell=>{const id=cellId(cell.row,cell.column),occupant=mysteryCase.suspects.find(s=>game.placements[s.id]===id),markValue=game.selectedSuspectId?game.candidateMatrix[game.selectedSuspectId]?.[id]:"unknown",legal=game.selectedSuspectId?placementObeysHardRules(mysteryCase,game.placements,game.selectedSuspectId,id):true,objects=mysteryCase.scene.objects.filter(object=>object.cellId===id),objectRelated=objects.some(object=>activeReferences?.objectTypes.has(object.type)),areaRelated=Boolean(cell.areaId&&activeReferences?.areaIds.has(cell.areaId)),clueRelated=objectRelated||areaRelated;return <button data-scene-cell={id} {...(occupant?pointer.handlersFor(occupant.id):{})} key={id} aria-label={occupant?`Remove ${occupant.name[language]}`:id} onClick={()=>occupant?remove(occupant.id):place(id)} onContextMenu={event=>{event.preventDefault();if(game.selectedSuspectId)mark(game.selectedSuspectId,id)}} className={`scene-cell tile-${cell.tileType} ${cell.walkable?"walkable":"blocked"} ${markValue} ${game.selectedSuspectId?(legal?"legal":"illegal"):""} ${clueRelated?"clue-related":activeReferences&&(activeReferences.areaIds.size||activeReferences.objectTypes.size)?"clue-muted":""}`} title={cell.areaId??undefined}><span className="scene-object-layer">{objects.map(object=><span className={`scene-object ${objectRelated?"active":""}`} data-scene-object={object.id} title={object.name[language]} key={object.id}><b>{object.name[language]}</b></span>)}</span>{cell.victimId&&<span className="victim"><b>{mysteryCase.victim.emoji}</b><small>{mysteryCase.victim.name[language]}</small></span>}{occupant&&<span className="cat-token" style={{borderColor:occupant.color}}>{occupant.portrait?<Image src={occupant.portrait} width={96} height={96} alt={occupant.name[language]}/>:occupant.emoji}</span>}</button>})}</div></div><p className="scene-message" aria-live="polite">{message}</p>
   </section>
   <aside className={`scene-sidebar clues-side ${tab==="clues"||tab==="notes"?"mobile-active":""}`}><h2><PawPrint/> Evidence</h2><p className="clue-intro">Cross-check every witness statement. “Beside” means one step up, down, left, or right—never diagonal. Distance uses the same step count.</p>{mysteryCase.constraints.map((item,index)=><article role="button" tabIndex={0} aria-pressed={activeClueId===item.id} className={activeClueId===item.id?"active":""} onMouseEnter={()=>setActiveClueId(item.id)} onMouseLeave={()=>setActiveClueId(current=>current===item.id?null:current)} onFocus={()=>setActiveClueId(item.id)} onBlur={()=>setActiveClueId(current=>current===item.id?null:current)} onClick={()=>setActiveClueId(current=>current===item.id?null:item.id)} onKeyDown={event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();setActiveClueId(current=>current===item.id?null:item.id)}}} key={item.id}><span>{index+1}</span><div><small>{clueKind(item.type)}</small>{item.clue[language]}</div></article>)}</aside>
  </div>
  <footer className="scene-tools" data-suspect-tray><div>{tray.map(s=><button {...pointer.handlersFor(s.id)} aria-label={`Select ${s.name[language]}`} title={s.name[language]} key={s.id} onClick={()=>select(s.id)}>{s.portrait?<Image src={s.portrait} width={26} height={26} alt=""/>:s.emoji}</button>)}</div><button onClick={undo} disabled={!game.history.length}><Undo2/> Undo</button><button onClick={redo} disabled={!game.future.length}><Redo2/> Redo</button><button onClick={()=>commit({...game,placements:{}})}><RotateCcw/> Clear</button><button onClick={hint}><Lightbulb/> Hint</button><button className="check-placement" onClick={check}><Check/> Check Placements</button></footer>
  {pointer.drag?.dragging&&<div className="drag-preview" style={{left:pointer.drag.x,top:pointer.drag.y}}>{mysteryCase.suspects.find(s=>s.id===pointer.drag?.suspectId)?.emoji}</div>}
 </main>
}
