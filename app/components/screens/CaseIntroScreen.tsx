"use client";
import Image from "next/image";
import { ChevronRight, Gauge, PawPrint } from "lucide-react";
import catsData from "../../data/cats.json";
import difficultyData from "../../data/difficulty.json";
import type { CatProfile, MysteryCase } from "../../types/game";
import { GameButton } from "../ui/GameButton";
const cats = catsData as CatProfile[];

export function CaseIntroScreen({ mysteryCase, onStart }: { mysteryCase: MysteryCase; onStart: () => void }) {
  const cast = cats.filter(cat=>mysteryCase.cats.slice(0,4).includes(cat.id));
  return <main className="screen intro-screen"><section className="intro-card"><div className="intro-art"><Image src="/cat-detectives.png" fill sizes="(max-width: 800px) 100vw, 50vw" alt="Pawprint Parlor case illustration"/></div><div className="intro-copy"><span className="kicker"><PawPrint/>Case {String(mysteryCase.caseNumber).padStart(3,"0")}</span><h1>{mysteryCase.title}</h1><h2>{mysteryCase.subtitle}</h2><p>{mysteryCase.introText}</p><div className="intro-info"><span><Gauge/> {difficultyData[mysteryCase.difficulty].label}</span><span>🧩 Unique puzzle</span><span>📜 {24} witness notes</span></div><div className="case-cast"><small>Featuring</small>{cast.map(cat=><span key={cat.id} style={{"--cat":cat.themeColor} as React.CSSProperties}>{cat.emoji}<b>{cat.name}</b></span>)}</div><GameButton onClick={onStart}>Start Investigation <ChevronRight/></GameButton></div></section></main>;
}
