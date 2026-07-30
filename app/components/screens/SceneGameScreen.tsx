"use client";
import { useEffect, useState } from "react";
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
const cycle=(mark:CandidateMark):CandidateMark=>mark==="unknown"?"excluded":mark==="excluded"?"possible":"unknown";
export function SceneGameScreen({mysteryCase,game,settings,onChange,onSolved,onHome}:{mysteryCase:CaseV3;game:SceneGameSnapshot;settings:GameSettings;onChange:(game:SceneGameSnapshot)=>void;onSolved:(elapsed:number)=>void;onHome:()=>void}){
 const {i18n}=useTranslation(),language=normalizeLanguage(i18n.language),[message,setMessage]=useState(""),[tab,setTab]=useState<"scene"|"suspects"|"clues"|"notes">("scene"),[elapsed,setElapsed]=useState(0),viewport=useSceneViewport(mysteryCase.id);
 useEffect(()=>{const timer=setInterval(()=>setElapsed(Math.floor((Date.now()-game.startedAt)/1000)),1000);return()=>clearInterval(timer)},[game.startedAt]);
 const snapshot=()=>({placements:{...game.placements},candidateMatrix:structuredClone(game.candidateMatrix)});
 const commit=(next:SceneGameSnapshot)=>onChange({...next,history:[...game.history.slice(-39),snapshot()],future:[]});
 const withAssistance=(next:SceneGameSnapshot)=>settings.reasoningAssistance==="assisted"?{...next,candidateMatrix:applySafeExclusions(mysteryCase,next)}:next;
 const select=(id:string)=>onChange({...game,selectedSuspectId:game.selectedSuspectId===id?null:id});
 const place=(target:CellId,suspectId=game.selectedSuspectId)=>{
  if(!suspectId)return false;
  if(!placementObeysHardRules(mysteryCase,game.placements,suspectId,target)){setMessage(language==="zh-TW"?"此格違反配置規則。":language==="ja"?"このマスには配置できません。":"That cell breaks a placement rule.");return false}
  commit(withAssistance({...game,placements:{...game.placements,[suspectId]:target},selectedSuspectId:null}));setMessage("");return true;
 };
 const remove=(suspectId:string)=>{const placements={...game.placements};delete placements[suspectId];commit(withAssistance({...game,placements}))};
 const pointer=useScenePointerDrag({onDrop:(suspect,target)=>place(target,suspect),onReturn:remove,onCancel:()=>setMessage("")});
 const gestures=useSceneGestures({pan:(dx,dy)=>viewport.pan(dx,dy,{x:640,y:640},{x:640,y:640}),zoom:viewport.zoom});
 const mark=(suspectId:string,target:CellId)=>{const matrix=structuredClone(game.candidateMatrix);matrix[suspectId][target]=cycle(matrix[suspectId][target]);commit({...game,candidateMatrix:matrix})};
 const undo=()=>{const previous=game.history.at(-1);if(previous)onChange({...game,...previous,history:game.history.slice(0,-1),future:[snapshot(),...game.future]})};
 const redo=()=>{const next=game.future[0];if(next)onChange({...game,...next,history:[...game.history,snapshot()],future:game.future.slice(1)})};
 const check=()=>{if(Object.keys(game.placements).length<mysteryCase.suspects.length){setMessage(language==="zh-TW"?"尚有角色未放置。":language==="ja"?"未配置の猫がいます。":"Some cats are still unplaced.");return}const wrong=wrongPlacements(mysteryCase,game);if(wrong.length){onChange({...game,mistakes:game.mistakes+1});setMessage(`${wrong.length} ${language==="en"?"placements need another look.":"個位置需要重新檢查。"}`);return}if(isSceneSolved(mysteryCase,game))onSolved(elapsed)};
 const hint=()=>{const level=Math.min(4,(game.hintsUsed%4)+1) as 1|2|3|4,result=getSceneHint(mysteryCase,game,level),next=settings.reasoningAssistance==="assisted"?{...result.game,candidateMatrix:applySafeExclusions(mysteryCase,result.game)}:result.game;onChange(next);setMessage(result.step.text[language])};
 const tray=mysteryCase.suspects.filter(s=>!game.placements[s.id]);
 return <main className={`scene-game screen ${pointer.drag?.dragging?"is-dragging":""}`}>
  <div className="case-toolbar"><button onClick={onHome}><Home/> Save & Home</button><span>{mysteryCase.title[language]}</span><div><b>{Math.floor(elapsed/60)}:{String(elapsed%60).padStart(2,"0")}</b><small>{game.mistakes} ✕ · {game.hintsUsed} 💡</small></div></div>
  <nav className="scene-tabs">{(["scene","suspects","clues","notes"] as const).map(value=><button className={tab===value?"active":""} onClick={()=>setTab(value)} key={value}>{value}</button>)}</nav>
  <div className="scene-layout">
   <aside className={`scene-sidebar suspects-side ${tab==="suspects"?"mobile-active":""}`} data-suspect-tray>{mysteryCase.suspects.map(s=><button {...pointer.handlersFor(s.id)} className={`${game.selectedSuspectId===s.id?"selected":""} ${game.placements[s.id]?"placed":""}`} key={s.id} onClick={()=>select(s.id)}><span>{s.emoji}</span><b>{s.name[language]}</b><small>{game.placements[s.id]??"Unplaced"}</small></button>)}</aside>
   <section {...gestures} className={`scene-board-wrap ${tab==="scene"?"mobile-active":""}`} onWheel={event=>{event.preventDefault();viewport.zoom(event.deltaY<0?.1:-.1,{x:event.nativeEvent.offsetX,y:event.nativeEvent.offsetY})}}>
    <div className="view-controls"><button aria-label="Zoom Out" onClick={()=>viewport.zoom(-.15)}><Minus/></button><button onClick={viewport.reset}>Reset View</button><button aria-label="Zoom In" onClick={()=>viewport.zoom(.15)}><Plus/></button></div>
    <div className="scene-transform" style={{transform:`translate(${viewport.view.x}px,${viewport.view.y}px) scale(${viewport.view.scale})`}}><div className="scene-board" style={{gridTemplateColumns:`repeat(${mysteryCase.scene.columns},1fr)`}}>{mysteryCase.scene.cells.map(cell=>{const id=cellId(cell.row,cell.column),occupant=mysteryCase.suspects.find(s=>game.placements[s.id]===id),markValue=game.selectedSuspectId?game.candidateMatrix[game.selectedSuspectId]?.[id]:"unknown",legal=game.selectedSuspectId?placementObeysHardRules(mysteryCase,game.placements,game.selectedSuspectId,id):true;return <button data-scene-cell={id} {...(occupant?pointer.handlersFor(occupant.id):{})} key={id} aria-label={id} onClick={()=>occupant?select(occupant.id):place(id)} onContextMenu={event=>{event.preventDefault();if(game.selectedSuspectId)mark(game.selectedSuspectId,id)}} className={`scene-cell tile-${cell.tileType} ${cell.walkable?"walkable":"blocked"} ${markValue} ${game.selectedSuspectId?(legal?"legal":"illegal"):""}`}><small>{cell.areaId}</small>{cell.victimId&&<span className="victim">🐟</span>}{occupant&&<span className="cat-token" style={{background:occupant.color}}>{occupant.emoji}</span>}</button>})}</div></div><p className="scene-message">{message}</p>
   </section>
   <aside className={`scene-sidebar clues-side ${tab==="clues"||tab==="notes"?"mobile-active":""}`}><h2><PawPrint/> Clues</h2>{mysteryCase.constraints.map(item=><article key={item.id}>{item.clue[language]}</article>)}</aside>
  </div>
  <footer className="scene-tools" data-suspect-tray><div>{tray.map(s=><button {...pointer.handlersFor(s.id)} key={s.id} onClick={()=>select(s.id)}>{s.emoji} {s.name[language]}</button>)}</div><button onClick={undo} disabled={!game.history.length}><Undo2/> Undo</button><button onClick={redo} disabled={!game.future.length}><Redo2/> Redo</button><button onClick={()=>commit({...game,placements:{}})}><RotateCcw/> Clear</button><button onClick={hint}><Lightbulb/> Hint</button><button className="check-placement" onClick={check}><Check/> Check Placements</button></footer>
  {pointer.drag?.dragging&&<div className="drag-preview" style={{left:pointer.drag.x,top:pointer.drag.y}}>{mysteryCase.suspects.find(s=>s.id===pointer.drag?.suspectId)?.emoji}</div>}
 </main>
}
