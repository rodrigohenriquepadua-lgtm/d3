import React, {useEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';

type Person = {quem: string; x?: number; y?: number; escala?: number; pose?: string; expressao?: string; virado?: boolean; capacete?: boolean; lanca?: boolean; funda?: boolean; cair?: string};
type Scene = {cenario?: string; clima?: string; t0: number; t1: number; personagens?: Person[]; elementos?: any[]; barcos?: any[]; rede?: any; pedra?: any; narracao?: string};
type StoryData = {title: string; duration: number; characters: Record<string, any>; scenes: Scene[]};
export type ShortProps = {story: string; duration?: number};

const C = (hex: string) => new THREE.Color(hex);
const clamp = (v:number,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth = (v:number)=>{const x=clamp(v);return x*x*(3-2*x)};
const palette = (weather:string) => ({
  sky: weather==='noite'?'#17233e':weather==='dourado'?'#f3a76f':weather==='entardecer'?'#d98770':'#6fa9df',
  horizon: weather==='noite'?'#45516b':weather==='dourado'?'#f8d09a':weather==='entardecer'?'#edb28c':'#d7e6ed',
  ground: weather==='noite'?'#34433e':weather==='dourado'?'#b58b58':'#8f9d65',
  light: weather==='noite'?'#8198d0':weather==='dourado'?'#ffc27e':'#fff0d5'
});

function makeCard(person:Person, cfg:any) {
  const canvas=document.createElement('canvas'); canvas.width=600; canvas.height=1000;
  const g=canvas.getContext('2d')!; if(person.virado){g.translate(600,0);g.scale(-1,1);} const skin=({a:'#e8b98e',b:'#c98c62',c:'#9a6348',d:'#754a39',e:'#4c3029'} as any)[cfg?.pele||'b'];
  const shirt=cfg?.camisa||'#d8c39d', pants=cfg?.calca||'#80644c', hair=cfg?.cor_cabelo||'#39251d';
  g.clearRect(0,0,600,1000); g.lineCap='round';g.lineJoin='round';
  const ink='#241b27';
  // Feet and legs
  g.strokeStyle=ink;g.lineWidth=22;g.fillStyle=pants;
  g.beginPath();g.moveTo(270,710);g.lineTo(245,900);g.lineTo(205,925);g.stroke();
  g.beginPath();g.moveTo(335,710);g.lineTo(360,900);g.lineTo(400,925);g.stroke();
  g.fillStyle='#60452f';g.beginPath();g.ellipse(195,935,68,25,-.12,0,Math.PI*2);g.fill();g.stroke();
  g.beginPath();g.ellipse(410,935,68,25,.12,0,Math.PI*2);g.fill();g.stroke();
  // Body / tunic
  g.fillStyle=shirt;g.lineWidth=24;g.beginPath();g.moveTo(205,405);g.quadraticCurveTo(300,360,395,405);g.lineTo(445,720);g.quadraticCurveTo(300,780,155,720);g.closePath();g.fill();g.strokeStyle=ink;g.stroke();
  // Arms retain the pose language from the original scenes.
  const armPaths:any = {
   bracos_para_cima: [[205,445,125,330,150,250],[395,445,475,330,450,250]],
   acenando: [[205,445,125,330,150,250],[395,445,475,600,450,675]],
   apontando: [[205,445,125,620,155,690],[395,445,510,440,560,430]],
   apresentando: [[205,445,105,530,75,600],[395,445,495,530,525,600]],
   cintura: [[205,445,140,600,220,610],[395,445,460,600,380,610]],
  };
  const arms=armPaths[person.pose]||[[205,445,125,620,155,690],[395,445,475,600,450,675]];
  g.strokeStyle=ink;g.lineWidth=55;g.beginPath();g.moveTo(arms[0][0],arms[0][1]);g.lineTo(arms[0][2],arms[0][3]);g.lineTo(arms[0][4],arms[0][5]);g.stroke();g.beginPath();g.moveTo(arms[1][0],arms[1][1]);g.lineTo(arms[1][2],arms[1][3]);g.lineTo(arms[1][4],arms[1][5]);g.stroke();
  g.strokeStyle=skin;g.lineWidth=36;g.beginPath();g.moveTo(arms[0][2],arms[0][3]);g.lineTo(arms[0][4],arms[0][5]);g.stroke();g.beginPath();g.moveTo(arms[1][2],arms[1][3]);g.lineTo(arms[1][4],arms[1][5]);g.stroke();
  // Neck and head
  g.fillStyle=skin;g.strokeStyle=ink;g.lineWidth=20;g.beginPath();g.roundRect(260,325,80,115,25);g.fill();g.stroke();
  g.beginPath();g.ellipse(300,235,145,165,0,0,Math.PI*2);g.fill();g.stroke();
  // Hair cap and beard
  g.fillStyle=hair;g.beginPath();g.arc(300,190,148,Math.PI,Math.PI*2);g.lineTo(445,210);g.quadraticCurveTo(410,95,300,80);g.quadraticCurveTo(180,75,155,205);g.closePath();g.fill();
  if(cfg?.barba_cheia||cfg?.barba){g.fillStyle=hair;g.beginPath();g.moveTo(185,270);g.quadraticCurveTo(300,340,415,270);g.lineTo(380,390);g.quadraticCurveTo(300,465,220,390);g.closePath();g.fill();g.strokeStyle=ink;g.lineWidth=12;g.stroke();}
  // Optional biblical props carried by the original YAML character definition.
  if(person.capacete){g.fillStyle='#9da7a9';g.strokeStyle=ink;g.lineWidth=15;g.beginPath();g.moveTo(155,205);g.quadraticCurveTo(160,55,300,55);g.quadraticCurveTo(440,55,445,205);g.lineTo(385,190);g.lineTo(300,165);g.lineTo(215,190);g.closePath();g.fill();g.stroke();g.beginPath();g.moveTo(300,75);g.lineTo(300,190);g.stroke();}
  if(person.lanca){g.strokeStyle='#493b2e';g.lineWidth=17;g.beginPath();g.moveTo(500,140);g.lineTo(505,880);g.stroke();g.fillStyle='#aeb5b5';g.beginPath();g.moveTo(500,95);g.lineTo(470,160);g.lineTo(530,160);g.closePath();g.fill();g.stroke();}
  // Face, eyes and brows
  g.fillStyle=ink;g.beginPath();g.ellipse(250,235,12,18,0,0,Math.PI*2);g.ellipse(350,235,12,18,0,0,Math.PI*2);g.fill();
  g.strokeStyle=ink;g.lineWidth=12;g.beginPath();
  if(person.expressao==='bravo'){g.moveTo(220,205);g.lineTo(272,185);g.moveTo(328,185);g.lineTo(380,205);}
  else if(person.expressao==='preocupado'||person.expressao==='triste'){g.moveTo(220,190);g.lineTo(272,205);g.moveTo(328,205);g.lineTo(380,190);}
  else {g.moveTo(225,198);g.lineTo(270,190);g.moveTo(330,190);g.lineTo(375,198);}
  g.stroke();
  g.strokeStyle='#7d403b';g.lineWidth=9;g.beginPath();
  if(person.expressao==='surpreso'){g.ellipse(300,300,18,25,0,0,Math.PI*2);}
  else if(person.expressao==='triste'||person.expressao==='preocupado'){g.moveTo(270,310);g.quadraticCurveTo(300,285,330,310);}
  else if(person.expressao==='bravo'){g.moveTo(270,305);g.lineTo(330,305);}
  else {g.moveTo(270,295);g.quadraticCurveTo(300,315,330,295);}
  g.stroke();
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;return tex;
}

function Label({text, position, scale=1, bg='#fff5df', color='#2b2430'}:{text:string;position:[number,number,number];scale?:number;bg?:string;color?:string}) {
 const tex=useMemo(()=>{const c=document.createElement('canvas');c.width=1024;c.height=220;const x=c.getContext('2d')!;x.fillStyle=bg;x.strokeStyle='#2a2026';x.lineWidth=12;x.beginPath();x.roundRect(12,12,1000,196,42);x.fill();x.stroke();x.fillStyle=color;x.font='bold 66px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(text,512,112,930);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;},[text,bg,color]);
 return <mesh position={position} scale={[5.2*scale,1.12*scale,1]}><planeGeometry args={[1,1]}/><meshBasicMaterial map={tex} transparent side={THREE.DoubleSide}/></mesh>;
}

function Character({p,cfg,progress}:{p:Person;cfg:any;progress:number}) {
 const tex=useMemo(()=>makeCard(p,cfg),[p.quem,cfg?.camisa,cfg?.calca,cfg?.cor_cabelo,cfg?.pele,cfg?.barba_cheia,p.virado]);
 const mesh=React.useRef<THREE.Mesh>(null!);
 useFrame(({camera})=>{if(!mesh.current)return;mesh.current.quaternion.copy(camera.quaternion);mesh.current.position.y=0.12*Math.sin(progress*9 + (p.x||0)*.01);const fall=typeof p.cair==='string'&&p.cair.endsWith('%')?parseFloat(p.cair)/100:-1;mesh.current.rotation.z=fall>=0&&progress>fall?Math.min(1.25,(progress-fall)*5):0;});
 const x=((p.x??540)-540)/115; const s=(p.escala??1.45)*1.02; const yOffset=((1500-(p.y??1500))/360);
 return <group position={[x,0.1+yOffset,0.5]}><mesh ref={mesh} position={[0,2.05,0]} scale={[1.5*s,2.5*s,1]} castShadow><planeGeometry args={[1,1]}/><meshLambertMaterial map={tex} transparent alphaTest={0.08} side={THREE.DoubleSide}/></mesh>
 <mesh position={[0,-.02,.03]} rotation={[-Math.PI/2,0,0]} scale={[.9*s,.35*s,1]}><circleGeometry args={[1,24]}/><meshBasicMaterial color="#17202b" transparent opacity={.28}/></mesh></group>;
}

function Tree({x,z,s=1}:{x:number;z:number;s?:number}) {
 const trunk=useMemo(()=>new THREE.CylinderGeometry(.12,.2,1.6,7),[]);
 const crown=useMemo(()=>new THREE.ConeGeometry(.95,2.4,7),[]);
 const top=useMemo(()=>new THREE.ConeGeometry(.7,1.7,7),[]);
 const trunkEdges=useMemo(()=>new THREE.EdgesGeometry(trunk),[trunk]);
 const crownEdges=useMemo(()=>new THREE.EdgesGeometry(crown),[crown]);
 const topEdges=useMemo(()=>new THREE.EdgesGeometry(top),[top]);
 return <group position={[x,0,z]} scale={s}>
  <mesh geometry={trunk} position={[0,.8,0]} castShadow><meshStandardMaterial color="#76513a" roughness={1}/></mesh>
  <lineSegments geometry={trunkEdges} position={[0,.8,0]}><lineBasicMaterial color="#29212a"/></lineSegments>
  <mesh geometry={crown} position={[0,2,0]} castShadow><meshToonMaterial color="#54754b"/></mesh>
  <lineSegments geometry={crownEdges} position={[0,2,0]}><lineBasicMaterial color="#29212a"/></lineSegments>
  <mesh geometry={top} position={[0,2.55,.02]}><meshToonMaterial color="#78905b"/></mesh>
  <lineSegments geometry={topEdges} position={[0,2.55,.02]}><lineBasicMaterial color="#29212a"/></lineSegments>
 </group>
}

function Boat({boat,index}:{boat:any;index:number}) {
 const shape=useMemo(()=>{const s=new THREE.Shape();s.moveTo(-1.8,.25);s.lineTo(1.8,.25);s.lineTo(1.35,-.38);s.quadraticCurveTo(0,-.72,-1.35,-.38);s.closePath();return new THREE.ExtrudeGeometry(s,{depth:.55,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.08,bevelThickness:.08});},[]);
 const x=((boat.x??540)-540)/115; const z=1.4+(index*.65); const scale=boat.escala??1;
 return <group position={[x,.2,z]} scale={scale} rotation={[0,0,0]}><mesh geometry={shape} castShadow receiveShadow><meshToonMaterial color="#8b5939"/></mesh><mesh position={[0,.22,.28]}><boxGeometry args={[1.5,.16,.48]}/><meshToonMaterial color="#b78a58"/></mesh><lineSegments geometry={new THREE.EdgesGeometry(shape)}><lineBasicMaterial color="#29212a"/></lineSegments></group>;
}


function paintedTexture(base:string,accent:string,seed:number) {
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;const ctx=canvas.getContext('2d')!;ctx.fillStyle=base;ctx.fillRect(0,0,512,512);
 for(let i=0;i<150;i++){const x=(Math.sin(i*12.9898+seed)*43758.5453)%1*512;const y=(Math.sin(i*78.233+seed)*12741.231)%1*512;ctx.globalAlpha=.08+((i%5)*.018);ctx.fillStyle=accent;ctx.beginPath();ctx.ellipse(Math.abs(x),Math.abs(y),8+(i%7)*3,3+(i%4)*2,(i%9)*.3,0,Math.PI*2);ctx.fill();}
 ctx.globalAlpha=1;const tex=new THREE.CanvasTexture(canvas);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(8,8);tex.colorSpace=THREE.SRGBColorSpace;return tex;
}
function Hill({x,z,index}:{x:number;z:number;index:number}) {
 const geo=useMemo(()=>new THREE.ConeGeometry(3.5,4.5,6),[]);const edges=useMemo(()=>new THREE.EdgesGeometry(geo),[geo]);
 return <group position={[x,1.4,z]} rotation={[0,0,index%2?-.1:.12]}><mesh geometry={geo}><meshToonMaterial color={index%2?'#77865d':'#8e9566'}/></mesh><lineSegments geometry={edges}><lineBasicMaterial color="#34342b"/></lineSegments></group>;
}
function Environment({scene,progress}:{scene:Scene;progress:number}) {
 const p=palette(scene.clima||'dia'); const lake=['lago','praia'].includes(scene.cenario||''); const valley=scene.cenario==='vale';
 const groundTex=useMemo(()=>paintedTexture(lake?'#bba77e':'#929866',lake?'#e0c895':'#c0b77a',lake?4:7),[lake]);
 return <>
  <color attach="background" args={[p.sky]}/><fog attach="fog" args={[p.horizon,16,70]}/>
  <ambientLight intensity={scene.clima==='noite'?.55:.85} color="#dce6ff"/><directionalLight position={[-8,14,8]} intensity={scene.clima==='dourado'?2.3:1.7} color={p.light} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024}/>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.18,-2]} receiveShadow><planeGeometry args={[100,100]}/><meshToonMaterial map={groundTex} color={lake?'#e5d2aa':valley?'#b9b985':'#b7aa82'}/></mesh>
  {valley&&<>{[-12,-8,-4,5,9,13].map((x,i)=><Hill key={i} x={x} z={-10-(i%2)*4} index={i}/>)}{Array.from({length:12},(_,i)=><Tree key={i} x={(i%6)*4-10} z={-5-Math.floor(i/6)*5} s={.7+(i%3)*.15}/>)}</>}
  {lake&&<><mesh rotation={[-Math.PI/2,0,0]} position={[0,-.05,-2]}><planeGeometry args={[80,80]}/><meshPhysicalMaterial color="#4d9ba8" roughness={.24} metalness={.08} clearcoat={.7}/></mesh><mesh rotation={[-Math.PI/2,0,0]} position={[0,-.015,5]}><planeGeometry args={[80,8]}/><meshToonMaterial color="#d4b17c"/></mesh>{Array.from({length:8},(_,i)=><Tree key={i} x={-14+i*4} z={-9-(i%3)} s={.8}/>)}</>}
  {scene.cenario==='praia'&&<mesh rotation={[-Math.PI/2,0,0]} position={[0,.0,7]}><planeGeometry args={[80,18]}/><meshToonMaterial color="#d9bd86"/></mesh>}
  {(scene.barcos||[]).map((b,i)=><Boat key={i} boat={b} index={i}/>)}
  <mesh position={[0,11,-35]}><sphereGeometry args={[2,24,16]}/><meshBasicMaterial color={scene.clima==='dourado'?'#ffcf91':'#fff1c5'}/></mesh>
 </>;
}


function stonePosition(scene:Scene,progress:number):[number,number,number] {
 const stone=scene.pedra||{}; const a=stone.de||[330,900], b=stone.para||[780,545];
 const fraction=(v:any, fallback:number)=>typeof v==='string'&&v.endsWith('%')?parseFloat(v)/100:fallback;
 const start=fraction(stone.em,0), end=fraction(stone.ate,1);
 const t=smooth(clamp((progress-start)/Math.max(.01,end-start)));
 return [((a[0]+(b[0]-a[0])*t)-540)/115,3.8-((a[1]+(b[1]-a[1])*t)/600),1.3];
}


function resolvePerson(p:Person,progress:number,duration:number):Person {
 const at=(v:any)=>typeof v==='string'&&v.trim().endsWith('%')?parseFloat(v)/100:(typeof v==='number'?v/Math.max(.01,duration):0);
 const resolved:any={...p};
 for(const item of (p as any).expressoes||[]) if(Array.isArray(item)&&progress>=at(item[0])) resolved.expressao=item[1];
 for(const item of (p as any).gestos||[]) if(Array.isArray(item)&&progress>=at(item[0])) resolved.pose=item[1];
 return resolved;
}

function ActiveScene({scene,characters,progress}:{scene:Scene;characters:any;progress:number}) {
 const people=scene.personagens||[];
 return <>
  <Environment scene={scene} progress={progress}/>
  {people.map((raw,i)=>{const p=resolvePerson(raw,progress,scene.t1-scene.t0);return <Character key={`${p.quem}-${i}`} p={p} cfg={characters[p.quem]||{}} progress={progress}/>;})}
  {(scene.elementos||[]).filter(e=>{const sec=(v:any)=>typeof v==='string'&&v.trim().endsWith('%')?parseFloat(v)/100:(typeof v==='number'?v/Math.max(.01,scene.t1-scene.t0):0);const start=sec(e.em);const end=e.ate===undefined?1:sec(e.ate);return progress>=start&&progress<=end&&['titulo','nome','balao','carimbo','legenda','cartao'].includes(e.tipo);}).map((e,i)=>{
    const x=((e.x??540)-540)/115; const y= e.y===undefined?4.3:Math.max(1.1,6.3-(e.y/1920)*6.3); const text=e.texto||e.titulo||'';
    return <Label key={i} text={e.tipo==='nome'&&e.sub?`${text} · ${e.sub}`:text} position={[x,y,1.5]} scale={e.tipo==='titulo'?1.08:.82} bg={e.tipo==='carimbo'?'#b84c3c':'#fff4df'}/>;
  })}
  {scene.pedra&&<mesh position={stonePosition(scene,progress)}><sphereGeometry args={[.16,12,10]}/><meshToonMaterial color="#9b9b94"/></mesh>}
  {scene.rede&&<group position={[0,.25,.7]}><mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[1.25,.035,5,24]}/><meshStandardMaterial color="#b8a98d"/></mesh>{Array.from({length:Math.min(20,scene.rede.peixes||0)},(_,i)=><mesh key={i} position={[(i%5-.2)*.35,.15+Math.floor(i/5)*.16,.8]} rotation={[0,0,.3]}><coneGeometry args={[.11,.32,4]}/><meshToonMaterial color={i%2?'#d5a54f':'#c7cbd0'}/></mesh>)}</group>}
 </>;
}

