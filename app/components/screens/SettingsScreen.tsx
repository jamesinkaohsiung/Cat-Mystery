"use client";
import { Languages, Music, PawPrint, Sparkles, Volume2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import i18n from "../../i18n";
import { normalizeLanguage } from "../../i18n/languages";
import type { GameSettings } from "../../types/game";

export function SettingsScreen({ settings, onChange }: { settings: GameSettings; onChange: (settings: GameSettings) => void }) {
  const { t } = useTranslation();
  const toggle=(key:"sound"|"music"|"animations")=>onChange({...settings,[key]:!settings[key]});
  const changeLanguage=async(value:string)=>{
    const language=normalizeLanguage(value);
    await i18n.changeLanguage(language);
    onChange({...settings,language});
  };
  return <main className="screen narrow-screen"><div className="screen-heading"><span className="kicker"><PawPrint/>{t("settings.kicker")}</span><h1>{t("settings.title")}</h1><p>{t("settings.description")}</p></div><section className="settings-card">
    <Setting icon={<Volume2/>} title={t("settings.sound")} text={t("settings.soundHint")}><Switch value={settings.sound} onClick={()=>toggle("sound")}/></Setting>
    <Setting icon={<Music/>} title={t("settings.music")} text={t("settings.musicHint")}><Switch value={settings.music} onClick={()=>toggle("music")}/></Setting>
    <Setting icon={<Sparkles/>} title={t("settings.animations")} text={t("settings.animationsHint")}><Switch value={settings.animations} onClick={()=>toggle("animations")}/></Setting>
    <Setting icon={<Languages/>} title={t("settings.language")} text={t("settings.languageHint")}><select aria-label={t("settings.language")} value={settings.language} onChange={event=>void changeLanguage(event.target.value)}><option value="en">{t("settings.english")}</option><option value="zh-TW">{t("settings.traditionalChinese")}</option><option value="ja">{t("settings.japanese")}</option></select></Setting>
    <Setting icon={<PawPrint/>} title={t("settings.reasoning")} text={t("settings.reasoningHint")}><select aria-label={t("settings.reasoning")} value={settings.reasoningAssistance??"manual"} onChange={event=>onChange({...settings,reasoningAssistance:event.target.value as "manual"|"assisted"})}><option value="manual">{t("settings.manual")}</option><option value="assisted">{t("settings.assisted")}</option></select></Setting>
  </section></main>;
}
function Setting({icon,title,text,children}:{icon:React.ReactNode;title:string;text:string;children:React.ReactNode}){return <div className="setting-row"><span className="setting-icon">{icon}</span><span><b>{title}</b><small>{text}</small></span>{children}</div>}
function Switch({value,onClick}:{value:boolean;onClick:()=>void}){return <button aria-pressed={value} onClick={onClick} className={`switch ${value?"on":""}`}><i/></button>}
