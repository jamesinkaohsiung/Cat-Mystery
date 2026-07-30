"use client";
import { Brain, PawPrint, Sparkles } from "lucide-react";
import difficultyData from "../../data/difficulty.json";
import type { Difficulty } from "../../types/game";
export function NewGameScreen({onChoose}:{onChoose:(difficulty:Difficulty)=>void}){return <main className="screen narrow-screen"><div className="screen-heading"><span className="kicker"><PawPrint/>New investigation</span><h1>Choose your pace</h1><p>You can replay unlocked cases at any difficulty from the archive.</p></div><div className="difficulty-grid">{(Object.keys(difficultyData) as Difficulty[]).map((difficulty,index)=><button key={difficulty} onClick={()=>onChoose(difficulty)} className={difficulty}><span>{index<2?<Sparkles/>:<Brain/>}</span><b>{difficultyData[difficulty].label}</b><small>{difficultyData[difficulty].clues} Sudoku givens</small><i>{difficultyData[difficulty].threeStarSeconds/60} min for three stars</i></button>)}</div></main>}
