export type SceneView={scale:number;x:number;y:number};
export type Point={x:number;y:number};
export const MIN_SCENE_SCALE=.75,MAX_SCENE_SCALE=2.5;
export const clampScale=(scale:number)=>Math.min(MAX_SCENE_SCALE,Math.max(MIN_SCENE_SCALE,scale));
export const screenToScene=(point:Point,view:SceneView,origin:Point):Point=>({x:(point.x-origin.x-view.x)/view.scale,y:(point.y-origin.y-view.y)/view.scale});
export const sceneToScreen=(point:Point,view:SceneView,origin:Point):Point=>({x:origin.x+view.x+point.x*view.scale,y:origin.y+view.y+point.y*view.scale});
export const zoomAtPoint=(view:SceneView,nextScale:number,anchor:Point):SceneView=>{
 const scale=clampScale(nextScale),ratio=scale/view.scale;
 return {scale,x:anchor.x-(anchor.x-view.x)*ratio,y:anchor.y-(anchor.y-view.y)*ratio};
};
export const clampPan=(view:SceneView,viewport:Point,content:Point):SceneView=>{
 const width=content.x*view.scale,height=content.y*view.scale,margin=48;
 return {...view,x:Math.min(margin,Math.max(viewport.x-width-margin,view.x)),y:Math.min(margin,Math.max(viewport.y-height-margin,view.y))};
};