function CameraRig({progress,sceneIndex}:{progress:number;sceneIndex:number}) {const {camera}=useThree();useFrame(()=>{const p=progress;const target=new THREE.Vector3(.08*Math.sin(p*1.7),2.2+Math.sin(p*.7)*.08,-1);camera.position.set(.16*Math.sin(p*.8),3.4,-12.5+.35*smooth(p)+Math.sin(p*.45)*.12);camera.lookAt(target);});return null;}

const SceneCanvas:React.FC<{scene:Scene;characters:any;progress:number;sceneIndex:number}> = ({scene,characters,progress,sceneIndex}) => <ThreeCanvas width={1080} height={1920} shadows camera={{position:[0,3.4,-12.5],fov:38,near:.1,far:120}} gl={{antialias:true,alpha:false}}>
 <CameraRig progress={progress} sceneIndex={sceneIndex}/><ActiveScene scene={scene} characters={characters} progress={progress}/>
</ThreeCanvas>;

export const Short:React.FC<ShortProps> = ({story}) => {
 const frame=useCurrentFrame(); const {fps}=useVideoConfig(); const [data,setData]=useState<StoryData|null>(null); const [handle]=useState(()=>delayRender('loading story data'));
 useEffect(()=>{fetch(staticFile(`data/${story}.json`)).then(r=>{if(!r.ok)throw new Error('Story JSON not found');return r.json()}).then(d=>{setData(d);continueRender(handle)}).catch(e=>{console.error(e);continueRender(handle)});},[story,handle]);
 if(!data)return <AbsoluteFill style={{backgroundColor:'#17233e'}}/>;
 const time=frame/fps; const index=Math.max(0,data.scenes.findIndex(s=>time>=s.t0&&time<s.t1)); const scene=data.scenes[index]||data.scenes[data.scenes.length-1];
 const progress=clamp((time-scene.t0)/Math.max(.01,scene.t1-scene.t0));
 return <AbsoluteFill style={{backgroundColor:'#17233e'}}>
  <SceneCanvas scene={scene} characters={data.characters||{}} progress={progress} sceneIndex={index}/>
  <Audio src={staticFile(`data/${story}.wav`)} />
 </AbsoluteFill>;
};
