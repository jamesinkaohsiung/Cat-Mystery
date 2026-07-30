"use client";
import { useEffect, useState } from "react";
import { Check, Home, Lightbulb, PawPrint, Redo2, RotateCcw, Undo2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { getSceneHint } from "../../engine/hintEngine";
import { isSceneSolved, wrongPlacements } from "../../engine/sceneGame";
import { placementObeysHardRules } from "../../engine/sceneConstraints";
import type { CandidateMark, CaseV3, CellId, SceneGameSnapshot } from "../../types/scene";
import { cellId } from "../../types/scene";
import { normalizeLanguage } from "../../i18n/languages";
import type { GameSettings } from "../../types/game";
const cycle=(mark:CandidateMark):CandidateMark=>mark==="unknown"?"excluded":mark==="excluded"?"possible":"unknown";
export function SceneGameScreen({mysteryCase,game,settings,onChange,onSolved,onHome}:{mysteryCase:CaseV3;game:SceneGameSnapshot;settings:GameSettings;onChange:(game:SceneGameSnapshot)=>void;onSolved:(elapsed:number)=>void;onHome:()=>void}){
 void settings;
 const {i18n}=useTranslation(),language=normalizeLanguage(i18n.language),[message,setMessage]=useState(""),[tab,setTab]=useState<"scene"|"suspects"|"clues"|"notes">("scene"),[elapsed,setElapsed]=useState(0);
 useEffect(()=>{const timer=setInterval(()=>setElapsed(Math.floor((Date.now()-game.startedAt)/1000)),1000);return()=>clearInterval(timer)},[game.startedAt]);
 const snapshot=()=>({placements:{...game.placements},candidateMatrix:structuredClone(game.candidateMatrix)});
 const commit=(next:SceneGameSnapshot)=>onChange({...next,history:[...game.history.slice(-39),snapshot()],future:[]});
 const select=(id:string)=>onChange({...game,selectedSuspectId:game.selectedSuspectId===id?null:id});
 const place=(target:CellId)=>{const suspect=game.selectedSuspectId;if(!suspect)return;if(!placementObeysHardRules(mysteryCase,game.placements,suspect,target)){setMessage(language==="zh-TW"?"此格違反列、欄或站立規則。":language==="ja"?"このマスには配置できません。":"That cell breaks a placement rule.");return}commit({...game,placements:{...game.placements,[suspect]:target},selectedSuspectId:null});setMessage("")};
 const mark=(suspectId:string,target:CellId)=>{const matrix=structuredClone(game.candidateMatrix);matrix[suspectId][target]=cycle(matrix[suspectId][target]);commit({...game,candidateMatrix:matrix})};
 const undo=()=>{const previous=game.history.at(-1);if(previous)onChange({...game,...previous,history:game.history.slice(0,-1),future:[snapshot(),...game.future]})};
 const redo=()=>{const next=game.future[0];if(next)onChange({...game,...next,history:[...game.history,snapshot()],future:game.future.slice(1)})};
 const check=()=>{if(Object.keys(game.placements).length<mysteryCase.suspects.length){setMessage(language==="zh-TW"?"尚有角色未放置。":language==="ja"?"まだ配置していない猫がいます。":"Some cats are still unplaced.");return}const wrong=wrongPlacements(mysteryCase,game);if(wrong.length){onChange({...game,mistakes:game.mistakes+1});setMessage(language==="zh-TW"?`有 ${wrong.length} 隻貓位置不正確。`:language==="ja"?`${wrong.length}匹の位置が違います。`:`${wrong.length} placements need another look.`);return}if(isSceneSolved(mysteryCase,game))onSolved(elapsed)};
 const hint=()=>{const level=Math.min(4,(game.hintsUsed%4)+1) as 1|2|3|4,result=getSceneHint(mysteryCase,game,level);onChange(result.game);setMessage(result.step.text[language])};
 return <main className="scene-game screen"><div className="case-toolbar"><button onClick={onHome}><Home/> {language==="zh-TW"?"儲存並回首頁":language==="ja"?"保存してホームへ":"Save & Home"}</button><span>{mysteryCase.title[language]}</span><div><b>{Math.floor(elapsed/60)}:{String(elapsed%60).padStart(2,"0")}</b><small>{game.mistakes} ✕ · {game.hintsUsed} 💡</small></div></div>
 <nav className="scene-tabs">{(["scene","suspects","clues","notes"] as const).map(value=><button className={tab===value?"active":""} onClick={()=>setTab(value)} key={value}>{value}</button>)}</nav><div className="scene-layout">
 <aside className={`scene-sidebar suspects-side ${tab==="suspects"?"mobile-active":""}`}><h2><PawPrint/> Suspects</h2>{mysteryCase.suspects.map(s=><button className={`${game.selectedSuspectId===s.id?"selected":""} ${game.placements[s.id]?"placed":""}`} key={s.id} onClick={()=>select(s.id)}><span>{s.emoji}</span><b>{s.name[language]}</b><small>{game.placements[s.id]??"Unplaced"}</small></button>)}</aside>
 <section className={`scene-board-wrap ${tab==="scene"?"mobile-active":""}`}><div className="scene-board" style={{gridTemplateColumns:`repeat(${mysteryCase.scene.columns},1fr)`}}>{mysteryCase.scene.cells.map(cell=>{const id=cellId(cell.row,cell.column),occupant=mysteryCase.suspects.find(s=>game.placements[s.id]===id),markValue=game.selectedSuspectId?game.candidateMatrix[game.selectedSuspectId]?.[id]:"unknown";return <button key={id} aria-label={id} onClick={()=>occupant?select(occupant.id):place(id)} onContextMenu={event=>{event.preventDefault();if(game.selectedSuspectId)mark(game.selectedSuspectId,id)}} className={`scene-cell tile-${cell.tileType} ${cell.walkable?"walkable":"blocked"} ${markValue}`}><small>{cell.areaId}</small>{cell.victimId&&<span className="victim">🐟</span>}{occupant&&<span className="cat-token" style={{background:occupant.color}}>{occupant.emoji}</span>}{cell.tileType==="wall"&&<span>🧱</span>}{cell.tileType==="shelf"&&<span>📚</span>}{cell.tileType==="counter"&&<span>🧁</span>}</button>})}</div><p className="scene-message">{message}</p></section>
 <aside className={`scene-sidebar clues-side ${tab==="clues"||tab==="notes"?"mobile-active":""}`}><h2>Clues</h2>{mysteryCase.constraints.map(item=><article key={item.id}>{item.clue[language]}</article>)}<div className="case-rule"><b>Case rule</b><p>Place every cat. The culprit is the only suspect alone with the victim in a closed area.</p></div></aside></div>
 <footer className="scene-tools"><div>{mysteryCase.suspects.filter(s=>!game.placements[s.id]).map(s=><button key={s.id} onClick={()=>select(s.id)}>{s.emoji} {s.name[language]}</button>)}</div><button onClick={undo} disabled={!game.history.length}><Undo2/> Undo</button><button onClick={redo} disabled={!game.future.length}><Redo2/> Redo</button><button onClick={()=>commit({...game,placements:{}})}><RotateCcw/> Clear</button><button onClick={hint}><Lightbulb/> Hint</button><button className="check-placement" onClick={check}><Check/> Check Placements</button></footer></main>
}
