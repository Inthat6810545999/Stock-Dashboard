'use client';
import {useEffect,useRef,useState,type PointerEvent as ReactPointerEvent} from 'react';

export function HedgehogPet({motion,language}:{motion:boolean;language:'en'|'th'}){
 const hostRef=useRef<HTMLDivElement>(null);
 const petRef=useRef<HTMLDivElement>(null);
 const [fallback,setFallback]=useState(false);
 const [position,setPosition]=useState<{left:number;top:number}|null>(null);
 const [jumpToken,setJumpToken]=useState(0);
 const jumpRef=useRef(jumpToken);
 const dragRef=useRef<{offsetX:number;offsetY:number;startX:number;startY:number;width:number;height:number;moved:boolean}|null>(null);
 const suppressClick=useRef(false);
 useEffect(()=>{jumpRef.current=jumpToken},[jumpToken]);
 useEffect(()=>{
  const clamp=()=>setPosition(current=>{
   if(!current)return current;
   const rect=petRef.current?.getBoundingClientRect(),width=rect?.width??110,height=rect?.height??110;
   const next={left:Math.max(8,Math.min(window.innerWidth-width-8,current.left)),top:Math.max(8,Math.min(window.innerHeight-height-8,current.top))};
   return next.left===current.left&&next.top===current.top?current:next;
  });
  window.addEventListener('resize',clamp);return()=>window.removeEventListener('resize',clamp);
 },[]);
 useEffect(()=>{
  const host=hostRef.current;if(!host)return;
  let disposed=false,frame=0,observer:ResizeObserver|undefined,renderer:import('three').WebGLRenderer|undefined;
  let scene:import('three').Scene|undefined;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  void Promise.all([import('three'),import('three/addons/loaders/GLTFLoader.js')]).then(([THREE,{GLTFLoader}])=>{
   if(disposed)return;
   try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})}catch{setFallback(true);return}
   renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
   renderer.outputColorSpace=THREE.SRGBColorSpace;
   renderer.toneMapping=THREE.ACESFilmicToneMapping;
   renderer.toneMappingExposure=1.45;
   host.appendChild(renderer.domElement);
   scene=new THREE.Scene();
   const camera=new THREE.PerspectiveCamera(36,1,.1,20);camera.position.set(0,.05,5.6);camera.lookAt(0,0,0);
   scene.add(new THREE.HemisphereLight(0xffffff,0x9889a2,2.7));
   const key=new THREE.DirectionalLight(0xffffff,3);key.position.set(-3,5,5);scene.add(key);
   const rim=new THREE.DirectionalLight(0xdab9ff,1.7);rim.position.set(3,3,-4);scene.add(rim);
   const pet=new THREE.Group();scene.add(pet);
   new GLTFLoader().load('/models/nexai-hedgehog.glb',gltf=>{
    if(disposed){gltf.scene.traverse(object=>{if('geometry'in object&&object.geometry instanceof THREE.BufferGeometry)object.geometry.dispose()});return}
    const bounds=new THREE.Box3().setFromObject(gltf.scene),size=bounds.getSize(new THREE.Vector3());
    if(!size.y){setFallback(true);return}
    gltf.scene.position.sub(bounds.getCenter(new THREE.Vector3()));
    const normalized=new THREE.Group();normalized.add(gltf.scene);normalized.scale.setScalar(2.65/size.y);normalized.rotation.y=Math.PI;pet.add(normalized);
   },undefined,()=>{if(!disposed)setFallback(true)});
   const resize=()=>{if(!renderer)return;const width=host.clientWidth||180,height=host.clientHeight||180;renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix()};
   observer=new ResizeObserver(resize);observer.observe(host);resize();
   const clock=new THREE.Clock();let seenJump=jumpRef.current,jumpStartedAt=-Infinity;
   const draw=()=>{
    if(!renderer||!scene||disposed)return;
    const animate=motion&&!reduced.matches;
    const time=clock.getElapsedTime();
    if(jumpRef.current!==seenJump){seenJump=jumpRef.current;jumpStartedAt=time}
    if(animate&&document.visibilityState==='visible'){
     const beat=time*4.8,bounce=Math.pow(Math.max(0,Math.sin(beat)),2),step=Math.sin(beat*.5);
     pet.position.set(step*.13,bounce*.1,0);pet.rotation.set(Math.sin(beat)*.04,0,step*.12);pet.scale.set(1+bounce*.02,1-bounce*.025,1);
     const progress=(time-jumpStartedAt)/.85;
     if(progress>=0&&progress<1){const eased=progress*progress*(3-2*progress);pet.rotation.x+=Math.PI*2*eased;pet.position.y+=Math.sin(Math.PI*progress)*.38}
    }else{pet.position.set(0,0,0);pet.rotation.set(0,0,0);pet.scale.set(1,1,1)}
    renderer.render(scene,camera);
    frame=animate&&document.visibilityState==='visible'?requestAnimationFrame(draw):0;
   };
   draw();
   const onVisibility=()=>{if(!disposed&&document.visibilityState==='visible'&&!frame)draw()};
   document.addEventListener('visibilitychange',onVisibility);
   cleanupVisibility=()=>document.removeEventListener('visibilitychange',onVisibility);
  }).catch(()=>{if(!disposed)setFallback(true)});
  let cleanupVisibility=()=>{};
  return()=>{disposed=true;cancelAnimationFrame(frame);observer?.disconnect();cleanupVisibility();scene?.traverse(object=>{if('geometry'in object&&object.geometry&&typeof object.geometry==='object'&&'dispose'in object.geometry)(object.geometry as {dispose:()=>void}).dispose();if('material'in object&&object.material){const materials=Array.isArray(object.material)?object.material:[object.material];for(const material of materials)if(material&&typeof material==='object'&&'dispose'in material)(material as {dispose:()=>void}).dispose()}});renderer?.dispose();renderer?.domElement.remove()};
 },[motion]);
 function pointerDown(event:ReactPointerEvent<HTMLDivElement>){
  const rect=event.currentTarget.getBoundingClientRect();
  dragRef.current={offsetX:event.clientX-rect.left,offsetY:event.clientY-rect.top,startX:event.clientX,startY:event.clientY,width:rect.width,height:rect.height,moved:false};
  suppressClick.current=false;
  event.currentTarget.setPointerCapture(event.pointerId);
 }
 function pointerMove(event:ReactPointerEvent<HTMLDivElement>){
  const drag=dragRef.current;if(!drag)return;
  if(!drag.moved&&Math.hypot(event.clientX-drag.startX,event.clientY-drag.startY)<4)return;
  drag.moved=true;suppressClick.current=true;
  setPosition({left:Math.max(8,Math.min(window.innerWidth-drag.width-8,event.clientX-drag.offsetX)),top:Math.max(8,Math.min(window.innerHeight-drag.height-8,event.clientY-drag.offsetY))});
 }
 function jump(){if(!suppressClick.current)setJumpToken(value=>value+1)}
 return <div ref={petRef} className={`toppick-ai-pet ${position?'pet-floating':''}`} style={position??undefined} role="button" tabIndex={0} aria-label={language==='th'?'เม่นผู้ช่วย แตะให้กระโดดหรือลากเพื่อย้าย':'Hedgehog companion. Click to jump or drag to move.'} title={language==='th'?'แตะให้กระโดด · ลากเพื่อย้าย':'Click to jump · drag to move'} onClick={jump} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();setJumpToken(value=>value+1)}}} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={()=>{dragRef.current=null}} onPointerCancel={()=>{dragRef.current=null}}><div className="toppick-ai-pet-glow" aria-hidden="true"/><div className="toppick-ai-pet-canvas" ref={hostRef} aria-hidden="true">{fallback&&<span className="toppick-ai-pet-fallback">🦔</span>}</div></div>;
}
