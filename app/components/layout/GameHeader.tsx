"use client";
import { Home, Music, PawPrint, Volume2, VolumeX } from "lucide-react";
import type { GameSettings } from "../../types/game";

export function GameHeader({ settings, onHome, onToggleSound }: { settings: GameSettings; onHome?: () => void; onToggleSound: () => void }) {
  return <header className="v2-header">
    <button className="v2-brand" onClick={onHome} aria-label="Pawprint Parlor home"><span><PawPrint /></span><div><b>Pawprint Parlor</b><small>Cozy Mystery Club</small></div></button>
    <div className="header-actions">{settings.music && <Music className="music-note" />}<button onClick={onToggleSound} aria-label="Toggle sound">{settings.sound ? <Volume2 /> : <VolumeX />}</button>{onHome && <button onClick={onHome} aria-label="Home"><Home /></button>}</div>
  </header>;
}
