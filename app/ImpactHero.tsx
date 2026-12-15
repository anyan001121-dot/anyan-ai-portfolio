"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { Player } from "./projector";
import { projects } from "./projects";
import "./ImpactHero.css";

const stations=[
  {label:"小安的放映室",target:"self",title:"关于安颜"},
  {label:"Video Evidence",target:"video",title:"查看视频证据项目"},
  {label:"FocusFlow",target:"focus",title:"查看 FocusFlow"},
  {label:"冬日海岸",target:"about",title:"翻看旅行照片"}
];
const stills=["./photos/ch1.webp","./photos/ch2.webp","./photos/ch3.webp","./photos/ch4.webp"];
const introKey="ay-projector-v1";
function open(id:string){
  const n=projects.findIndex(p=>p.id===id);
  if(n>=0)window.dispatchEvent(new CustomEvent("open-project",{detail:n}));
  else window.location.hash=id;
}
function Signature(){
  return <svg className="ay-signature" viewBox="0 0 230 114" fill="none" stroke="currentColor" strokeWidth="4.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 23C8 8 19 10 18 42S26 62 32 54Q48 34 57 10C44 40 30 94 13 100C-1 104 9 74 66 44"/>
    <path d="M71 52C73 37 53 53 51 66S67 61 74 46C65 78 79 65 88 46L83 66C98 41 110 36 103 55S109 67 124 55"/>
    <path d="M118 79C128 61 160 4 168 14C172 19 153 85 168 72M122 59Q144 49 177 46M179 67L188 43L183 61C205 35 210 42 204 55S209 63 225 48" />
    <path d="M55 92Q123 77 218 82Q121 85 109 96" strokeWidth="3.1"/>
  </svg>;
}
function Arrow({left=false}:{left?:boolean}){
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{transform:left?"rotate(180deg)":undefined}}><path d="M4 12h16M13 5l7 7-7 7"/></svg>;
}
export default function ImpactHero({guideOut}:{guideOut:boolean}) {
  const canvas=useRef<HTMLCanvasElement>(null),player=useRef<Player|null>(null);
  const channel=useRef(0),[index,setIndex]=useState(0);
  const [mode,setMode]=useState<"loading"|"ready"|"poster">("loading");
  const [running,setRunning]=useState(false),[still,setStill]=useState(0);
  const [reduced,setReduced]=useState(false);
  const timer=useRef<number[]>([]);
  const drag=useRef({x:0,y:0,id:-1,moved:false});
  function stop(){
    timer.current.forEach(id=>clearTimeout(id));timer.current.length=0;
    player.current?.skip();setRunning(false);setStill(0);
  }
  useEffect(()=>{
    const node=canvas.current!;
    const mq=window.matchMedia("(prefers-reduced-motion: reduce)");
    let mounted=true;
    function preference(){setReduced(mq.matches);if(mq.matches)stop();}
    const escape=(event:KeyboardEvent)=>{if(event.key==="Escape")stop();};
    function scroll(){if(window.scrollY>80)stop();}
    const fallback=()=>{if(mounted){player.current?.dispose();player.current=null;setMode("poster");setRunning(false);}};
    async function init(){
      setReduced(mq.matches);
      try{
        const {mountProjector}=await import("./projector");
        if(!mounted)return;
        let seen=false;
        try{seen=sessionStorage.getItem(introKey)==="seen";}catch{ /* Storage is optional. */ }
        const auto=!mq.matches&&!seen&&!location.hash&&window.scrollY<30&&channel.current===0&&!document.querySelector("dialog[open]");
        player.current=mountProjector(node,auto,mq.matches,()=>setRunning(false),fallback);
        if(channel.current)player.current.choose(channel.current);
        setRunning(auto);setMode("ready");
        if(auto){try{sessionStorage.setItem(introKey,"seen");}catch{ /* Storage is optional. */ }}
      }catch{fallback();}
    }
    void init();
    window.addEventListener("keydown",escape);
    window.addEventListener("scroll",scroll,{passive:true});mq.addEventListener("change",preference);
    const timers=timer.current;
    return ()=>{
      mounted=false;timers.forEach(id=>clearTimeout(id));player.current?.dispose();player.current=null;
      window.removeEventListener("keydown",escape);window.removeEventListener("scroll",scroll);mq.removeEventListener("change",preference);
    };
  },[]);
  useEffect(()=>{
    player.current?.guide(guideOut && !reduced);
  },[guideOut,mode,reduced]);
  function choose(i:number){
    stop();
    channel.current=(i+stations.length)%stations.length;
    setIndex(channel.current);player.current?.choose(channel.current);
  }
  function replay(){
    if(running){stop();return;}
    choose(0);setRunning(true);
    if(window.scrollY>5)window.scrollTo({top:0,behavior:"instant"});
    if(player.current)player.current.replay();
    else {
      setStill(5);
      timer.current.push(window.setTimeout(()=>setStill(4),1040),window.setTimeout(stop,2170));
    }
  }
  function down(e:PointerEvent<HTMLButtonElement>){
    if(e.button!==0||!e.isPrimary)return;
    stop();drag.current={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false};
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e:PointerEvent<HTMLButtonElement>){
    if(drag.current.id!==e.pointerId)return;
    const dx=e.clientX-drag.current.x,dy=e.clientY-drag.current.y;
    if(Math.abs(dx)+Math.abs(dy)>5)drag.current.moved=true;
    if(drag.current.moved&&!reduced)player.current?.pose(Math.max(-.94,Math.min(1.48,dx*.009)),Math.max(-.42,Math.min(.48,dy*.005)));
  }
  function release(){drag.current.id=-1;player.current?.pose(0,0);}
  return <section id="top" className="impact-hero" aria-label="安颜的个人主页">
    <div className="ay-stage">
      <div className="ay-type">
        <p className="ay-greet">嗨，我是<svg width="42" height="36" viewBox="0 0 42 36" aria-hidden="true"><path d="M6 22 5 6M16 23 25 7M22 30 38 25" stroke="#f36a38" strokeWidth="4.5" strokeLinecap="round"/></svg></p>
        <h1 aria-label="安颜 Yan An">安颜<Signature/></h1>
        <p className="ay-line">用统计学的尺子丈量不确定性，<br/>用 AI 把直觉变成工具。</p>
        <p className="ay-profile">格拉斯哥大学统计学硕士（2027 届）<span> · </span><span>关注 AI Agent 工作流与数据驱动决策</span></p>
        <div className="ay-actions">
          <a href="#work" className="ay-work">进入展映 <Arrow/></a>
          {!reduced&&<button type="button" className="ay-replay" onClick={replay} disabled={mode==="loading"}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{running?<path d="M6 6l9 6-9 6zM18 6v12"/>:<path d="M4 11a8 8 0 1 1 1.8 6M4 5v6h6"/>}</svg>{running?"跳过开场":"重播开场"}</button>}
        </div>
      </div>
      <div className="ay-machine" data-mode={mode}>
        <div className="ay-shadow"/>
        <button type="button" className="ay-viewport" aria-label={mode==="ready"?"拖动查看放映机，点按旋钮或按左右键换台，点击屏幕进入"+stations[index].title:"查看"+stations[index].title}
          onPointerDown={down} onPointerMove={move} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}
          onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();choose(index+(e.key==="ArrowRight"?1:-1));}}}
          onClick={e=>{
            if(e.detail&&drag.current.moved)return;
            stop();
            if(e.detail&&player.current){
              const b=e.currentTarget.getBoundingClientRect();
              const part=player.current.pick(2*(e.clientX-b.left)/b.width-1,1-2*(e.clientY-b.top)/b.height);
              if(part==="dial"){choose(index+1);return;}
              if(part==="body"&&(e.clientX-b.left)/b.width>.59){choose(index+1);return;}
            }
            open(stations[index].target);
          }}>
          {mode!=="ready"&&<img className="ay-poster" src={still===5?"./photos/ch5.webp":still===4?stills[3]:stills[index]} alt="" fetchPriority="high"/>}
          <canvas ref={canvas} aria-hidden="true"/>
        </button>
        {mode==="ready"&&!reduced&&<span className="ay-drag" aria-hidden="true"><svg width="51" height="26" viewBox="0 0 51 26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M49 4C29 20 24 5 33 4C45 4 32 28 4 16M11 12 3 16 8 23"/></svg>拖动看看</span>}
        <div className="ay-tuner" role="group" aria-label="放映机频道">
          <button type="button" aria-label="上一频道" onClick={()=>choose(index-1)}><Arrow left/></button>
          <button type="button" className="ay-channel" onClick={()=>{stop();open(stations[index].target);}} aria-live="polite">
            <small>CH.0{index+1}</small> {stations[index].label} <span>↗</span>
          </button>
          <button type="button" aria-label="下一频道" onClick={()=>choose(index+1)}><Arrow/></button>
        </div>
        <p className="ay-catalogue">AI &amp; DATA ARCHIVE · {projects.length} 部关于观察、验证与创造的切片</p>
      </div>
    </div>
    <button className="ay-latest" type="button" onClick={()=>{stop();open("video");}}>
      <span className="ay-feature"><i/>ON SCREEN NOW</span>
      <strong>Video Evidence Agent</strong>
      <span className="ay-sound" aria-hidden="true">{Array.from({length:53},(_,i)=><i key={i} style={{height:Math.round(4+31*Math.abs(Math.sin(.22*i)*Math.cos(.73*i)))}}/>)}</span>
      <span className="ay-question">让大模型的每一句回答，都能在时间轴上找到原声。</span>
      <span className="ay-test">试试溯源 <Arrow/></span>
    </button>
  </section>;
}
