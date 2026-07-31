"use client";
import { useEffect, useState, type CSSProperties } from "react";
import { LocalImage as Image } from "./ui/LocalImage";
import { ChevronRight, LockKeyhole, PawPrint, Star } from "lucide-react";
import { useTranslation } from "react-i18next";
import { calculateStars } from "../engine/caseEngine";
import { createSceneGame } from "../engine/sceneGame";
import { casesV3, getCaseV3 } from "../data/casesV3";
import { loadSave, saveProgress } from "../services/storageService";
import type { CaseCompletion, Difficulty, GameSettings, SaveData } from "../types/game";
import type { CaseV3, SceneGameSnapshot } from "../types/scene";
import i18n,{i18nReady} from "../i18n";
import { normalizeLanguage } from "../i18n/languages";
import { GameHeader } from "./layout/GameHeader";
import { HomeScreen } from "./screens/HomeScreen";
import { NewGameScreen } from "./screens/NewGameScreen";
import { CollectionScreen } from "./screens/CollectionScreen";
import { SettingsScreen } from "./screens/SettingsScreen";
import { CreditsScreen } from "./screens/CreditsScreen";
import { SceneGameScreen } from "./screens/SceneGameScreen";

type Screen="home"|"new"|"cases"|"intro"|"game"|"complete"|"collection"|"settings"|"credits";
export default function AppShell(){
 const {t}=useTranslation(),[save,setSave]=useState<SaveData|null>(null),[screen,setScreen]=useState<Screen>("home"),[selectedId,setSelectedId]=useState("case-001"),[completion,setCompletion]=useState<CaseCompletion|null>(null);
 useEffect(()=>{queueMicrotask(()=>void(async()=>{await i18nReady;const loaded=loadSave(),language=normalizeLanguage(loaded.settings.language);await i18n.changeLanguage(language);setSave({...loaded,settings:{...loaded.settings,language}});if(loaded.activeSceneGame&&loaded.activeCaseId){setSelectedId(loaded.activeCaseId);setScreen("game")}})())},[]);
 useEffect(()=>{if(save)saveProgress(save)},[save]);
 if(!save)return <div className="loading">🐾 {t("loading.opening")}</div>;
 const language=normalizeLanguage(i18n.language),selected=getCaseV3(selectedId)??casesV3[0],completed=Object.keys(save.completedCases);
 const unlocked=(item:CaseV3)=>item.caseNumber===1||completed.includes(`case-${String(item.caseNumber-1).padStart(3,"0")}`);
 const update=(next:SaveData)=>setSave(next),home=()=>setScreen("home"),settings=(value:GameSettings)=>update({...save,settings:value});
 const start=(item:CaseV3,difficulty?:Difficulty)=>{if(!unlocked(item))return;const configured={...item,difficulty:difficulty??item.difficulty},game=createSceneGame(configured);setSelectedId(item.id);update({...save,activeCaseId:item.id,activeGame:null,activeSceneGame:game});setScreen("game")};
 const choose=(difficulty:Difficulty)=>start(casesV3.find(item=>unlocked(item)&&item.difficulty===difficulty)??casesV3.find(unlocked)!,difficulty);
 const continueGame=()=>{const item=save.activeCaseId&&getCaseV3(save.activeCaseId);if(item&&save.activeSceneGame&&unlocked(item)){setSelectedId(item.id);setScreen("game")}else update({...save,activeCaseId:null,activeSceneGame:null})};
 const changeGame=(game:SceneGameSnapshot)=>update({...save,activeCaseId:game.caseId,activeSceneGame:game});
 const solve=(elapsed:number)=>{if(!save.activeSceneGame)return;const result:CaseCompletion={completedAt:new Date().toISOString(),timeSeconds:elapsed,mistakes:save.activeSceneGame.mistakes,hintsUsed:save.activeSceneGame.hintsUsed,stars:calculateStars(selected.difficulty,elapsed,save.activeSceneGame.mistakes,save.activeSceneGame.hintsUsed)};setCompletion(result);update({...save,activeCaseId:null,activeSceneGame:null,completedCases:{...save.completedCases,[selected.id]:result},caseBestTimes:{...save.caseBestTimes,[selected.id]:Math.min(save.caseBestTimes[selected.id]??Infinity,elapsed)},caseBestStars:{...save.caseBestStars,[selected.id]:Math.max(save.caseBestStars[selected.id]??0,result.stars)},unlockedCats:[...new Set([...save.unlockedCats,...selected.rewards.map(r=>r.catId).filter(Boolean) as string[]])]});setScreen("complete")};
 return <div className={`app-shell ${save.settings.animations?"":"reduce-motion"}`}><GameHeader settings={save.settings} onHome={screen==="home"?undefined:home} onToggleSound={()=>settings({...save.settings,sound:!save.settings.sound})}/>
 {screen==="home"&&<HomeScreen save={{...save,activeGame:save.activeSceneGame?({} as never):null}} onContinue={continueGame} onNewGame={()=>setScreen("new")} onCases={()=>setScreen("cases")} onCollection={()=>setScreen("collection")} onSettings={()=>setScreen("settings")} onCredits={()=>setScreen("credits")}/>}
 {screen==="new"&&<NewGameScreen onChoose={choose}/>}
 {screen==="cases"&&<main className="screen content-screen"><div className="screen-heading"><span className="kicker"><PawPrint/>Case archive</span><h1>Scene Mysteries</h1><p>Read the room, rebuild every route, and expose the decisive clue.</p></div><div className="case-grid">{[...casesV3,...Array.from({length:7},()=>null)].map((item,index)=>item?<button className="case-card" disabled={!unlocked(item)} onClick={()=>{setSelectedId(item.id);setScreen("intro")}} key={item.id}><div className="case-number">CASE {String(item.caseNumber).padStart(3,"0")}</div><div className="case-scene-thumb" style={{backgroundImage:`url(${item.scene.backgroundAsset})`}}/><h2>{item.title[language]}</h2><p>{item.description[language]}</p>{!unlocked(item)&&<LockKeyhole/>}</button>:<button className="case-card" disabled key={index}><div className="case-number">CASE {String(index+1).padStart(3,"0")}</div><h2>Coming Soon</h2><LockKeyhole/></button>)}</div></main>}
 {screen==="intro"&&<main className="screen intro-screen"><section className="intro-card"><div className="intro-art scene-intro-art" style={{backgroundImage:`url(${selected.scene.backgroundAsset})`}}><div className="intro-victim">{selected.victim.emoji}<small>{selected.victim.name[language]}</small></div></div><div className="intro-copy"><span className="kicker"><PawPrint/>Case {String(selected.caseNumber).padStart(3,"0")}</span><h1>{selected.title[language]}</h1><p>{selected.description[language]}</p><div className="intro-info"><span>{selected.scene.rows} × {selected.scene.columns} scene</span><span>{selected.suspects.length} suspects</span><span>{selected.constraints.length} evidence notes</span><span>No guessing</span></div><div className="case-cast"><small>Witnesses</small>{selected.suspects.map(s=><span style={{"--cat":s.color} as CSSProperties} key={s.id}>{s.portrait?<Image unoptimized src={s.portrait} alt={s.name[language]} width={64} height={64}/>:s.emoji}<b>{s.name[language]}</b></span>)}</div><button className="game-button primary" onClick={()=>start(selected)}>Start Investigation <ChevronRight/></button></div></section></main>}
 {screen==="game"&&save.activeSceneGame&&<SceneGameScreen mysteryCase={selected} game={save.activeSceneGame} settings={save.settings} onChange={changeGame} onSolved={solve} onHome={home}/>}
 {screen==="complete"&&completion&&<main className="screen complete-screen"><section className="complete-card">{selected.suspects.find(s=>s.id===selected.culpritId)?.portrait&&<Image unoptimized className="complete-portrait" src={selected.suspects.find(s=>s.id===selected.culpritId)!.portrait!} width={105} height={105} alt={selected.suspects.find(s=>s.id===selected.culpritId)!.name[language]}/>}<span className="kicker"><PawPrint/> Mystery solved</span><h1>{selected.title[language]}</h1><div className="large-stars">{[1,2,3].map(n=><Star key={n} fill={n<=completion.stars?"currentColor":"none"}/>)}</div><p className="ending-text">{selected.successText[language]}</p><div className="reasoning-recap"><b>The decisive trail</b>{selected.constraints.slice(-3).map(item=><span key={item.id}>✓ {item.clue[language]}</span>)}</div><div className="complete-actions"><button onClick={home}>Home</button><button onClick={()=>start(selected)}>Replay case</button>{selected.caseNumber<3&&<button className="next" onClick={()=>{setSelectedId(casesV3[selected.caseNumber].id);setScreen("intro")}}>Next Case</button>}</div></section></main>}
 {screen==="collection"&&<CollectionScreen save={save}/>} {screen==="settings"&&<SettingsScreen settings={save.settings} onChange={settings}/>} {screen==="credits"&&<CreditsScreen/>}
 </div>
}
