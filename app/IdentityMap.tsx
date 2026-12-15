"use client";

import {useEffect, useRef, useState, type CSSProperties} from "react";

const themes = [
  {name:"数据求真", ink:"#3b5f8c", words:["统计学","因果推断","SQL","数据建模"], action:"看数据研究",target:"data"},
  {name:"产品造物", ink:"#317060", words:["AI Agent","工作流","RAG","用户行为"], action:"看 AI 产品",target:"ai"},
  {name:"逻辑叙事", ink:"#9c4932", words:["辩论","证据链","推理","表达"], action:"看辩论经历",target:"debate"},
  {name:"玩家视角", ink:"#765693", words:["单机游戏","叙事设计","JRPG","模拟经营"], action:"看游戏偏好",target:"game"}
] as const;
const tau=Math.PI*2;
const fit=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(t:number)=>t*t*(3-2*t);
type Point={x:number;y:number;tx:number;ty:number;group:number;r:number;phase:number;dx:number;dy:number;vx:number;vy:number};

// Sample a square glyph at the current display size. Use the actual ink bounds
// so the strokes stay centred with either PingFang or a system CJK fallback.
function sample(size:number){
  const mask=document.createElement("canvas");
  mask.width=mask.height=size;
  const c=mask.getContext("2d",{willReadFrequently:true})!;
  c.font='900 '+Math.floor(size*.91)+'px "PingFang SC","Noto Sans CJK SC",sans-serif';
  const m=c.measureText("我");
  c.fillText("我",(size-m.actualBoundingBoxRight+m.actualBoundingBoxLeft)/2,
    (size+m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
  const a=c.getImageData(0,0,size,size).data;
  const spacing=Math.max(4.65,size/81);
  const points:Point[]=[];
  const bins=[0,0,0,0];
  let seed=213;
  const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  for(let row=0;row*spacing<size;row++){
    for(let col=0;col*spacing<size;col++){
      const x=(col+row%2*.5)*spacing,y=row*spacing;
      if(x>=size-1||y>=size-1||a[4*(Math.round(y)*size+Math.round(x))+3]<125)continue;
      const group=(x>size*.5?1:0)+(y>size*.5?2:0);
      const n=bins[group]++;
      // Successive golden-angle samples make one halo per theme.
      const angle=n*2.39996323+group*.7;
      const radius=size*(.181+.038*random()+.010*Math.sin(5*angle+n*.03));
      points.push({x,y,group,tx:size*(.26+group%2*.48)+radius*Math.cos(angle),
        ty:size*(.26+Math.floor(group/2)*.48)+radius*Math.sin(angle),
        r:spacing*(.21+random()*.235),phase:random(),dx:0,dy:0,vx:0,vy:0});
    }
  }
  return points;
}

function inkField(canvas:HTMLCanvasElement) {
  const context=canvas.getContext("2d");
  if(!context)return;
  const ctx=context;
  const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
  let size=0,frame=0,last=0,progress=0,open=false,active=-1,visible=false;
  let points:Point[]=[];
  let px=-999,py=-999;
  const wake=()=>{if(visible&&!frame)frame=requestAnimationFrame(draw);};
  function draw(now:number){
    frame=0;
    if(!visible)return;
    const step=Math.min(2,Math.max(.35,(now-last)/16.67));
    last=now;
    const target=open?1:0;
    progress=motion.matches?target:progress+Math.sign(target-progress)*Math.min(Math.abs(target-progress),step/38);
    let moving=progress!==target;
    const range=Math.min(91,size*.19);
    ctx.clearRect(0,0,size,size);
    for(const p of points){
      const blend=ease(fit((progress-.19*p.phase)/.81));
      const dist=Math.hypot(p.x-px,p.y-py);
      const repel=!open&&!motion.matches&&dist<range ? (1-dist/range)**2*range*.72/Math.max(1,dist) : 0;
      // Critically damped local motion. The pointer never scatters words
      // over the copy and the loop goes idle after the last spring rests.
      if(motion.matches){p.dx=p.dy=p.vx=p.vy=0;}
      else if(repel||p.dx||p.dy){
        const fx=repel*(p.x-px),fy=repel*(p.y-py);
        p.vx=(p.vx+(fx-p.dx)*.17*step)*Math.pow(.56,step);
        p.vy=(p.vy+(fy-p.dy)*.17*step)*Math.pow(.56,step);
        p.dx+=p.vx*step;p.dy+=p.vy*step;
        if(Math.abs(p.dx-fx)+Math.abs(p.dy-fy)+Math.abs(p.vx)+Math.abs(p.vy)>.08)moving=true;
        else {p.dx=fx;p.dy=fy;p.vx=p.vy=0;}
      }
      const bend=Math.sin(Math.PI*blend)*(p.phase-.5)*size*.15;
      const x=p.x+(p.tx-p.x)*blend+bend+p.dx;
      const y=p.y+(p.ty-p.y)*blend-bend+p.dy;
      ctx.fillStyle=repel>.2?"#ed7038":themes[p.group].ink;
      ctx.globalAlpha=(active>=0&&p.group!==active ? .22 : 1)*(.68+.32*p.phase);
      const r=p.r*(1-blend*.26)*(repel>.1?1.18:1);
      ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
    }
    ctx.globalAlpha=1;
    if(moving)wake();
  }
  function resize(){
    const next=Math.round(canvas.clientWidth);if(!next)return;
    const dpr=Math.min(window.devicePixelRatio||1,2);
    size=next;canvas.width=canvas.height=Math.round(size*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    points=sample(size);wake();
  }
  const measure=new ResizeObserver(resize);
  const view=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;if(visible)wake();
  });
  const button=canvas.parentElement!;
  const pointer=(e:PointerEvent)=>{
    if(open||motion.matches||e.pointerType!=="mouse")return;
    const box=canvas.getBoundingClientRect();
    px=e.clientX-box.left;py=e.clientY-box.top;wake();
  };
  const clear=()=>{px=py=-999;wake();};
  measure.observe(canvas);view.observe(canvas);
  button.addEventListener("pointermove",pointer);
  button.addEventListener("pointerleave",clear);
  motion.addEventListener("change",clear);
  return {
    set(next:boolean,selected:number){open=next;active=selected;clear();},
    destroy(){cancelAnimationFrame(frame);view.disconnect();measure.disconnect();
      motion.removeEventListener("change",clear);
      button.removeEventListener("pointermove",pointer);button.removeEventListener("pointerleave",clear);}
  };
}

export default function IdentityMap({onFilter}:{onFilter:(group:"data"|"ai")=>void}){
  const root=useRef<HTMLElement>(null);
  const canvas=useRef<HTMLCanvasElement>(null);
  const field=useRef<ReturnType<typeof inkField>>(undefined);
  const toggle=useRef<HTMLButtonElement>(null);
  const [unfolded,setUnfolded]=useState(false);
  const [selected,select]=useState(-1);
  const current=themes[selected];
  useEffect(()=>{
    const paint=inkField(canvas.current!);field.current=paint;
    return ()=>{paint?.destroy();field.current=undefined;};
  },[]);
  useEffect(()=>field.current?.set(unfolded,selected),[unfolded,selected]);
  useEffect(()=>{
    const el=root.current;
    if(!el||!unfolded)return;
    const escape=(event:KeyboardEvent)=>{
      if(event.key!=="Escape")return;
      event.preventDefault();select(-1);setUnfolded(false);
      toggle.current?.focus({preventScroll:true});
    };
    el.addEventListener("keydown",escape);
    return ()=>el.removeEventListener("keydown",escape);
  },[unfolded]);
  function fold(){
    select(-1);setUnfolded(!unfolded);
  }
  function choose(i:number){
    setUnfolded(true);select(i===selected?-1:i);
  }
  function route(){
    const target=current.target;
    if(target==="ai"||target==="data")onFilter(target);
    else window.dispatchEvent(new CustomEvent("show-interest",{detail:target}));
  }
  return <section ref={root} className="me-map" aria-label="我，四个切面" data-open={unfolded}>
    <div className="me-head"><span>HOVER / TAP TO DECONSTRUCT ↗</span>
      <button type="button" ref={toggle} onClick={fold} aria-expanded={unfolded} aria-controls="me-stage">{unfolded?"收拢成「我」":"展开关键词"} <span aria-hidden="true">{unfolded?"↶":"↗"}</span></button>
    </div>
    <div id="me-stage" className="me-stage">
      <button id="word-cloud-container" type="button" onClick={fold}
        aria-label={unfolded?"将关键词收拢成我":"展开我字，查看四组关键词"} aria-pressed={unfolded}>
        <canvas ref={canvas} aria-hidden="true">我</canvas>
      </button>
      {unfolded && <div className="me-clusters">
        {themes.map((cat,i)=><button type="button" key={cat.name} style={{"--ink-color":cat.ink} as CSSProperties}
          onClick={()=>choose(i)} aria-pressed={selected===i} data-muted={selected!==-1&&selected!==i}>
          <strong>{cat.name}</strong>
          <span>{cat.words[0]} · {cat.words[1]}</span>
          <span>{cat.words[2]} · {cat.words[3]}</span>
        </button>)}
      </div>}
    </div>
    <div className="me-filters" role="group" aria-label="按分类探索关键词">
      {themes.map((cat,i)=><button type="button" key={cat.name} style={{"--ink-color":cat.ink} as CSSProperties}
        aria-pressed={selected===i} onClick={()=>choose(i)}
        onKeyDown={event=>{
          const delta=event.key==="ArrowLeft"?-1:event.key==="ArrowRight"?1:0;
          if(!delta)return;
          event.preventDefault();
          const next=(i+delta+themes.length)%themes.length;
          event.currentTarget.parentElement?.querySelectorAll("button")[next].focus({preventScroll:true});
          setUnfolded(true);select(next);
        }}>{cat.name}</button>)}
    </div>
    <div className="me-caption" aria-live="polite">
      {current?<a onClick={route} href={selected<2?"#work":"#interest-debate"}>{current.action} ↗</a>:<span>[SELF::01] // assembled, never finished</span>}
    </div>
  </section>;
}
