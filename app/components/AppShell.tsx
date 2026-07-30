"use client";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import casesData from "../data/cases.json";
import { calculateStars, createCaseGame, getNextUnlockedCase, isCaseUnlocked } from "../engine/caseEngine";
import { loadSave, recordCaseCompletion, saveProgress } from "../services/storageService";
import type { CaseCompletion, Difficulty, GameSettings, GameSnapshot, MysteryCase, SaveData } from "../types/game";
import { GameHeader } from "./layout/GameHeader";
import { CaseCompleteScreen } from "./screens/CaseCompleteScreen";
import { CaseIntroScreen } from "./screens/CaseIntroScreen";
import { CaseSelectScreen } from "./screens/CaseSelectScreen";
import { CollectionScreen } from "./screens/CollectionScreen";
import { CreditsScreen } from "./screens/CreditsScreen";
import { GameScreen } from "./screens/GameScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { NewGameScreen } from "./screens/NewGameScreen";
import { SettingsScreen } from "./screens/SettingsScreen";
import i18n, { i18nReady } from "../i18n";
import { normalizeLanguage } from "../i18n/languages";

type Screen = "home" | "new" | "cases" | "intro" | "game" | "complete" | "collection" | "settings" | "credits";
const cases = casesData as MysteryCase[];

export default function AppShell(){
  const {t}=useTranslation();
  const [save,setSave]=useState<SaveData|null>(null),[screen,setScreen]=useState<Screen>("home"),[selectedCaseId,setSelectedCaseId]=useState("case-001"),[lastCompletion,setLastCompletion]=useState<CaseCompletion|null>(null);
  useEffect(()=>{queueMicrotask(()=>void (async()=>{await i18nReady;const loaded=loadSave();const language=normalizeLanguage(loaded.settings.language);await i18n.changeLanguage(language);setSave({...loaded,settings:{...loaded.settings,language}})})())},[]);
  useEffect(()=>{if(save)saveProgress(save)},[save]);
  const selectedCase=useMemo(()=>cases.find(item=>item.id===selectedCaseId)??cases[0],[selectedCaseId]);
  if(!save)return <div className="loading">🐾 {t("loading.opening")}</div>;
  const updateSave=(next:SaveData)=>setSave(next);
  const startIntro=(mysteryCase:MysteryCase)=>{if(!isCaseUnlocked(mysteryCase,Object.keys(save.completedCases)))return;setSelectedCaseId(mysteryCase.id);setScreen("intro")};
  const startCase=(mysteryCase:MysteryCase, difficulty?:Difficulty)=>{
    if(!isCaseUnlocked(mysteryCase,Object.keys(save.completedCases))){setScreen("cases");return}
    const configured={...mysteryCase,difficulty:difficulty??mysteryCase.difficulty};
    const game=createCaseGame(configured);
    updateSave({...save,activeCaseId:mysteryCase.id,activeGame:game});setSelectedCaseId(mysteryCase.id);setScreen("game");
  };
  const continueCase=()=>{
    if(!save.activeGame||!save.activeCaseId)return;
    const activeCase=cases.find(item=>item.id===save.activeCaseId);
    if(!activeCase||!isCaseUnlocked(activeCase,Object.keys(save.completedCases))){updateSave({...save,activeCaseId:null,activeGame:null});setScreen("home");return}
    setSelectedCaseId(activeCase.id);setScreen("game");
  };
  const updateGame=(game:GameSnapshot)=>updateSave({...save,activeGame:game,activeCaseId:game.caseId??save.activeCaseId});
  const completeCase=(elapsed:number)=>{
    if(!save.activeGame)return;
    const completion:CaseCompletion={completedAt:new Date().toISOString(),timeSeconds:elapsed,mistakes:save.activeGame.mistakes??0,hintsUsed:save.activeGame.hintsUsed??0,stars:calculateStars(save.activeGame.difficulty,elapsed,save.activeGame.mistakes??0,save.activeGame.hintsUsed??0)};
    const next=recordCaseCompletion(save,selectedCase,completion);
    updateSave(next);setLastCompletion(completion);setScreen("complete");
  };
  const chooseDifficulty=(difficulty:Difficulty)=>{const unlocked=cases.filter(item=>isCaseUnlocked(item,Object.keys(save.completedCases)));const target=unlocked.find(item=>item.difficulty===difficulty)??unlocked[0];setSelectedCaseId(target.id);startCase(target,difficulty)};
  const goHome=()=>setScreen("home");
  const changeSettings=(settings:GameSettings)=>updateSave({...save,settings});
  const nextCase=()=>{const next=getNextUnlockedCase(cases,selectedCase,Object.keys(save.completedCases));if(next)startIntro(next);else goHome()};
  return <div className={`app-shell ${save.settings.animations?"":"reduce-motion"}`}>
    <GameHeader settings={save.settings} onHome={screen==="home"?undefined:goHome} onToggleSound={()=>changeSettings({...save.settings,sound:!save.settings.sound})}/>
    {screen==="home"&&<HomeScreen save={save} onContinue={continueCase} onNewGame={()=>setScreen("new")} onCases={()=>setScreen("cases")} onCollection={()=>setScreen("collection")} onSettings={()=>setScreen("settings")} onCredits={()=>setScreen("credits")}/>}
    {screen==="new"&&<NewGameScreen onChoose={chooseDifficulty}/>}
    {screen==="cases"&&<CaseSelectScreen save={save} onSelect={startIntro}/>}
    {screen==="intro"&&<CaseIntroScreen mysteryCase={selectedCase} onStart={()=>startCase(selectedCase)}/>}
    {screen==="game"&&save.activeGame&&<GameScreen mysteryCase={selectedCase} game={save.activeGame} settings={save.settings} onChange={updateGame} onSolved={completeCase} onHome={goHome}/>}
    {screen==="complete"&&lastCompletion&&<CaseCompleteScreen mysteryCase={selectedCase} completion={lastCompletion} onNext={nextCase} onReplay={()=>startCase(selectedCase)} onHome={goHome}/>}
    {screen==="collection"&&<CollectionScreen save={save}/>}
    {screen==="settings"&&<SettingsScreen settings={save.settings} onChange={changeSettings}/>}
    {screen==="credits"&&<CreditsScreen/>}
  </div>;
}
