"use client";
import { Brain, PawPrint, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import difficultyData from "../../data/difficulty.json";
import type { Difficulty } from "../../types/game";
export function NewGameScreen({onChoose}:{onChoose:(difficulty:Difficulty)=>void}){
 const {t}=useTranslation();
 return <main className="screen narrow-screen"><div className="screen-heading"><span className="kicker"><PawPrint/>{t("newGame.kicker")}</span><h1>{t("newGame.title")}</h1><p>{t("newGame.description")}</p></div><div className="difficulty-grid">{(Object.keys(difficultyData) as Difficulty[]).map((difficulty,index)=><button key={difficulty} onClick={()=>onChoose(difficulty)} className={difficulty}><span>{index<2?<Sparkles/>:<Brain/>}</span><b>{t(`difficulty.${difficulty}`)}</b><small>{t("newGame.sceneClues",{count:difficultyData[difficulty].clues})}</small><i>{t("newGame.starMinutes",{count:difficultyData[difficulty].threeStarSeconds/60})}</i></button>)}</div></main>
}
