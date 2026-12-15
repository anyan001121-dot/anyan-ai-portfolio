"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import ImpactHero from "./ImpactHero";
import { WorkGallery, PhotoDesk, StudioGuide } from "./StudioSections";
import { projects } from "./projects";
import "./Studio.css";
import "./SoftStudio.css";
import "./InteractiveStudio.css";

import AwardNotes from "./AwardNotes";
import IdentityMap from "./IdentityMap";
import "./Revision.css";

type ProjectGroup = "ai" | "data";

export default function Home() {
  const [projectGroup, setProjectGroup] = useState<ProjectGroup | "all">("all");
  const [surprise, setSurprise] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [pastHero, setPastHero] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const cursorDotRef = useRef<HTMLDivElement>(null);
  const cursorRingRef = useRef<HTMLDivElement>(null);
  const [cursorHost, setCursorHost] = useState<HTMLDialogElement | null>(null);
  const cursorPosition = useRef({ x: -1000, y: -1000, visible: false });
  useLayoutEffect(() => {
    const dot = cursorDotRef.current;
    const ring = cursorRingRef.current;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const precisePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!dot || !ring || reduceMotion || !precisePointer) return;

    document.body.classList.add("has-custom-cursor");
    let pointerX = cursorPosition.current.x;
    let pointerY = cursorPosition.current.y;
    let ringX = pointerX;
    let ringY = pointerY;
    let magneticTarget: HTMLElement | null = null;
    let hovering = false;
    let hoverElement: HTMLElement | null = null;
    let cursorFrame = 0;
    dot.classList.toggle("is-visible", cursorPosition.current.visible);
    ring.classList.toggle("is-visible", cursorPosition.current.visible);

    const wake = () => {
      if (!cursorFrame) cursorFrame = window.requestAnimationFrame(animateCursor);
    };
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      cursorPosition.current = { x: pointerX, y: pointerY, visible: true };
      wake();
      dot.classList.add("is-visible");
      ring.classList.add("is-visible");
    };
    const onPointerDown = () => ring.classList.add("is-pressed");
    const onPointerUp = () => ring.classList.remove("is-pressed");
    const animateCursor = () => {
      cursorFrame = 0;
      let targetX = pointerX;
      let targetY = pointerY;
      if (magneticTarget) {
        const bounds = magneticTarget.getBoundingClientRect();
        targetX = bounds.left + bounds.width / 2;
        targetY = bounds.top + bounds.height / 2;
      }
      ringX += (targetX - ringX) * 0.16;
      ringY += (targetY - ringY) * 0.16;
      const dotPull = magneticTarget ? 0.28 : 0;
      dot.style.transform = `translate3d(${pointerX + (targetX - pointerX) * dotPull - 4}px, ${pointerY + (targetY - pointerY) * dotPull - 4}px, 0)`;
      ring.style.transform = `translate3d(${ringX - 15}px, ${ringY - 15}px, 0) scale(${magneticTarget ? 2 : 1})`;
      if (Math.abs(targetX-ringX)+Math.abs(targetY-ringY)>.08) wake();
    };

    // One rule for every interactive element, found live as the pointer moves (so content rendered later,
    // dialogs included, behaves the same): small controls pull the ring in and snap it to their centre;
    // large surfaces such as cards, photos or the word cloud only tint the ring — same size as everywhere else.
    const INTERACTIVE = 'a[href], button:not(:disabled), summary, [role="button"], label, input, select, textarea';
    const setHover = (element: HTMLElement | null) => {
      if (element === hoverElement) return;
      hoverElement = element;
      wake();
      const bounds = element?.getBoundingClientRect();
      const small = Boolean(bounds && bounds.width <= 160 && bounds.height <= 80);
      magneticTarget = small ? element : null;
      hovering = Boolean(element) && !small;
      ring.classList.toggle("is-magnetic", small);
      ring.classList.toggle("is-hovering", hovering);
    };
    const onPointerOver = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      setHover((event.target as Element | null)?.closest?.<HTMLElement>(INTERACTIVE) ?? null);
    };
    const onLeaveWindow = (event: PointerEvent) => { if (!event.relatedTarget) setHover(null); };
    document.addEventListener("pointerover", onPointerOver, { passive: true });
    document.addEventListener("pointerout", onLeaveWindow, { passive: true });

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    wake();
    return () => {
      document.body.classList.remove("has-custom-cursor");
      window.cancelAnimationFrame(cursorFrame);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("pointerout", onLeaveWindow);
    };
  }, [cursorHost]);

  // Deep links (#work, #skills…): the browser looks for the anchor before React has rendered it,
  // so scroll there once the page exists.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id || id === "top") return;
    // Jump instantly once layout has settled; a smooth scroll here gets interrupted by the page's own setup.
    const timer = window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: "start", behavior: "instant" }), 80);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const sections = ["top", "self", "skills", "work", "contact", "about"] // nested ids first: skills sits inside work, contact inside about
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => Boolean(section));
    let frame = 0;
    const updateProgress = () => {
      frame = 0;
      const available = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(available > 0 ? Math.min(100, (window.scrollY / available) * 100) : 0);
      setPastHero(window.scrollY > window.innerHeight*.22);
      const marker = Math.max(80, window.innerHeight * 0.35);
      const visible = sections.find((section) => {
        const bounds = section.getBoundingClientRect();
        return bounds.top <= marker && bounds.bottom > marker;
      });
      if (available>0 && window.scrollY>=available-2) setActiveSection("contact");
      else if (visible) setActiveSection(visible.id);
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(updateProgress); };
    const resizeObserver = new ResizeObserver(schedule);
    resizeObserver.observe(document.body);
    updateProgress();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
    };
  }, []);

  const cursor = <>
    <div ref={cursorDotRef} className="cursor-dot" aria-hidden="true" />
    <div ref={cursorRingRef} className="cursor-ring" aria-hidden="true" />
  </>;

  return (
    <main className="site photos-on">
      {/* Hand the projector character to the floating guide once the visitor scrolls. */}
      <StudioGuide section={activeSection === "skills" ? "work" : activeSection === "contact" ? "about" : activeSection || "top"} hidden={!activeSection || !pastHero || activeSection === "skills" || activeSection === "contact"} onSurprise={() => { setSurprise((v) => v + 1); document.getElementById("work")?.scrollIntoView({ behavior: "smooth" }); }} />
      {/* Native dialogs live above every z-index; keep the cursor in that same top layer. */}
      {cursorHost ? createPortal(cursor, cursorHost) : cursor}
      <header className={`topbar${!activeSection || activeSection === "top" ? " is-over-poster" : ""}`}>
        <span className="scroll-progress" style={{ "--scroll-progress": `${scrollProgress}%` } as CSSProperties} aria-hidden="true" />
        <a className="wordmark magnetic" href="#top" aria-label="返回首页">AY<span>.</span></a>
        <nav aria-label="页面导航">
          {([["top", "首页"], ["self", "关于"], ["work", "项目"], ["skills", "能力"], ["contact", "联系"]] as const).map(([id, label]) => (
            <a key={id} className={(activeSection === id || (id === "self" && activeSection === "about") ? "active " : "") + "magnetic"} href={`#${id}`}>{label}</a>
          ))}
        </nav>
        <a className="ay-github" href="https://github.com/anyan001121-dot" target="_blank" rel="noreferrer"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .7A11.55 11.55 0 0 0 8.35 23.2c.57.1.78-.24.78-.55v-2.14c-3.18.69-3.85-1.36-3.85-1.36-.52-1.33-1.27-1.68-1.27-1.68-1.04-.72.08-.7.08-.7 1.15.09 1.76 1.19 1.76 1.19 1.02 1.77 2.68 1.26 3.34.96.1-.75.4-1.26.74-1.55-2.54-.29-5.22-1.28-5.22-5.71 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a10.94 10.94 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.44-2.68 5.42-5.23 5.71.41.36.78 1.06.78 2.14v3.14c0 .31.2.65.78.55A11.55 11.55 0 0 0 12 .7Z"/></svg>GitHub <span>↗</span></a>
      </header>

      <ImpactHero guideOut={pastHero} />

      <section className="self-map section" id="self">
        <div className="self-map-copy">
          <p className="section-index mono-label">01 / ABOUT ME</p>
          <div className="turning-point" aria-labelledby="turning-point-title">
            <h2 id="turning-point-title">从齿轮与图纸，<br/>走向数据与概率。</h2>
            <p>大二下学期，我做了一个让老师、辅导员和家人都捏把汗的决定：离开按部就班的机械工程，跨专业转入数据科学与大数据技术。我不想只画确定性的零件，更想在充满噪声的真实世界里，用数字寻找因果与规律。</p>
            <div className="turning-point-result"><strong>2<span>年</span></strong><p>修满新专业<b>四年全部学分</b></p></div>
            <p className="turning-point-awards">零基础跨界后的高强度演算，最终在赛场上得到了验证——我先后斩获 <strong>MathorCup 全国二等奖</strong>、<strong>长三角二等奖</strong>及校赛一等奖，完成了从“凭直觉猜”到“用模型证”的思维跃迁。</p>
            <AwardNotes cursor={setCursorHost}/>
          </div>
          <div className="education-list" aria-label="教育背景">
            <p>EDUCATION / 受教育经历</p>
            <article>
              <span>2025.09 - 2027.01（预计）</span>
              <div><strong>格拉斯哥大学 · 英国</strong><small>统计学硕士 (MSc Statistics)</small></div>
            </article>
            <article>
              <span>2020.09 - 2024.07</span>
              <div><strong>浙江农林大学</strong><small>数据科学与大数据技术学士</small></div>
            </article>
          </div>
        </div>
        <IdentityMap onFilter={setProjectGroup}/>
      </section>

      <WorkGallery projects={projects} group={projectGroup} onGroupChange={setProjectGroup} surprise={surprise} onCursorHostChange={setCursorHost} />

      <PhotoDesk />
    </main>
  );
}
