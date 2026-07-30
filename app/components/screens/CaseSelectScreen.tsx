"use client";
import { Check, Clock, LockKeyhole, PawPrint, Star } from "lucide-react";
import { motion } from "framer-motion";
import casesData from "../../data/cases.json";
import difficultyData from "../../data/difficulty.json";
import { isCaseUnlocked } from "../../engine/caseEngine";
import type { MysteryCase, SaveData } from "../../types/game";

const cases = casesData as MysteryCase[];
const time = (seconds?: number) => seconds ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2,"0")}` : "Not played";

export function CaseSelectScreen({ save, onSelect }: { save: SaveData; onSelect: (mysteryCase: MysteryCase) => void }) {
  const completed = Object.keys(save.completedCases);
  return <main className="screen content-screen"><div className="screen-heading"><span className="kicker"><PawPrint/>Case archive</span><h1>Choose your next mystery</h1><p>Every case has its own story, answer and reproducible puzzle.</p></div>
    <div className="case-grid">{cases.map((item, index) => {
      const unlocked = isCaseUnlocked(item, completed), stars = save.caseBestStars[item.id] ?? 0, done = !!save.completedCases[item.id];
      return <motion.button initial={{opacity:0,y:15}} animate={{opacity:1,y:0}} transition={{delay:index*.035}} key={item.id} disabled={!unlocked} onClick={()=>onSelect(item)} className={`case-card ${done?"complete":""}`}>
        <div className="case-number">CASE {String(item.caseNumber).padStart(3,"0")}</div><div className="case-sticker">{unlocked ? ["🐟","🏺","🍪","🔔","🌷","🧶","🕰️","🌿","☀️","📦"][index] : <LockKeyhole/>}</div>
        <h2>{item.title}</h2><p>{item.subtitle}</p><div className="case-meta-row"><span className={`difficulty ${item.difficulty}`}>{difficultyData[item.difficulty].label}</span><span><Clock/> {time(save.caseBestTimes[item.id])}</span></div>
        <div className="case-footer"><span className="stars">{[1,2,3].map(star=><Star key={star} fill={star<=stars?"currentColor":"none"}/>)}</span>{done&&<span className="solved"><Check/> Solved</span>}</div>
      </motion.button>;
    })}</div>
  </main>;
}
