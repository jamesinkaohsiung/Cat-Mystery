"use client";
import { ChevronRight, Clock, Home, PawPrint, RotateCcw, Star } from "lucide-react";
import { motion } from "framer-motion";
import catsData from "../../data/cats.json";
import locationsData from "../../data/locations.json";
import itemsData from "../../data/items.json";
import type { CaseCompletion, CatProfile, Item, Location, MysteryCase } from "../../types/game";
const cats=catsData as CatProfile[], locations=locationsData as Location[], items=itemsData as Item[];
const time=(seconds:number)=>`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,"0")}`;
export function CaseCompleteScreen({mysteryCase,completion,onNext,onReplay,onHome}:{mysteryCase:MysteryCase;completion:CaseCompletion;onNext:()=>void;onReplay:()=>void;onHome:()=>void}){
 const cat=cats.find(x=>x.id===mysteryCase.culpritId)??{name:"Unknown Cat",emoji:"🐾"},place=locations.find(x=>x.id===mysteryCase.locationId)??{name:"Unknown Place",icon:"🏠"},item=items.find(x=>x.id===mysteryCase.itemId)??{name:"Unknown Item",icon:"❓"};
 return <main className="screen complete-screen"><motion.section initial={{opacity:0,y:25}} animate={{opacity:1,y:0}} className="complete-card"><div className="ribbon-burst">{Array.from({length:18},(_,i)=><i key={i} style={{"--i":i} as React.CSSProperties}>{i%2?"★":"◆"}</i>)}</div><span className="complete-cat">{cat.emoji}</span><span className="kicker"><PawPrint/>Case closed</span><h1>{mysteryCase.title}</h1><div className="large-stars">{[1,2,3].map(star=><motion.span initial={{scale:0}} animate={{scale:1}} transition={{delay:.2+star*.15}} key={star}><Star fill={star<=completion.stars?"currentColor":"none"}/></motion.span>)}</div><p className="ending-text">{mysteryCase.successText}</p><div className="answer-reveal"><span>{cat.emoji}<b>{cat.name}</b><small>WHO</small></span><span>{place.icon}<b>{place.name}</b><small>WHERE</small></span><span>{item.icon}<b>{item.name}</b><small>WHAT</small></span></div><div className="result-stats"><span><Clock/><b>{time(completion.timeSeconds)}</b><small>Time</small></span><span>✕<b>{completion.mistakes}</b><small>Mistakes</small></span><span>💡<b>{completion.hintsUsed}</b><small>Hints</small></span></div><div className="complete-actions"><button onClick={onHome}><Home/>Home</button><button onClick={onReplay}><RotateCcw/>Replay</button><button className="next" onClick={onNext}>Next Case<ChevronRight/></button></div></motion.section></main>
}
