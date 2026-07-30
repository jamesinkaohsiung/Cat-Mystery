"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, CircleHelp, Eraser, Lightbulb, PawPrint, Redo2, Undo2, X } from "lucide-react";
import catsData from "../../data/cats.json";
import locationsData from "../../data/locations.json";
import itemsData from "../../data/items.json";
import { playTone } from "../../lib/sound";
import type { Answer, CatProfile, CellNotes, DeductionMark, GameSettings, GameSnapshot, Item, Location, MysteryCase } from "../../types/game";

const cats=catsData as CatProfile[], locations=locationsData as Location[], items=itemsData as Item[];
const displayTime=(seconds:number)=>`${String(Math.floor(seconds/60)).padStart(2,"0")}:${String(seconds%60).padStart(2,"0")}`;

export function GameScreen({ mysteryCase, game, settings, onChange, onSolved, onHome }: { mysteryCase: MysteryCase; game: GameSnapshot; settings: GameSettings; onChange: (game: GameSnapshot) => void; onSolved: (elapsed: number) => void; onHome: () => void }) {
  const [cell,setCell]=useState<number|null>(null),[noteMode,setNoteMode]=useState(false),[elapsed,setElapsed]=useState(0),[celebrated,setCelebrated]=useState(game.sudokuComplete);
  const [past,setPast]=useState<{board:number[];notes:CellNotes}[]>([]),[future,setFuture]=useState<{board:number[];notes:CellNotes}[]>([]),[wrong,setWrong]=useState(false);
  useEffect(()=>{const id=setInterval(()=>setElapsed(Math.floor((Date.now()-game.startedAt)/1000)),1000);return()=>clearInterval(id)},[game.startedAt]);
  const tone=(kind:"tap"|"success"|"error"="tap")=>settings.sound&&playTone(kind);
  const remember=()=>{setPast(value=>[...value.slice(-29),{board:[...game.board],notes:structuredClone(game.notes)}]);setFuture([])};
  const setValue=(index:number,value:number)=>{
    if(game.puzzle[index]||game.sudokuComplete)return;
    remember();tone();
    if(noteMode&&value){const old=game.notes[index]??[],notes={...game.notes,[index]:old.includes(value)?old.filter(number=>number!==value):[...old,value].sort()};onChange({...game,notes});return}
    const board=[...game.board],notes={...game.notes};board[index]=value;delete notes[index];
    const isMistake=value!==0&&value!==game.solution[index],sudokuComplete=board.every((number,i)=>number===game.solution[i]);
    onChange({...game,board,notes,sudokuComplete,mistakes:(game.mistakes??0)+(isMistake?1:0)});
    if(sudokuComplete)tone("success");
  };
  const undo=()=>{const previous=past.at(-1);if(!previous)return;setFuture(value=>[{board:[...game.board],notes:structuredClone(game.notes)},...value]);setPast(value=>value.slice(0,-1));onChange({...game,...previous})};
  const redo=()=>{const next=future[0];if(!next)return;setPast(value=>[...value,{board:[...game.board],notes:structuredClone(game.notes)}]);setFuture(value=>value.slice(1));onChange({...game,...next})};
  const hint=()=>{const selectedNeedsHelp=cell!==null&&!game.puzzle[cell]&&game.board[cell]!==game.solution[cell];const index=selectedNeedsHelp?cell:game.board.findIndex((number,i)=>number!==game.solution[i]);if(index<0)return;setCell(index);const board=[...game.board];board[index]=game.solution[index];onChange({...game,board,hintsUsed:(game.hintsUsed??0)+1,sudokuComplete:board.every((number,i)=>number===game.solution[i])});tone()};
  const selectAnswer=(key:keyof Answer,id:string)=>{if(!game.sudokuComplete)return;onChange({...game,selectedAnswer:{...game.selectedAnswer,[key]:game.selectedAnswer[key]===id?undefined:id}});tone()};
  const mark=(id:string)=>{
    const old=game.deductionMarks?.[id]??null;
    const next:DeductionMark=old===null?"possible":old==="possible"?"excluded":null;
    onChange({...game,deductionMarks:{...game.deductionMarks,[id]:next}});
  };
  const submit=()=>{
    if(Object.keys(game.selectedAnswer).filter(key=>game.selectedAnswer[key as keyof Answer]).length<3)return;
    const correct=Object.entries(game.answer).every(([key,value])=>game.selectedAnswer[key as keyof Answer]===value);
    if(correct){tone("success");onSolved(elapsed)}else{tone("error");setWrong(true)}
  };
  const handleKeyboard=(event:React.KeyboardEvent<HTMLElement>)=>{
    if(event.target instanceof HTMLSelectElement||event.target instanceof HTMLInputElement)return;
    if(/^[1-9]$/.test(event.key)&&cell!==null){event.preventDefault();setValue(cell,Number(event.key))}
    if((event.key==="Backspace"||event.key==="Delete"||event.key==="0")&&cell!==null){event.preventDefault();setValue(cell,0)}
    if(event.key.toLowerCase()==="n"){event.preventDefault();setNoteMode(value=>!value)}
    if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="z"){event.preventDefault();if(event.shiftKey)redo();else undo()}
    if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="y"){event.preventDefault();redo()}
    if(event.key.startsWith("Arrow")&&cell!==null){event.preventDefault();const offsets:Record<string,number>={ArrowLeft:-1,ArrowRight:1,ArrowUp:-9,ArrowDown:9};setCell(Math.max(0,Math.min(80,cell+offsets[event.key])))}
  };
  const mistakes=game.mistakes??0;
  return <main className="game-v2 screen" tabIndex={-1} onKeyDown={handleKeyboard}>
    <div className="case-toolbar"><button onClick={onHome}>← Save & Home</button><span>CASE {String(mysteryCase.caseNumber).padStart(3,"0")} · {mysteryCase.title}</span><div><b>{displayTime(elapsed)}</b><small>{mistakes} mistakes · {game.hintsUsed??0} hints</small></div></div>
    <section className="game-layout">
      <aside className="game-panel suspect-panel"><PanelTitle icon={<PawPrint/>} text="Suspects"/><div className="compact-suspects">{cats.map(cat=><button key={cat.id} onClick={()=>game.sudokuComplete?mark(cat.id):undefined} className={game.deductionMarks?.[cat.id]??""}><span>{cat.emoji}</span><b>{cat.name}</b>{game.deductionMarks?.[cat.id]==="excluded"&&<X/>}{game.deductionMarks?.[cat.id]==="possible"&&<CircleHelp/>}</button>)}</div><p className="mark-help">After solving the board, tap entries to cycle: possible, excluded, clear.</p></aside>
      <section className="game-panel board-panel"><PanelTitle icon={<span className="nine">9×9</span>} text="Sudoku Board"/>
        <div className="v2-sudoku">{game.board.map((value,index)=>{const row=Math.floor(index/9),col=index%9,related=cell!==null&&(Math.floor(cell/9)===row||cell%9===col),bad=value!==0&&value!==game.solution[index];return <button key={index} onClick={()=>{setCell(index);tone()}} className={`${cell===index?"selected":""} ${related?"related":""} ${game.puzzle[index]?"given":""} ${bad?"bad":""} ${col%3===2&&col<8?"box-r":""} ${row%3===2&&row<8?"box-b":""}`}>{value||<span className="notes">{[1,2,3,4,5,6,7,8,9].map(number=><i key={number}>{game.notes[index]?.includes(number)?number:""}</i>)}</span>}</button>})}</div>
        <div className="board-tools"><button onClick={undo} disabled={!past.length}><Undo2/>Undo</button><button onClick={redo} disabled={!future.length}><Redo2/>Redo</button><button className={noteMode?"active":""} onClick={()=>setNoteMode(value=>!value)}>✎ Notes</button><button onClick={hint}><Lightbulb/>Hint</button><button onClick={()=>cell!==null&&setValue(cell,0)}><Eraser/>Erase</button></div>
        <div className="v2-numbers">{[1,2,3,4,5,6,7,8,9].map(number=><motion.button whileTap={{scale:.82}} key={number} onClick={()=>cell!==null&&setValue(cell,number)}>{number}</motion.button>)}</div>
        <AnimatePresence>{game.sudokuComplete&&!celebrated&&<motion.div className="board-celebration" initial={{scale:.7,opacity:0}} animate={{scale:1,opacity:1}} exit={{opacity:0}}><span>🎉</span><b>Sudoku solved!</b><small>The witness notes and deduction board are open.</small><button onClick={()=>setCelebrated(true)}>Continue investigating</button></motion.div>}</AnimatePresence>
      </section>
      <aside className="game-panel clue-panel"><PanelTitle icon={<span>📜</span>} text="Witness Notes"/><div className={`v2-clues ${game.sudokuComplete?"":"concealed"}`}>{game.clues.map((clue,index)=><article key={clue.id}><b>{String(index+1).padStart(2,"0")}</b><p>{game.sudokuComplete?clue.text:"Finish the Sudoku to reveal this note."}</p></article>)}</div>{!game.sudokuComplete&&<div className="clue-lock">🔒<b>Notes are sealed</b><span>Solve the number board first.</span></div>}</aside>
    </section>
    <section className={`detective-board ${game.sudokuComplete?"":"disabled"}`}><div className="detective-title"><span><PawPrint/> Detective Board</span><p>Choose your final answer. Right-click is not needed; use the small note button to mark possibilities.</p></div><div className="deduction-columns"><Deduction title="WHO" values={cats} selected={game.selectedAnswer.catId} marks={game.deductionMarks??{}} icon={value=>value.emoji} choose={id=>selectAnswer("catId",id)} mark={mark}/><Deduction title="WHERE" values={locations} selected={game.selectedAnswer.locationId} marks={game.deductionMarks??{}} icon={value=>value.icon} choose={id=>selectAnswer("locationId",id)} mark={mark}/><Deduction title="WHAT" values={items} selected={game.selectedAnswer.itemId} marks={game.deductionMarks??{}} icon={value=>value.icon} choose={id=>selectAnswer("itemId",id)} mark={mark}/></div><button className="submit-deduction" disabled={Object.keys(game.selectedAnswer).filter(key=>game.selectedAnswer[key as keyof Answer]).length<3} onClick={submit}><PawPrint/> Present Deduction <Check/></button></section>
    <AnimatePresence>{wrong&&<motion.div className="modal-layer" initial={{opacity:0}} animate={{opacity:1}}><motion.div className="wrong-card" initial={{scale:.75}} animate={{scale:1}}><motion.span animate={settings.animations?{rotate:[0,-9,9,-7,7,0]}:{}}>🙀</motion.span><h2>Something does not fit</h2><p>{mysteryCase.failureText}</p><button onClick={()=>setWrong(false)}>Review my notes</button></motion.div></motion.div>}</AnimatePresence>
  </main>;
}

function PanelTitle({icon,text}:{icon:React.ReactNode;text:string}){return <div className="v2-panel-title"><span>{icon}{text}</span></div>}
function Deduction<T extends {id:string;name:string}>({title,values,selected,marks,icon,choose,mark}:{title:string;values:T[];selected?:string;marks:Record<string,DeductionMark>;icon:(value:T)=>string;choose:(id:string)=>void;mark:(id:string)=>void}){return <div className="deduction-column"><h3>{title}</h3><div>{values.map(value=><article key={value.id} className={`${selected===value.id?"selected":""} ${marks[value.id]??""}`}><button className="answer-choice" onClick={()=>choose(value.id)}><span>{icon(value)}</span><b>{value.name}</b></button><button aria-label={`Mark ${value.name}`} className="note-mark" onClick={()=>mark(value.id)}>{marks[value.id]==="excluded"?"×":marks[value.id]==="possible"?"?":"·"}</button></article>)}</div></div>}
