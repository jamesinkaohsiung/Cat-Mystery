"use client";
import { useRef } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import type { Point } from "../lib/sceneViewport";
export function useSceneGestures({pan,zoom}:{pan:(dx:number,dy:number)=>void;zoom:(delta:number,anchor:Point)=>void}){
 const points=useRef(new Map<number,Point>()),lastDistance=useRef<number|null>(null);
 const down=(event:ReactPointerEvent<HTMLElement>)=>{if((event.target as Element).closest("[data-scene-cell]"))return;points.current.set(event.pointerId,{x:event.clientX,y:event.clientY});try{event.currentTarget.setPointerCapture?.(event.pointerId)}catch{return}};
 const move=(event:ReactPointerEvent<HTMLElement>)=>{const previous=points.current.get(event.pointerId);if(!previous)return;const next={x:event.clientX,y:event.clientY};points.current.set(event.pointerId,next);const active=[...points.current.values()];if(active.length===1){pan(next.x-previous.x,next.y-previous.y);return}if(active.length===2){event.preventDefault();const distance=Math.hypot(active[0].x-active[1].x,active[0].y-active[1].y),anchor={x:(active[0].x+active[1].x)/2,y:(active[0].y+active[1].y)/2};if(lastDistance.current!==null)zoom((distance-lastDistance.current)/180,anchor);lastDistance.current=distance}};
 const end=(event:ReactPointerEvent<HTMLElement>)=>{points.current.delete(event.pointerId);lastDistance.current=null;try{if(event.currentTarget.hasPointerCapture?.(event.pointerId))event.currentTarget.releasePointerCapture?.(event.pointerId)}catch{return}};
 return {onPointerDown:down,onPointerMove:move,onPointerUp:end,onPointerCancel:end};
}
