"use client";
import { Languages, Music, PawPrint, Sparkles, Volume2 } from "lucide-react";
import type { GameSettings } from "../../types/game";

export function SettingsScreen({ settings, onChange }: { settings: GameSettings; onChange: (settings: GameSettings) => void }) {
  const toggle=(key:"sound"|"music"|"animations")=>onChange({...settings,[key]:!settings[key]});
  return <main className="screen narrow-screen"><div className="screen-heading"><span className="kicker"><PawPrint/>Settings</span><h1>Make the parlor yours</h1><p>Your preferences are saved on this device.</p></div><section className="settings-card">
    <Setting icon={<Volume2/>} title="Sound effects" text="Button taps, clues and success sounds"><Switch value={settings.sound} onClick={()=>toggle("sound")}/></Setting>
    <Setting icon={<Music/>} title="Music" text="Gentle parlor background music"><Switch value={settings.music} onClick={()=>toggle("music")}/></Setting>
    <Setting icon={<Sparkles/>} title="Animations" text="Bounces, confetti and transitions"><Switch value={settings.animations} onClick={()=>toggle("animations")}/></Setting>
    <Setting icon={<Languages/>} title="Language" text="Interface language"><select value={settings.language} onChange={e=>onChange({...settings,language:e.target.value as GameSettings["language"]})}><option value="en">English</option><option value="zh-TW">繁體中文</option><option value="ja">日本語</option></select></Setting>
  </section></main>;
}
function Setting({icon,title,text,children}:{icon:React.ReactNode;title:string;text:string;children:React.ReactNode}){return <div className="setting-row"><span className="setting-icon">{icon}</span><span><b>{title}</b><small>{text}</small></span>{children}</div>}
function Switch({value,onClick}:{value:boolean;onClick:()=>void}){return <button aria-pressed={value} onClick={onClick} className={`switch ${value?"on":""}`}><i/></button>}
