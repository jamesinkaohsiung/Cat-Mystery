"use client";
import { LocalImage as Image } from "../ui/LocalImage";
import { BookOpen, ChevronRight, FolderOpen, PawPrint, Play, Settings, Sparkles, Users } from "lucide-react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { GameButton } from "../ui/GameButton";
import type { SaveData } from "../../types/game";

export function HomeScreen({ save, onContinue, onNewGame, onCases, onCollection, onSettings, onCredits }: { save: SaveData; onContinue: () => void; onNewGame: () => void; onCases: () => void; onCollection: () => void; onSettings: () => void; onCredits: () => void }) {
  const {t}=useTranslation(), completed=Object.keys(save.completedCases).length;
  return <main className="home-screen screen">
    <section className="home-hero"><div className="hero-copy">
      <motion.span initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} className="kicker"><PawPrint/> {t("home.kicker")}</motion.span>
      <h1>{t("home.titleLead")}<br/><em>{t("home.titleAccent")}</em></h1><p>{t("home.sceneDescription")}</p>
      <div className="hero-actions"><GameButton onClick={save.activeGame?onContinue:onNewGame}>{save.activeGame?<Play/>:<Sparkles/>}{save.activeGame?t("home.continue"):t("home.begin")}<ChevronRight/></GameButton><GameButton tone="soft" onClick={onCases}><FolderOpen/> {t("home.caseSelect")}</GameButton></div>
      <div className="home-stats"><span><b>{completed}/10</b> {t("home.casesSolved")}</span><span><b>{save.unlockedCats.length}/9</b> {t("home.catsMet")}</span><span><b>{Object.values(save.caseBestStars).reduce((a,b)=>a+b,0)}</b> {t("home.starsEarned")}</span></div>
    </div><div className="hero-art"><span className="sun-bubble">{t("home.artBadge")}</span><Image src="/assets/scenes/case-001-cat-cafe.webp" alt="A warm cat café mystery scene" fill priority sizes="(max-width: 760px) 100vw, 53vw"/><div className="floating-paw paw-one">🐾</div><div className="floating-paw paw-two">🐾</div><div className="hero-cat-cast"><Image src="/assets/cats/mimi.webp" alt="Mimi" width={82} height={82}/><Image src="/assets/cats/luna.webp" alt="Luna" width={82} height={82}/><Image src="/assets/cats/coco.webp" alt="Coco" width={82} height={82}/></div></div></section>
    <section className="home-menu">
      <button onClick={onNewGame}><span className="menu-icon peach"><Play/></span><span><b>{t("home.newGame")}</b><small>{t("home.newGameHint")}</small></span><ChevronRight/></button>
      <button onClick={onCollection}><span className="menu-icon lilac"><Users/></span><span><b>{t("home.collection")}</b><small>{t("home.collectionHint")}</small></span><ChevronRight/></button>
      <button onClick={onSettings}><span className="menu-icon blue"><Settings/></span><span><b>{t("home.settings")}</b><small>{t("home.settingsHint")}</small></span><ChevronRight/></button>
      <button onClick={onCredits}><span className="menu-icon green"><BookOpen/></span><span><b>{t("home.credits")}</b><small>{t("home.creditsHint")}</small></span><ChevronRight/></button>
    </section>
  </main>;
}
