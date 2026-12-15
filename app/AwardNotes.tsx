"use client";

import {useRef, useState} from "react";
import {projects} from "./projects";

const papers=["qar","ev"].map(id=>projects.find(p=>p.id===id)!);

export default function AwardNotes({cursor}:{cursor:(host:HTMLDialogElement|null)=>void}){
  const dialog=useRef<HTMLDialogElement>(null);
  const [page,show]=useState(0);
  const project=papers[page];

  function open(){
    const node=dialog.current!;
    show(0);
    node.showModal();
    node.scrollTop=0;
    cursor(node);
  }
  return <>
    <button className="notes-open" type="button" onClick={open} aria-haspopup="dialog">
      翻看获奖建模手稿 <span aria-hidden="true">↗</span>
    </button>
    <dialog ref={dialog} className="case-file notes-book" aria-label="获奖建模手稿"
      onClose={()=>cursor(null)} onPointerDown={e=>{if(e.target===e.currentTarget)e.currentTarget.close();}}>
      <div className="case-toolbar">
        <span>建模手稿 · 据竞赛项目记录整理</span>
        <button type="button" onClick={()=>dialog.current?.close()}>关闭 ×</button>
      </div>
      <div className="notes-sheet">
        <div className="notes-tabs" role="group" aria-label="选择获奖项目">
          {papers.map((paper,i)=><button type="button" key={paper.id} aria-pressed={i===page}
            onClick={()=>show(i)}>0{i+1} / {i===0?"MathorCup":"长三角"}</button>)}
        </div>
        <article aria-live="polite">
          <h3>{project.title}</h3>
          <p>{project.year} · {project.award}</p>
          <h4>{project.decision?.title}</h4>
          <p>{project.star.action}</p>
          <dl>{project.evidence?.items.map(item=><div key={item.label}>
            <dt>{item.label}</dt><dd>{item.text}</dd>
          </div>)}</dl>
        </article>
      </div>
    </dialog>
  </>;
}
