import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Float, Sparkles, useScroll } from "@react-three/drei";
import * as THREE from "three";
import { prefersReducedMotion, seededRandom } from "../lib/motion";
import { PaperTraveller } from "./PaperTraveller";
import { scrollBridge } from "../lib/scrollBridge";
import { THEMES, DRESSES, GENDERS } from "../data/scenes";
import { MountainSet, SeaSet, SkySet, SmoothMaterial, Grow } from "./Sets";

function Tree({position,scale=1,tone="#286044",flowering=false,pathT=0,dragRef}) {
 const forestRef=useRef();
 const [leafVariant,setLeafVariant]=useState(0);
 const leafTone=leafVariant===0?tone:leafVariant===1?"#78964c":"#a36d49";
 const scroll=useScroll();
 useFrame(({clock})=>{
  if(!forestRef.current)return;
  // Gentle wind sway, offset per tree so the forest never moves in lockstep.
  forestRef.current.rotation.z=prefersReducedMotion?0:Math.sin(clock.elapsedTime*.7+position[0]*1.3)*.014;
  // Keep a small moving clearing around the traveller so trunks never hide him.
  const distance=Math.abs(scroll.offset-pathT);
  forestRef.current.visible=distance>.052;
 });
 return <group ref={forestRef} position={position} scale={scale} onClick={(e)=>{e.stopPropagation();if(dragRef?.current?.moved)return;setLeafVariant(v=>(v+1)%3)}} onPointerOver={(e)=>{e.stopPropagation();forestRef.current?.scale?.setScalar(scale*1.06)}} onPointerOut={()=>forestRef.current?.scale?.setScalar(scale)}>
 <mesh position={[0,.92,0]} castShadow><cylinderGeometry args={[.1,.18,1.85,7]}/><meshStandardMaterial color="#634b37" roughness={1}/></mesh>
 <mesh position={[-.28,1.45,0]} rotation={[0,0,-.48]}><cylinderGeometry args={[.045,.065,.92,6]}/><meshStandardMaterial color="#634b37" roughness={1}/></mesh>
 <mesh position={[.3,1.55,.02]} rotation={[0,0,.42]}><cylinderGeometry args={[.04,.06,.86,6]}/><meshStandardMaterial color="#634b37" roughness={1}/></mesh>
 <mesh position={[0,2.05,0]} castShadow><icosahedronGeometry args={[.82,1]}/><meshStandardMaterial color={leafTone} roughness={1} flatShading/></mesh>
 <mesh position={[-.48,1.88,.12]} castShadow scale={[.78,.72,.76]}><icosahedronGeometry args={[.68,1]}/><meshStandardMaterial color="#36764b" roughness={1} flatShading/></mesh>
 <mesh position={[.47,1.93,-.06]} castShadow scale={[.8,.76,.78]}><icosahedronGeometry args={[.7,1]}/><meshStandardMaterial color="#23583c" roughness={1} flatShading/></mesh>
 <mesh position={[.04,2.57,-.02]} castShadow scale={[.68,.65,.68]}><icosahedronGeometry args={[.62,1]}/><meshStandardMaterial color="#43814e" roughness={1} flatShading/></mesh>
 {flowering&&[[.48,2.18,.2],[-.42,2.3,.18],[.12,2.62,.28],[-.2,1.92,.48]].map((p,i)=><mesh key={i} position={p} castShadow><sphereGeometry args={[.13,7,6]}/><meshStandardMaterial color={i%2?"#d95c65":"#c84d5a"} roughness={1} flatShading/></mesh>)}
</group>}
function Bamboo({position,scale=1}){return <group position={position} scale={scale}>
 {Array.from({length:5},(_,i)=><group key={i} position={[(i-2)*.16,0,(i%2)*.12]} rotation={[0,0,(i-2)*.055]}>
  <mesh position={[0,1.12,0]} castShadow><cylinderGeometry args={[.035,.05,2.25,6]}/><meshStandardMaterial color="#68784a" roughness={1}/></mesh>
  {[.35,.88,1.42,1.96].map((y,j)=><mesh key={j} position={[0,y,0]}><cylinderGeometry args={[.051,.051,.035,6]}/><meshStandardMaterial color="#a2a36a" roughness={1}/></mesh>)}
  <mesh position={[.16,1.78,.02]} rotation={[0,0,-.9]}><coneGeometry args={[.1,.66,5]}/><meshStandardMaterial color="#39764a" roughness={1} flatShading/></mesh>
  <mesh position={[-.15,1.94,-.02]} rotation={[0,0,.82]}><coneGeometry args={[.09,.6,5]}/><meshStandardMaterial color="#4d8750" roughness={1} flatShading/></mesh>
 </group>)}
</group>}
function Fern({position,scale=1}){return <group position={position} scale={scale}>
 {Array.from({length:6},(_,i)=>{const a=i*Math.PI/3;return <group key={i} rotation={[0,a,0]}>
  <mesh position={[0,.28,.2]} rotation={[-.48,0,0]}><cylinderGeometry args={[.012,.02,.55,5]}/><meshStandardMaterial color="#477447" roughness={1}/></mesh>
  <mesh position={[0,.43,.34]} rotation={[-.12,0,0]} scale={[.16,.48,.09]}><icosahedronGeometry args={[1,1]}/><meshStandardMaterial color={i%2?"#4c8a50":"#367342"} roughness={1} flatShading/></mesh>
  <mesh position={[.11,.34,.16]} rotation={[0,0,-.7]} scale={[.12,.29,.07]}><icosahedronGeometry args={[1,1]}/><meshStandardMaterial color="#5c9654" roughness={1} flatShading/></mesh>
 </group>;})}
</group>}
function Hill({position,scale,color}){return <mesh position={position} scale={scale} castShadow receiveShadow><sphereGeometry args={[1,8,6]}/><meshStandardMaterial color={color} roughness={1} flatShading/></mesh>}
function Cloud({position,scale=1,drift=.7,speed=.08}){const ref=useRef();useFrame(({clock})=>{if(ref.current&&!prefersReducedMotion)ref.current.position.x=position[0]+Math.sin(clock.elapsedTime*speed+position[2])*drift});return <group ref={ref} position={position} scale={scale}>{[[0,0,0],[-.42,-.06,0],[.4,-.04,0],[.1,.2,0]].map((p,i)=><mesh key={i} position={p}><sphereGeometry args={[.38,8,6]}/><meshStandardMaterial color="#aeb8a8" roughness={1} flatShading/></mesh>)}</group>}
// Paper leaves drifting down through the forest, drawn as one instanced mesh.
function FallingLeaves({count=46}){
 const ref=useRef();
 const dummy=useMemo(()=>new THREE.Object3D(),[]);
 const leaves=useMemo(()=>{const r=seededRandom(7);return Array.from({length:count},()=>({x:(r()-.5)*20,y:r()*8,z:4-r()*26,speed:.25+r()*.35,sway:.4+r()*.8,phase:r()*6.28,spin:(r()-.5)*1.6,size:.1+r()*.1}))},[count]);
 useLayoutEffect(()=>{const palette=["#78964c","#a2b994","#e39a70","#d95c65","#eae2d2"].map(c=>new THREE.Color(c));leaves.forEach((_,i)=>ref.current.setColorAt(i,palette[i%palette.length]));ref.current.instanceColor.needsUpdate=true},[leaves]);
 useFrame(({clock})=>{
  const t=prefersReducedMotion?0:clock.elapsedTime;
  leaves.forEach((d,i)=>{
   dummy.position.set(d.x+Math.sin(t*d.sway+d.phase)*.8,((d.y-t*d.speed)%8+8)%8,d.z+Math.cos(t*d.sway*.7+d.phase)*.4);
   dummy.rotation.set(t*d.spin+d.phase,t*d.spin*.7,t*d.spin*1.2);
   dummy.scale.set(d.size,d.size*1.7,d.size);
   dummy.updateMatrix();
   ref.current.setMatrixAt(i,dummy.matrix);
  });
  ref.current.instanceMatrix.needsUpdate=true;
 });
 return <instancedMesh ref={ref} args={[null,null,count]} frustumCulled={false}><circleGeometry args={[.6,4]}/><meshStandardMaterial side={THREE.DoubleSide} roughness={1} flatShading/></instancedMesh>
}
function MountainPeak({position,scale=1,tone="#315b42"}){return <group position={position} scale={scale}>
 <mesh position={[0,1.05,0]} castShadow receiveShadow><coneGeometry args={[2.25,3.9,6]}/><meshStandardMaterial color={tone} roughness={1} flatShading/></mesh>
 <mesh position={[-1.12,.58,.28]} castShadow receiveShadow><coneGeometry args={[1.45,2.65,6]}/><meshStandardMaterial color="#3b6848" roughness={1} flatShading/></mesh>
 <mesh position={[.88,.48,-.18]} castShadow receiveShadow><coneGeometry args={[1.22,2.3,6]}/><meshStandardMaterial color="#47764c" roughness={1} flatShading/></mesh>
 <mesh position={[0,.28,.82]} castShadow scale={[1.2,.42,.55]}><icosahedronGeometry args={[1,1]}/><meshStandardMaterial color="#27573b" roughness={1} flatShading/></mesh>
</group>}
function makeTrailGeometry(curve,width=.56){
 const segments=260,positions=[],indices=[];
 for(let i=0;i<=segments;i++){
  const t=i/segments,p=curve.getPointAt(t),tangent=curve.getTangentAt(t).normalize();
  const side=new THREE.Vector3(tangent.z,0,-tangent.x).normalize();
  positions.push(p.x+side.x*width,p.y+.025,p.z+side.z*width);
  positions.push(p.x-side.x*width,p.y+.025,p.z-side.z*width);
  if(i<segments){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
 geometry.setIndex(indices);
 geometry.computeVertexNormals();
 return geometry;
}
export function PaperWorld({ theme = THEMES.jungle, outfit = DRESSES.boy.newari, gender = GENDERS.boy, ride = "walk", halo = false, gesture = "auto" }){
 const scroll=useScroll(),traveller=useRef(),mouseRig=useRef();
 const dragRef=useRef({active:false,moved:false,lastX:0,lastY:0,x:0,y:0});
 const { size } = useThree();
 const frames=useRef(0);
 const path=useMemo(()=>new THREE.CatmullRomCurve3([new THREE.Vector3(-1.8,.15,3),new THREE.Vector3(1.7,.15,0),new THREE.Vector3(-1.4,.15,-3),new THREE.Vector3(1.8,.15,-6),new THREE.Vector3(-1.6,.15,-9),new THREE.Vector3(1.5,.15,-12),new THREE.Vector3(-1.5,.15,-15),new THREE.Vector3(0,.15,-19)]),[]);
 const trail=useMemo(()=>makeTrailGeometry(path,.56),[path]);
 useFrame(({pointer})=>{
  const t=scroll.offset;
  // Tell the loader the 3D scene has produced real frames (shaders compiled).
  if(frames.current<12&&++frames.current===12)scrollBridge.setSceneReady();
  if(mouseRig.current){
   mouseRig.current.rotation.y += (pointer.x * 0.018 - mouseRig.current.rotation.y) * 0.012;
   mouseRig.current.rotation.x += (-pointer.y * 0.01 - mouseRig.current.rotation.x) * 0.012;
   const sceneOffset = size.width < 760 ? 1.4 : 4.15;
   mouseRig.current.position.x += (sceneOffset + pointer.x * 0.065 + dragRef.current.x - mouseRig.current.position.x) * 0.012;
   mouseRig.current.position.y += (-0.42 + pointer.y * 0.035 + dragRef.current.y - mouseRig.current.position.y) * 0.012;
  }
  if(traveller.current){
   const progress=Math.min(.999,t);
   const p=path.getPointAt(progress);
   const tangent=path.getTangentAt(progress);
   traveller.current.position.set(p.x,p.y,p.z);
   traveller.current.rotation.y=Math.atan2(tangent.x,tangent.z);
   // Keep approximately the same screen size despite travelling away from the fixed camera.
   const cameraDepth=THREE.MathUtils.clamp((4.6-p.y)*.333+(13-p.z)*.943,10.5,32);
   const startDepth=(4.6-.15)*.333+(13-3)*.943;
   const scale=THREE.MathUtils.clamp(cameraDepth/startDepth,1,2.9);
   traveller.current.scale.setScalar(scale);
  }
 });
 const sceneScale = size.width < 390 ? 0.62 : size.width < 760 ? 0.7 : size.width < 1024 ? 0.78 : 0.86;
 return <group ref={mouseRig} position={[size.width < 390 ? 0.9 : size.width < 760 ? 1.15 : size.width < 1024 ? 2.7 : 4.15,-0.42,0]} scale={sceneScale}
  onPointerDown={(e)=>{dragRef.current.active=true;dragRef.current.moved=false;dragRef.current.lastX=e.nativeEvent.clientX;dragRef.current.lastY=e.nativeEvent.clientY;e.target.setPointerCapture?.(e.pointerId);}}
  onPointerMove={(e)=>{if(!dragRef.current.active)return;const dx=e.nativeEvent.clientX-dragRef.current.lastX,dy=e.nativeEvent.clientY-dragRef.current.lastY;if(Math.abs(dx)+Math.abs(dy)>3)dragRef.current.moved=true;if(dragRef.current.moved){dragRef.current.x+=dx*.009;dragRef.current.y-=dy*.009;}dragRef.current.lastX=e.nativeEvent.clientX;dragRef.current.lastY=e.nativeEvent.clientY;}}
  onPointerUp={()=>{dragRef.current.active=false;}}
  onPointerCancel={()=>{dragRef.current.active=false;}}>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.14,-8]} receiveShadow><planeGeometry args={[200,200]}/><SmoothMaterial color={theme.ground} roughness={1}/></mesh>
  <mesh geometry={trail} receiveShadow><SmoothMaterial color={theme.trail} roughness={1} side={THREE.DoubleSide} flatShading/></mesh>
  {theme.id === "jungle" && (<>
  <Hill position={[-6,-.35,-5]} scale={[4,1.6,5]} color="#284f37"/><Hill position={[6,-.4,-10]} scale={[5,2,6]} color="#244b36"/><Hill position={[-5,-.6,-17]} scale={[5,2,5]} color="#31583b"/>
  {/* Layered paper-cut mountain peaks sit behind the trail, keeping the original palette. */}
  <MountainPeak position={[-6.8,-.65,-8.2]} scale={[1.6,1.15,1.35]} tone="#28553a"/>
  <MountainPeak position={[5.5,-.72,-11.8]} scale={[1.9,1.35,1.55]} tone="#2e6040"/>
  <MountainPeak position={[-5.4,-.78,-17.5]} scale={[2.05,1.45,1.7]} tone="#315c3d"/>
  <MountainPeak position={[5.9,-.8,-19.2]} scale={[2.2,1.5,1.8]} tone="#28533a"/>
  {/* Exposed mountain trail: rock faces flank the path, with no arch, roof, or tunnel. */}
  {Array.from({length:22},(_,i)=>{const u=.12+i*.035;const p=path.getPointAt(Math.min(.98,u));const tangent=path.getTangentAt(Math.min(.98,u));return <group key={i} position={[p.x,p.y,p.z]} rotation={[0,Math.atan2(tangent.x,tangent.z),0]}>
   {[-1,1].map((side,j)=><group key={side} position={[side*(2.05+(i%3)*.12),-.08,0]}>
    <mesh position={[0,.55,0]} castShadow receiveShadow scale={[.52+(i%2)*.1,.52+(i%3)*.08,.62]}><icosahedronGeometry args={[1,1]}/><meshStandardMaterial color={j?(i%2?"#345c40":"#467049"):(i%2?"#52764b":"#3b6847")} roughness={1} flatShading/></mesh>
    <mesh position={[side*.35,1.18,-.12]} castShadow scale={[.32,.38,.42]}><dodecahedronGeometry args={[1,0]}/><meshStandardMaterial color="#648050" roughness={1} flatShading/></mesh>
    <mesh position={[-side*.28,.22,.38]} castShadow scale={[.42,.38,.48]}><icosahedronGeometry args={[1,0]}/><meshStandardMaterial color="#4b5b53" roughness={1} flatShading/></mesh>
   </group>)}
  </group>;})}
  {/* Lush Nepali forest stays dense at the edges, with a wide open sightline through the middle. */}
  {Array.from({length:15},(_,i)=>{const u=.035+i*.066,p=path.getPointAt(Math.min(.97,u)),tangent=path.getTangentAt(Math.min(.97,u)),side=new THREE.Vector3(tangent.z,0,-tangent.x).normalize();return <group key={i}>
   {[-1,1].map((sign,j)=><Tree key={sign} dragRef={dragRef} pathT={u} position={[p.x+side.x*sign*(4.45+(i%3)*.42),-.12,p.z+side.z*sign*(4.45+(i%3)*.42)]} scale={.72+((i+j)%3)*.12} tone={(i+j)%2?"#286044":"#347449"} flowering={i%5===0&&j===0}/>)}
   {i%3===0&&<Bamboo position={[p.x+side.x*(i%2?6.8:-6.8),-.12,p.z+side.z*(i%2?6.8:-6.8)]} scale={.58+(i%3)*.08}/>}
  </group>;})}
  {/* Low ferns are fewer, smaller and farther off the walking line so they don't cover the boy. */}
  {Array.from({length:10},(_,i)=>{const u=.045+i*.095,p=path.getPointAt(Math.min(.97,u)),tangent=path.getTangentAt(Math.min(.97,u)),side=new THREE.Vector3(tangent.z,0,-tangent.x).normalize(),sign=i%2?1:-1;return <Fern key={i} position={[p.x+side.x*sign*1.75,.0,p.z+side.z*sign*1.75]} scale={.32+(i%3)*.055}/>;})}

  {/* Small trail-edge stones make the route read as a footpath rather than a tube. */}
  {Array.from({length:34},(_,i)=>{const u=.035+i*.027,p=path.getPointAt(u),tangent=path.getTangentAt(u),side=new THREE.Vector3(tangent.z,0,-tangent.x).normalize(),sign=i%2?1:-1;return <mesh key={i} position={[p.x+side.x*sign*.63,p.y+.045,p.z+side.z*sign*.63]} rotation={[.08,i*.7,.12]} scale={[.15+(i%3)*.035,.075,.12+(i%2)*.025]} castShadow><dodecahedronGeometry args={[1,0]}/><meshStandardMaterial color={i%2?"#786f5c":"#94836a"} roughness={1} flatShading/></mesh>;})}
  <FallingLeaves/><Sparkles count={70} scale={[14,4,26]} position={[0,2,-8]} size={5} speed={prefersReducedMotion?0:.35} opacity={.9} color="#f2cf91"/>
  <Cloud position={[-4,4,-3]} scale={1.1}/><Cloud position={[4.5,5,-9]} scale={.8}/><Cloud position={[-3.5,4.5,-16]} scale={1.2}/><Cloud position={[6,3.2,-21]} scale={1.5}/>
  <Float speed={1.1} rotationIntensity={.08} floatIntensity={.16}><mesh position={[-3.4,1.9,-2]}><dodecahedronGeometry args={[.52,0]}/><meshStandardMaterial color="#b89a60" roughness={1} flatShading/></mesh></Float>
  </>)}
  {theme.id === "mountain" && <Grow><MountainSet path={path}/></Grow>}
  {theme.id === "sea" && <Grow><SeaSet path={path}/></Grow>}
  {theme.id === "sky" && <Grow><SkySet path={path}/></Grow>}
  <group ref={traveller}><PaperTraveller dragRef={dragRef} outfit={outfit} gender={gender} ride={ride} halo={halo} gesture={gesture}/></group>{theme.id === "jungle" && <Hill position={[0,-.7,-24]} scale={[12,2.8,7]} color="#35443a"/>}
 </group>
}