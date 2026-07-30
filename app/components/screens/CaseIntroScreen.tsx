"use client";
import { ChevronRight, Gauge, PawPrint } from "lucide-react";
import catsData from "../../data/cats.json";
import type { CatProfile, MysteryCase } from "../../types/game";
import { GameButton } from "../ui/GameButton";
import { SafeArtwork } from "../ui/SafeArtwork";
import { useTranslation } from "react-i18next";
import { caseText, catText } from "../../i18n/gameText";
const cats = catsData as CatProfile[];

export function CaseIntroScreen({ mysteryCase, onStart }: { mysteryCase: MysteryCase; onStart: () => void }) {
  const {t}=useTranslation();
  const cast = cats.filter(cat=>mysteryCase.cats.slice(0,4).includes(cat.id));
  return <main className="screen intro-screen"><section className="intro-card"><div className="intro-art"><SafeArtwork fill sizes="(max-width: 800px) 100vw, 50vw"/></div><div className="intro-copy"><span className="kicker"><PawPrint/>{t("common.case")} {String(mysteryCase.caseNumber).padStart(3,"0")}</span><h1>{caseText(t,mysteryCase,"title")}</h1><h2>{caseText(t,mysteryCase,"subtitle")}</h2><p>{caseText(t,mysteryCase,"introText")}</p><div className="intro-info"><span><Gauge/> {t(`difficulty.${mysteryCase.difficulty}`)}</span><span>🧩 {t("intro.uniquePuzzle")}</span><span>📜 {t("intro.witnessNotes",{count:24})}</span></div><div className="case-cast"><small>{t("intro.featuring")}</small>{cast.map(cat=><span key={cat.id} style={{"--cat":cat.themeColor} as React.CSSProperties}>{cat.emoji}<b>{catText(t,cat,"name")}</b></span>)}</div><GameButton onClick={onStart}>{t("intro.start")} <ChevronRight/></GameButton></div></section></main>;
}
