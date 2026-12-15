"use client";
import {useState} from "react";
import course from "./course.json";
import "./VideoDemo.css";

const examples=[
  {question:"栈和队列有什么区别？",label:"栈与队列",ids:[0,1],claims:["栈遵循后进先出规则","队列遵循先进先出规则"]},
  {question:"前序和中序遍历先访问谁？",label:"二叉树",ids:[2,3],claims:["先访问根节点","左子树、根节点、右子树"]},
  {question:"广度优先搜索用什么存待访问的节点？",label:"广度优先",ids:[4],claims:["队列保存待访问节点"]},
  {question:"完整遍历一棵二叉树需要多久？",label:"复杂度",ids:[5],claims:["时间复杂度为 O(n)"]}
];
const time=(ms:number)=>String(Math.floor(ms/60000)).padStart(2,"0")+":"+String(Math.floor(ms/1000)%60).padStart(2,"0");

export default function VideoDemo(){
  const [picked,pick]=useState(0),[line,select]=useState(0);
  const item=examples[picked];
  const span=course.spans[item.ids[line]],claim=item.claims[line];
  const [prefix,suffix]=span.text.split(claim);
  return <section className="va-demo" aria-label="时间戳溯源演示">
    <div className="va-caption">数据结构课 <span>人工编写片段 · 离线演示</span></div>
    <div className="va-topics" role="group" aria-label="选择课程问题">{examples.map(({label},i)=>
      <button key={label} type="button" aria-pressed={i===picked} onClick={()=>{pick(i);select(0);}}>{label}</button>)}</div>
    <h3>{item.question}</h3>
    <div className="va-quotes" role="group" aria-label="点时间戳核对原文">{item.ids.map((id,i)=>
      <button type="button" key={id} onClick={()=>select(i)} aria-pressed={i===line}>
        <span>{item.claims[i]}</span><b>{time(course.spans[id].start_ms)} ↘</b>
      </button>)}</div>
    <div className="va-source" aria-live="polite">
      <div><strong>{time(span.start_ms)} – {time(span.end_ms)}</strong> {span.source==="ASR"?"语音转写":"画面文字"} · {span.source}</div>
      <p>{prefix}<mark>{claim}</mark>{suffix}</p>
    </div>
    <div className="va-track" aria-hidden="true"><i style={{left:(span.start_ms/18600)+"%"}}/></div>
    <div className="va-time"><span>00:00</span><span>点时间戳核对原文</span><span>31:00</span></div>
  </section>;
}
