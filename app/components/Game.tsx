"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronRight, Eraser, Lightbulb, PawPrint, Redo2, RotateCcw, Sparkles, Undo2, Volume2 } from "lucide-react";
import catsData from "../data/cats.json";
import locationsData from "../data/locations.json";
import itemsData from "../data/items.json";
import difficultyData from "../data/difficulty.json";
import { createMystery } from "../engine/logic";
import { generateSudoku } from "../engine/sudoku";
import { playTone } from "../lib/sound";
import type { Answer, Cat, CellNotes, Difficulty, GameSnapshot, Item, Location } from "../types/game";

const cats=catsData as Cat[], locations=locationsData as Location[], items=itemsData as Item[];
const SAVE="pawprint-parlor-save-v1", BEST="pawprint-parlor-best-v1";
const fresh=(difficulty:Difficulty):GameSnapshot=>{const s=generateSudoku(difficulty),m=createMystery();return{...s,board:[...s.puzzle],notes:{},...m,difficulty,startedAt:Date.now(),sudokuComplete:false,selectedAnswer:{}}};
const clock=(s:number)=>`${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;

export default function Game(){
 const [game,setGame]=useState<GameSnapshot|null>(null),[cell,setCell]=useState<number|null>(null),[notesOn,setNotesOn]=useState(false);
 const [past,setPast]=useState<{board:number[];notes:CellNotes}[]>([]),[future,setFuture]=useState<{board:number[];notes:CellNotes}[]>([]);
 const [cat,setCat]=useState(cats[0]),[elapsed,setElapsed]=useState(0),[result,setResult]=useState<"correct"|"wrong"|null>(null),[sound,setSound]=useState(true);
 useEffect(()=>{queueMicrotask(()=>{const raw=localStorage.getItem(SAVE);setGame(raw?JSON.parse(raw) as GameSnapshot:fresh("easy"))})},[]);
 useEffect(()=>{if(game)localStorage.setItem(SAVE,JSON.stringify(game))},[game]);
 const startedAt=game?.startedAt;
 useEffect(()=>{if(!startedAt||result==="correct")return;const update=()=>setElapsed(Math.floor((Date.now()-startedAt)/1000));const id=setInterval(update,1000);return()=>clearInterval(id)},[startedAt,result]);
 const tone=(k:"tap"|"success"|"error"="tap")=>sound&&playTone(k);
 const remember=()=>{if(!game)return;setPast(p=>[...p.slice(-39),{board:[...game.board],notes:structuredClone(game.notes)}]);setFuture([])};
 const setAt=(index:number,value:number)=>{
  if(!game||game.puzzle[index]||game.sudokuComplete)return;remember();tone();
  if(notesOn&&value){const old=game.notes[index]??[],notes={...game.notes,[index]:old.includes(value)?old.filter(n=>n!==value):[...old,value].sort()};setGame({...game,notes});return}
  const board=[...game.board];board[index]=value;const notes={...game.notes};delete notes[index];
  const done=board.every((n,i)=>n===game.solution[i]);setGame({...game,board,notes,sudokuComplete:done});if(done)tone("success");
 };
 const undo=()=>{if(!game||!past.length)return;const p=past.at(-1)!;setFuture(f=>[{board:[...game.board],notes:structuredClone(game.notes)},...f]);setPast(h=>h.slice(0,-1));setGame({...game,...p})};
 const redo=()=>{if(!game||!future.length)return;const n=future[0];setPast(h=>[...h,{board:[...game.board],notes:structuredClone(game.notes)}]);setFuture(f=>f.slice(1));setGame({...game,...n})};
 const hint=()=>{if(!game)return;const i=cell!==null&&!game.puzzle[cell]?cell:game.board.findIndex((n,x)=>n!==game.solution[x]);if(i>=0){setCell(i);setAt(i,game.solution[i])}};
 const restart=(d=game?.difficulty??"easy")=>{setGame(fresh(d));setCell(null);setPast([]);setFuture([]);setResult(null)};
 const choose=(key:keyof Answer,id:string)=>{if(game?.sudokuComplete){tone();setGame({...game,selectedAnswer:{...game.selectedAnswer,[key]:id}})}};
 const submit=()=>{if(!game||Object.keys(game.selectedAnswer).length<3)return;const ok=Object.entries(game.answer).every(([k,v])=>game.selectedAnswer[k as keyof Answer]===v);setResult(ok?"correct":"wrong");tone(ok?"success":"error");if(ok){const best=Number(localStorage.getItem(BEST)||Infinity);if(elapsed<best)localStorage.setItem(BEST,String(elapsed))}};
 const mistakes=game?.board.reduce((s,n,i)=>s+(n!==0&&n!==game.solution[i]?1:0),0)??0;
 if(!game)return <div className="loading"><PawPrint/> Preparing today&apos;s mystery…</div>;
 return <main className="game-shell">
  <header className="topbar"><div className="brand"><div className="brand-paw"><PawPrint/></div><div><p>Pawprint Parlor</p><span>A cozy sudoku mystery</span></div></div><div className="case-meta"><span className="case-pill">CASE <b>#{String(Math.abs(game.startedAt)%1000).padStart(3,"0")}</b></span><span className="timer">◷ {clock(elapsed)}</span><button className="icon-button" aria-label="Toggle sound" onClick={()=>setSound(v=>!v)}><Volume2 className={!sound?"muted":""}/></button><select value={game.difficulty} onChange={e=>restart(e.target.value as Difficulty)}>{(Object.keys(difficultyData) as Difficulty[]).map(d=><option key={d} value={d}>{difficultyData[d].label}</option>)}</select><button className="new-case" onClick={()=>restart()}><RotateCcw/> New case</button></div></header>
  <section className="story-strip"><div className="story-copy"><span className="eyebrow">TODAY&apos;S LITTLE MYSTERY</span><h1>The Case of the<br/><em>Missing Keepsake</em></h1><p>Someone hid the parlor&apos;s lucky charm. Complete the number board, unlock the witness notes, and follow the tiny paw prints.</p><div className="steps"><b>1</b> Solve Sudoku <ChevronRight/><b>2</b> Read Clues <ChevronRight/><b>3</b> Name the Trio</div></div><Image src="/cat-detectives.png" width={1536} height={1024} priority alt="Nine original cat detectives around a clue board"/></section>
  <section className="play-grid">
   <aside className="panel suspects"><Title text="Suspects" extra="9 cats" paw/><div className="cat-list">{cats.map(c=><motion.button whileHover={{scale:1.03,x:3}} key={c.id} className={`cat-card ${cat.id===c.id?"active":""}`} style={{"--cat":c.color} as React.CSSProperties} onClick={()=>{setCat(c);tone()}}><span className="cat-avatar">{c.emoji}</span><span><b>{c.name}</b><small>{c.trait}</small></span><i/></motion.button>)}</div></aside>
   <section className="panel sudoku-panel"><Title text="Number Board" extra={`${mistakes} mistakes`} danger={!!mistakes}/>
    <div className="sudoku-wrap"><div className="sudoku-grid">{game.board.map((v,i)=>{const r=Math.floor(i/9),c=i%9,selected=cell===i,related=cell!==null&&(Math.floor(cell/9)===r||cell%9===c),bad=v!==0&&v!==game.solution[i];return <button key={i} onClick={()=>{setCell(i);tone()}} className={`${selected?"selected":""} ${related?"related":""} ${game.puzzle[i]?"given":""} ${bad?"bad":""} ${c%3===2&&c<8?"box-r":""} ${r%3===2&&r<8?"box-b":""}`}>{v||<span className="notes">{[1,2,3,4,5,6,7,8,9].map(n=><i key={n}>{game.notes[i]?.includes(n)?n:""}</i>)}</span>}</button>})}</div></div>
    <div className="sudoku-tools"><button onClick={undo} disabled={!past.length}><Undo2/>Undo</button><button onClick={redo} disabled={!future.length}><Redo2/>Redo</button><button className={notesOn?"on":""} onClick={()=>setNotesOn(v=>!v)}>✎ Notes</button><button onClick={hint}><Lightbulb/>Hint</button><button onClick={()=>cell!==null&&setAt(cell,0)}><Eraser/>Erase</button></div>
    <div className="number-pad">{[1,2,3,4,5,6,7,8,9].map(n=><motion.button whileTap={{scale:.85}} key={n} onClick={()=>cell!==null&&setAt(cell,n)}>{n}</motion.button>)}</div>
    <AnimatePresence>{game.sudokuComplete&&<motion.div className="sudoku-complete" initial={{opacity:0,scale:.7}} animate={{opacity:1,scale:1}}><Sparkles/><b>Board complete!</b><span>All witness notes are unlocked.</span></motion.div>}</AnimatePresence>
   </section>
   <aside className="panel clues"><Title text="📜 Witness Notes" extra={game.sudokuComplete?`${game.clues.length} clues`:"Locked"}/><div className={`clue-scroll ${!game.sudokuComplete?"locked":""}`}>{game.clues.map((clue,i)=><motion.article initial={game.sudokuComplete?{opacity:0,y:8}:false} animate={{opacity:1,y:0}} transition={{delay:Math.min(i*.02,.5)}} key={clue.id}><b>{String(i+1).padStart(2,"0")}</b><p>{game.sudokuComplete?clue.text:"Complete the number board to reveal this note."}</p></motion.article>)}</div>{!game.sudokuComplete&&<div className="lock-note"><span>🔒</span><b>Clues are tucked away</b><p>Finish the Sudoku to open the case file.</p></div>}</aside>
  </section>
  <section className={`deduction ${!game.sudokuComplete?"disabled":""}`}><div className="deduction-head"><div><span className="eyebrow">FINAL DEDUCTION</span><h2>Follow the clues. Who hid what, and where?</h2></div><span className="active-cat">{cat.emoji} <b>{cat.name}</b> says: “Trust your whiskers!”</span></div><div className="choice-columns"><Choices title="WHO" subtitle="Which cat?" values={cats} selected={game.selectedAnswer.catId} choose={id=>choose("catId",id)} icon={x=>x.emoji}/><Choices title="WHERE" subtitle="Which place?" values={locations} selected={game.selectedAnswer.locationId} choose={id=>choose("locationId",id)} icon={x=>x.icon}/><Choices title="WHAT" subtitle="Which item?" values={items} selected={game.selectedAnswer.itemId} choose={id=>choose("itemId",id)} icon={x=>x.icon}/></div><motion.button whileTap={{scale:.97}} className="solve-button" onClick={submit} disabled={Object.keys(game.selectedAnswer).length<3}><PawPrint/> Solve the mystery <Check/></motion.button></section>
  <AnimatePresence>{result&&<motion.div className="result-backdrop" initial={{opacity:0}} animate={{opacity:1}}><motion.div className={`result-card ${result}`} initial={{scale:.65,y:40}} animate={{scale:1,y:0}}><div className="particles">{Array.from({length:14},(_,i)=><i key={i} style={{"--i":i} as React.CSSProperties}>{result==="correct"?"★":"🐾"}</i>)}</div><span className="result-cat">{result==="correct"?"😻":"🙀"}</span><h2>{result==="correct"?"Mystery solved!":"Not quite yet…"}</h2><p>{result==="correct"?"Brilliant whisker-work. The parlor is peaceful again!":"One of those paw prints leads the wrong way. Recheck the witness notes."}</p><button onClick={()=>result==="correct"?restart():setResult(null)}>{result==="correct"?"Next case":"Try again"} <ChevronRight/></button></motion.div></motion.div>}</AnimatePresence>
 </main>
}

function Title({text,extra,paw,danger}:{text:string;extra:string;paw?:boolean;danger?:boolean}){return <div className="panel-title"><span>{paw&&<PawPrint/>}{text}</span><small className={danger?"danger":""}>{extra}</small></div>}
function Choices<T extends {id:string;name:string}>({title,subtitle,values,selected,choose,icon}:{title:string;subtitle:string;values:T[];selected?:string;choose:(id:string)=>void;icon:(x:T)=>string}){return <div className="choice-group"><h3>{title}<small>{subtitle}</small></h3><div>{values.map(x=><motion.button whileHover={{y:-2}} whileTap={{scale:.96}} className={selected===x.id?"chosen":""} key={x.id} onClick={()=>choose(x.id)}><span className="choice-icon">{icon(x)}</span><b>{x.name}</b>{selected===x.id&&<Check className="tick"/>}</motion.button>)}</div></div>}
