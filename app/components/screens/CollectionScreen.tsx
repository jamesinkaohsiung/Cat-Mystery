"use client";
import { LockKeyhole, PawPrint, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import catsData from "../../data/cats.json";
import type { CatProfile, SaveData } from "../../types/game";
const cats = catsData as CatProfile[];

export function CollectionScreen({ save }: { save: SaveData }) {
  const [selected,setSelected]=useState<CatProfile|null>(null);
  return <main className="screen content-screen"><div className="screen-heading"><span className="kicker"><PawPrint/>Cat collection</span><h1>The Parlor Detectives</h1><p>Complete cases to unlock portraits and personal stories.</p></div><div className="collection-grid">{cats.map(cat=>{const unlocked=save.unlockedCats.includes(cat.id);return <motion.button whileHover={unlocked?{y:-6,rotate:-1}:undefined} key={cat.id} className={`collection-card ${unlocked?"":"locked"}`} onClick={()=>unlocked&&setSelected(cat)}><div className="portrait" style={{"--cat":cat.themeColor} as React.CSSProperties}>{unlocked?cat.emoji:<LockKeyhole/>}</div><span className="collection-color" style={{background:cat.themeColor}}/><h2>{unlocked?cat.name:"Mystery Cat"}</h2><p>{unlocked?cat.nickname:"Complete more cases to meet this detective."}</p><small>{unlocked?cat.personality:"Locked"}</small></motion.button>})}</div>
  <AnimatePresence>{selected&&<motion.div className="modal-layer" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setSelected(null)}><motion.article className="cat-detail" initial={{scale:.8,y:30}} animate={{scale:1,y:0}} onClick={e=>e.stopPropagation()} style={{"--cat":selected.themeColor} as React.CSSProperties}><button className="modal-close" onClick={()=>setSelected(null)}><X/></button><div className="cat-detail-portrait">{selected.emoji}</div><span>{selected.nickname}</span><h2>{selected.name}</h2><p>{selected.description}</p><dl><div><dt>Birthday</dt><dd>{selected.birthday}</dd></div><div><dt>Personality</dt><dd>{selected.personality}</dd></div><div><dt>Favorite food</dt><dd>{selected.favoriteFood}</dd></div><div><dt>Hobby</dt><dd>{selected.hobby}</dd></div></dl></motion.article></motion.div>}</AnimatePresence></main>;
}
