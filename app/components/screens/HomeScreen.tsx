"use client";
import Image from "next/image";
import { BookOpen, ChevronRight, FolderOpen, PawPrint, Play, Settings, Sparkles, Users } from "lucide-react";
import { motion } from "framer-motion";
import { GameButton } from "../ui/GameButton";
import type { SaveData } from "../../types/game";

export function HomeScreen({ save, onContinue, onNewGame, onCases, onCollection, onSettings, onCredits }: { save: SaveData; onContinue: () => void; onNewGame: () => void; onCases: () => void; onCollection: () => void; onSettings: () => void; onCredits: () => void }) {
  const completed = Object.keys(save.completedCases).length;
  return <main className="home-screen screen">
    <section className="home-hero">
      <div className="hero-copy">
        <motion.span initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="kicker"><PawPrint /> Fresh mysteries daily</motion.span>
        <h1>Small paws.<br/><em>Big mysteries.</em></h1>
        <p>Complete cozy Sudoku boards, unlock witness notes, and help nine curious cats solve every case in the parlor.</p>
        <div className="hero-actions">
          <GameButton onClick={save.activeGame ? onContinue : onNewGame}>{save.activeGame ? <Play /> : <Sparkles />}{save.activeGame ? "Continue Case" : "Begin Adventure"}<ChevronRight /></GameButton>
          <GameButton tone="soft" onClick={onCases}><FolderOpen /> Case Select</GameButton>
        </div>
        <div className="home-stats"><span><b>{completed}/10</b> cases solved</span><span><b>{save.unlockedCats.length}/9</b> cats met</span><span><b>{Object.values(save.caseBestStars).reduce((a,b)=>a+b,0)}</b> stars earned</span></div>
      </div>
      <div className="hero-art"><span className="sun-bubble">A cozy puzzle adventure</span><Image src="/cat-detectives.png" width={1536} height={1024} priority alt="The original Pawprint Parlor detective cats"/><div className="floating-paw paw-one">🐾</div><div className="floating-paw paw-two">🐾</div></div>
    </section>
    <section className="home-menu">
      <button onClick={onNewGame}><span className="menu-icon peach"><Play /></span><span><b>New Game</b><small>Choose a case and difficulty</small></span><ChevronRight /></button>
      <button onClick={onCollection}><span className="menu-icon lilac"><Users /></span><span><b>Cat Collection</b><small>Meet your detective friends</small></span><ChevronRight /></button>
      <button onClick={onSettings}><span className="menu-icon blue"><Settings /></span><span><b>Settings</b><small>Sound, motion and language</small></span><ChevronRight /></button>
      <button onClick={onCredits}><span className="menu-icon green"><BookOpen /></span><span><b>Credits</b><small>About this original game</small></span><ChevronRight /></button>
    </section>
  </main>;
}
