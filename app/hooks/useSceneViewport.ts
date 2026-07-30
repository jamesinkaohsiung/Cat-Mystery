"use client";
import { useEffect, useState } from "react";
import { clampPan, clampScale, zoomAtPoint, type Point, type SceneView } from "../lib/sceneViewport";
export function useSceneViewport(caseId:string){
 const [view,setView]=useState<SceneView>({scale:1,x:0,y:0});
 useEffect(()=>{queueMicrotask(()=>setView({scale:1,x:0,y:0}))},[caseId]);
 const zoom=(delta:number,anchor:Point={x:0,y:0})=>setView(value=>zoomAtPoint(value,value.scale+delta,anchor));
 const pan=(dx:number,dy:number,viewport:Point,content:Point)=>setView(value=>clampPan({...value,x:value.x+dx,y:value.y+dy},viewport,content));
 return {view,setView,zoom,pan,reset:()=>setView({scale:1,x:0,y:0}),fit:(scale=1)=>setView({scale:clampScale(scale),x:0,y:0})};
}
