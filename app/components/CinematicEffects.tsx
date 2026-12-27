"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Real depth projection, no WebGL dependency. Animation pauses off-screen. */
export function ParticleSpace() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const points = Array.from({ length: 110 }, (_, i) => {
      const a = i * 2.399963;
      const y = 1 - 2 * (i + 0.5) / 110;
      const r = Math.sqrt(1-y*y);
      return { x: Math.cos(a)*r, y, z: Math.sin(a)*r, seed: i };
    });
    let w=0,h=0,dpr=1,raf=0,visible=true,last=0,angle=0,px=0,py=0;
    const resize=()=> {
      const box=canvas.getBoundingClientRect();
      w=box.width; h=box.height; dpr=Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width=Math.max(1,Math.floor(w*dpr)); canvas.height=Math.max(1,Math.floor(h*dpr));
      ctx.setTransform(dpr,0,0,dpr,0,0);
      if (media.matches) draw(0);
    };
    const draw=(now:number)=>{
      if (!w || !h) return;
      const dt = last ? Math.min(32,now-last) : 16; last=now;
      if (!media.matches) angle+=dt*0.00023;
      const turn=angle+Math.min(window.scrollY/900,1.5)*0.9+px*0.5;
      const c=Math.cos(turn), s=Math.sin(turn), sx=w*.50, sy=h*.5;
      const rad=Math.min(w,h)*.53;
      ctx.clearRect(0,0,w,h);
      const dots=points.map(p=>{
        const z=p.z*c-p.x*s;
        const x=p.x*c+p.z*s;
        const scale=2.6/(2.6+z);
        const drift=media.matches?0:Math.sin(angle*2+p.seed)*4;
        return {x:sx+x*rad*scale+px*14,y:sy+p.y*rad*.74*scale+py*12+drift,z,seed:p.seed,scale};
      }).sort((a,b)=>b.z-a.z);
      for (const p of dots) {
        const alpha=.18+(1-p.z/2)*.30;
        const color=p.seed%5===0?"255,155,79":"84,218,232";
        ctx.beginPath(); ctx.arc(p.x,p.y,Math.max(.6,(p.seed%7===0?2:1.05)*p.scale),0,Math.PI*2);
        ctx.fillStyle="rgba("+color+","+Math.min(.95,alpha)+")"; ctx.fill();
        if(p.seed%12===0){
          ctx.beginPath(); ctx.arc(p.x,p.y,Math.max(2,4.5*p.scale),0,Math.PI*2);
          ctx.strokeStyle="rgba("+color+",.12)"; ctx.stroke();
        }
      }
    };
    const tick=(now:number)=>{ draw(now); if(visible&&!media.matches&&!document.hidden) raf=requestAnimationFrame(tick); };
    const launch=()=>{cancelAnimationFrame(raf); last=0; if(visible&&!document.hidden){ if(media.matches) draw(0); else raf=requestAnimationFrame(tick); }};
    const onPointer=(e:PointerEvent)=>{ if(e.pointerType==="mouse"){px=(e.clientX/window.innerWidth-.5)*2;py=(e.clientY/window.innerHeight-.5)*2;} };
    const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;launch();},{rootMargin:"50px"});
    const ro=new ResizeObserver(resize);
    ro.observe(canvas); io.observe(canvas); resize(); launch();
    window.addEventListener("pointermove",onPointer,{passive:true});
    media.addEventListener("change",launch); document.addEventListener("visibilitychange",launch);
    return()=>{io.disconnect();ro.disconnect();cancelAnimationFrame(raf);window.removeEventListener("pointermove",onPointer);media.removeEventListener("change",launch);document.removeEventListener("visibilitychange",launch);};
  },[]);
  return <canvas className="particle-space" ref={ref} aria-hidden="true"/>;
}

/** Pointer-driven CSS perspective; visual only and disabled for reduced motion/touch. */
export function TiltCard({children,className=""}:{children:ReactNode;className?:string}) {
  const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const el=ref.current;
    if(!el) return;
    const onMove=(e:PointerEvent)=>{
      if(e.pointerType!=="mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const r=el.getBoundingClientRect();
      el.style.setProperty("--rx",((.5-(e.clientY-r.top)/r.height)*9).toFixed(2)+"deg");
      el.style.setProperty("--ry",(((e.clientX-r.left)/r.width-.5)*11).toFixed(2)+"deg");
      el.style.setProperty("--mx",((e.clientX-r.left)/r.width*100).toFixed(1)+"%");
      el.style.setProperty("--my",((e.clientY-r.top)/r.height*100).toFixed(1)+"%");
    };
    const reset=()=>{el.style.setProperty("--rx","0deg");el.style.setProperty("--ry","0deg");el.style.setProperty("--mx","50%");el.style.setProperty("--my","50%");};
    el.addEventListener("pointermove",onMove,{passive:true});el.addEventListener("pointerleave",reset);
    return()=>{el.removeEventListener("pointermove",onMove);el.removeEventListener("pointerleave",reset);};
  },[]);
  return <div className={"tilt-card "+className} ref={ref}>{children}</div>;
}

/** Scroll-sensitive movement in each visible section, without changing layout or reading position. */
export function ScrollScenes(){
  useEffect(()=>{
    const sections=Array.from(document.querySelectorAll<HTMLElement>(".scene-band"));
    if(!sections.length) return;
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf=0;
    const update=()=>{
      const vh=window.innerHeight;
      for(const el of sections){
        const r=el.getBoundingClientRect();
        if(r.bottom<0||r.top>vh)continue;
        const p=Math.max(0,Math.min(1,(vh-r.top)/(vh+r.height)));
        el.style.setProperty("--scene-progress",p.toFixed(3));
        el.style.setProperty("--scene-shift",reduced.matches?"0px":((p-.5)*140).toFixed(1)+"px");
        el.classList.add("scene-seen");
      }
    };
    const onScroll=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(update);};
    update();
    window.addEventListener("scroll",onScroll,{passive:true});
    window.addEventListener("resize",onScroll);
    return()=>{window.removeEventListener("scroll",onScroll);window.removeEventListener("resize",onScroll);cancelAnimationFrame(raf);};
  },[]);
  return null;
}
