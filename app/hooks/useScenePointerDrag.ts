"use client";
import { useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import type { CellId } from "../types/scene";
type DragState={suspectId:string;pointerId:number;startX:number;startY:number;x:number;y:number;dragging:boolean}|null;
export function useScenePointerDrag({onDrop,onCancel,onReturn}:{onDrop:(suspectId:string,cellId:CellId)=>boolean;onCancel?:()=>void;onReturn:(suspectId:string)=>void}){
 const [drag,setDrag]=useState<DragState>(null),state=useRef<DragState>(null);
 const begin=(suspectId:string)=>(event:ReactPointerEvent<HTMLElement>)=>{const next={suspectId,pointerId:event.pointerId,startX:event.clientX,startY:event.clientY,x:event.clientX,y:event.clientY,dragging:false};state.current=next;setDrag(next);try{event.currentTarget.setPointerCapture?.(event.pointerId)}catch{return}};
 const move=(event:ReactPointerEvent<HTMLElement>)=>{const current=state.current;if(!current||current.pointerId!==event.pointerId)return;const dragging=current.dragging||Math.hypot(event.clientX-current.startX,event.clientY-current.startY)>8,next={...current,x:event.clientX,y:event.clientY,dragging};state.current=next;setDrag(next);if(dragging)event.preventDefault()};
 const finish=(event:ReactPointerEvent<HTMLElement>)=>{const current=state.current;if(!current||current.pointerId!==event.pointerId)return;try{if(event.currentTarget.hasPointerCapture?.(event.pointerId))event.currentTarget.releasePointerCapture?.(event.pointerId)}catch{onCancel?.()}if(current.dragging){const target=document.elementFromPoint(event.clientX,event.clientY)?.closest<HTMLElement>("[data-scene-cell],[data-suspect-tray]");const cell=target?.dataset.sceneCell as CellId|undefined;if(cell)onDrop(current.suspectId,cell);else if(target?.dataset.suspectTray!==undefined)onReturn(current.suspectId);else onCancel?.()}state.current=null;setDrag(null)};
 const cancel=(event:ReactPointerEvent<HTMLElement>)=>{if(state.current?.pointerId!==event.pointerId)return;state.current=null;setDrag(null);onCancel?.()};
 return {drag,handlersFor:(suspectId:string)=>({onPointerDown:begin(suspectId),onPointerMove:move,onPointerUp:finish,onPointerCancel:cancel})};
}
