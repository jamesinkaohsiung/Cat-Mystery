"use client";
import { Home, Music, PawPrint, Volume2, VolumeX } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { GameSettings } from "../../types/game";

export function GameHeader({ settings, onHome, onToggleSound }: { settings: GameSettings; onHome?: () => void; onToggleSound: () => void }) {
  const {t}=useTranslation();
  return <header className="v2-header">
    <button className="v2-brand" onClick={onHome} aria-label={t("header.homeLabel")}><span><PawPrint /></span><div><b>{t("brand.name")}</b><small>{t("brand.subtitle")}</small></div></button>
    <div className="header-actions">{settings.music && <Music className="music-note" />}<button onClick={onToggleSound} aria-label={t("header.toggleSound")}>{settings.sound ? <Volume2 /> : <VolumeX />}</button>{onHome && <button onClick={onHome} aria-label={t("common.home")}><Home /></button>}</div>
  </header>;
}
