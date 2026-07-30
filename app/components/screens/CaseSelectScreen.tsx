"use client";
import { Check, Clock, LockKeyhole, PawPrint, Star } from "lucide-react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import casesData from "../../data/cases.json";
import { isCaseUnlocked } from "../../engine/caseEngine";
import { caseText } from "../../i18n/gameText";
import type { MysteryCase, SaveData } from "../../types/game";
const cases=casesData as MysteryCase[];
export function CaseSelectScreen({save,onSelect}:{save:SaveData;onSelect:(mysteryCase:MysteryCase)=>void}){
 const {t}=useTranslation(),completed=Object.keys(save.completedCases);
 const time=(seconds?:number)=>seconds?`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,"0")}`:t("cases.notPlayed");
 return <main className="screen content-screen"><div className="screen-heading"><span className="kicker"><PawPrint/>{t("cases.kicker")}</span><h1>{t("cases.title")}</h1><p>{t("cases.description")}</p></div><div className="case-grid">{cases.map((item,index)=>{
  const unlocked=isCaseUnlocked(item,completed),stars=save.caseBestStars[item.id]??0,done=!!save.completedCases[item.id];
  return <motion.button initial={{opacity:0,y:15}} animate={{opacity:1,y:0}} transition={{delay:index*.035}} key={item.id} disabled={!unlocked} onClick={()=>onSelect(item)} className={`case-card ${done?"complete":""}`}>
   <div className="case-number">{t("common.case").toUpperCase()} {String(item.caseNumber).padStart(3,"0")}</div><div className="case-sticker">{unlocked?["🐟","🏺","🌙","🧶","🔔","🐾","📦","🎀","🍪","⭐"][index]:<LockKeyhole/>}</div>
   <h2>{caseText(t,item,"title")}</h2><p>{caseText(t,item,"subtitle")}</p><div className="case-meta-row"><span className={`difficulty ${item.difficulty}`}>{t(`difficulty.${item.difficulty}`)}</span><span><Clock/> {time(save.caseBestTimes[item.id])}</span></div>
   <div className="case-footer"><span className="stars">{[1,2,3].map(star=><Star key={star} fill={star<=stars?"currentColor":"none"}/>)}</span>{done&&<span className="solved"><Check/> {t("common.solved")}</span>}</div>
  </motion.button>})}</div></main>
}
