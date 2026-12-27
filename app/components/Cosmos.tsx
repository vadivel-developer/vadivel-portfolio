"use client";
import {useEffect,useRef,useState} from "react";
type V=[number,number,number];
const TAU=Math.PI*2;
const clamp=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x));
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const ease=(x:number)=>{const t=clamp(x);return t*t*(3-2*t)};
const fract=(x:number)=>x-Math.floor(x);
const centers=[.77,.20,.81,.18,.79,.22,.80,.24,.5];
const colors=[[255,197,112],[236,190,112],[255,171,87],[142,217,255],[255,203,125],[149,211,237],[227,176,103],[180,222,245],[255,214,143]];
function form(i:number,n:number,s:number):V{
 const u=(i+.5)/n,v=fract(i*.61803398875),a=i*2.39996323,z=1-2*u,r=Math.sqrt(1-z*z);
 const globe:V=[r*Math.cos(a),z,r*Math.sin(a)];
 if(s===0)return globe;
 if(s===1){const band= i%5;if(band===0){const rr=1.16+v*.43;return [rr*Math.cos(a),.045*Math.sin(i),rr*Math.sin(a)]}return [globe[0]*.78,globe[1]*.78,globe[2]*.78]}
 if(s===2){if(i%5<2){const rr=1.2+v*.55;return [Math.cos(a)*rr,.05*Math.sin(a*4),Math.sin(a)*rr]}return [globe[0]*.83,globe[1]*.83,globe[2]*.83]}
 if(s===3){const ring=i%3,theta=u*TAU*3,phi=a,rr=.94+.16*Math.cos(phi);const x=rr*Math.cos(theta),y=.16*Math.sin(phi),zz=rr*Math.sin(theta);return ring===0?[x,y,zz]:ring===1?[y,x,zz]:[x,zz,y]}
 if(s===4){const lane=i%5,theta=(u-.5)*3.2;return [theta,(lane-2)*.23+.12*Math.sin(theta*3),.32*Math.cos(theta*2+lane*.85)]}
 if(s===5){const rr=.35+.93*Math.sqrt(u),theta=a+u*5;return [rr*Math.cos(theta),rr*Math.sin(theta),.22*Math.sin(theta*2+u*6)]}
 if(s===6){const arm=i%4,rr=.12+1.32*Math.sqrt(u),th=arm*Math.PI/2+rr*3.9+v*.35;return [rr*Math.cos(th),.14*Math.sin(a),rr*Math.sin(th)]}
 if(s===7){const j=i%4,rr=.3+.85*Math.sqrt(u),theta=a+j*Math.PI/2;return [rr*Math.cos(theta),.38*Math.sin(theta*2),rr*Math.sin(theta)]}return [globe[0]*.62,globe[1]*.62,globe[2]*.62];
}
export default function Cosmos(){
 const canvas=useRef<HTMLCanvasElement>(null),skip=useRef(false),audioRef=useRef<HTMLAudioElement>(null),ambientRef=useRef<HTMLAudioElement>(null),scrollAudioRef=useRef<HTMLAudioElement>(null),soundEnabled=useRef(false),soundWanted=useRef(true),startSound=useRef<()=>void>(()=>{}),introStart=useRef(0);const [chapter,setChapter]=useState(0),[opening,setOpening]=useState(false),[sound,setSound]=useState(false);
 useEffect(()=>{
 const c=canvas.current,ctx=c?.getContext("2d");if(!c||!ctx)return;
 const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
 const intro=!reduced&&!location.hash&&scrollY<50;
 const started=performance.now();introStart.current=started;let open=intro,dead=false,w=1,h=1,frame=0,last=0,progress=0,target=0,shown=-1,velocity=0,px=0,py=0,mx=0,my=0,arrival=-1;
 if(open){document.body.classList.remove("earth-profile-ready","agent-intro-complete");document.body.classList.add("earth-intro-active","cosmic-opening");setOpening(true)}
 const finish=()=>{if(!open)return;open=false;arrival=performance.now();document.body.classList.remove("earth-intro-active","cosmic-opening");document.body.classList.add("earth-profile-ready","agent-intro-complete");setOpening(false);audioRef.current?.pause()};
  const key=(e:KeyboardEvent)=>{if(e.key==="Escape")skip.current=true};window.addEventListener("keydown",key);
 let scrollLast=scrollY,scrollEnergy=0;
 try{soundWanted.current=sessionStorage.getItem("portfolio-sound")!=="muted"}catch{}
 const launchSound=()=>{const a=audioRef.current,b=ambientRef.current,fx=scrollAudioRef.current;if(!soundWanted.current||!a||!b||!fx||soundEnabled.current)return;
 b.volume=open?.25:.59;fx.volume=0;
 const play=b.play();fx.play().catch(()=>{});
 if(open){a.currentTime=clamp((performance.now()-introStart.current)/1000,0,5.35);a.volume=.85;a.play().catch(()=>{})}
 play.then(()=>{if(!soundWanted.current){a.pause();b.pause();fx.pause();return}soundEnabled.current=true;setSound(true)}).catch(()=>{soundEnabled.current=false;a.pause();fx.pause();setSound(false)})};
 startSound.current=launchSound;
 const gesture=(e:Event)=>{if(e.target instanceof Element&&e.target.closest(".cosmic-sound"))return;if(soundWanted.current&&!soundEnabled.current)launchSound()};
 window.addEventListener("pointerdown",gesture,{passive:true});window.addEventListener("keydown",gesture);if(soundWanted.current)launchSound();
 const n=innerWidth<700?1450:2900;
 const forms=Array.from({length:9},(_,s)=>Array.from({length:n},(_,i)=>form(i,n,s)));
 const stars=Array.from({length:260},(_,i)=>({x:fract(i*.75487766),y:fract(i*.56984029),z:.18+fract(i*.31830989)*.82,seed:i*9.73}));
 const glow=document.createElement("canvas");glow.width=glow.height=32;const g=glow.getContext("2d")!;const gr=g.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,"#fff4d6");gr.addColorStop(.22,"#ffd396aa");gr.addColorStop(1,"#ffb25a00");g.fillStyle=gr;g.fillRect(0,0,32,32);
 const update=()=>{const sections=Array.from(document.querySelectorAll<HTMLElement>("[data-cosmic-scene]"));const y=scrollY+innerHeight*.5;let s=0;for(let j=0;j<sections.length-1;j++){const a=sections[j].getBoundingClientRect().top+scrollY+sections[j].offsetHeight*.5,b=sections[j+1].getBoundingClientRect().top+scrollY+sections[j+1].offsetHeight*.5;if(y>=a)s=j+clamp((y-a)/Math.max(1,b-a))}target=clamp(s,0,8);const k=Math.round(target);if(k!==shown){shown=k;setChapter(k)}};
 const resize=()=>{w=innerWidth;h=innerHeight;const d=Math.min(devicePixelRatio,1.5);c.width=w*d;c.height=h*d;ctx.setTransform(d,0,0,d,0,0);update()};resize();window.addEventListener("resize",resize);window.addEventListener("scroll",update,{passive:true});
 const pointer=(e:PointerEvent)=>{px=(e.clientX/w-.5)*2;py=(e.clientY/h-.5)*2};window.addEventListener("pointermove",pointer,{passive:true});
 const draw=(now:number)=>{
 if(dead)return;frame=requestAnimationFrame(draw);if(document.hidden||now-last<22)return;last=now;const seconds=reduced?0:(now-started)/1000;
 if(open&&(skip.current||seconds>=3.85))finish();
 const old=progress;progress=reduced?target:mix(progress,target,.065);velocity=mix(velocity,Math.abs(progress-old),.14);const scrollDelta=Math.abs(scrollY-scrollLast);scrollLast=scrollY;scrollEnergy=mix(scrollEnergy,clamp(scrollDelta/25+velocity*12),scrollDelta>0?.35:.10);if(ambientRef.current&&soundEnabled.current){const a=ambientRef.current,to=open?(audioRef.current?.paused ? .32 : .10):.57+Math.min(.15,velocity*6);a.volume=mix(a.volume,to,.08);if(scrollAudioRef.current){const fx=scrollAudioRef.current;fx.volume=mix(fx.volume,open?0:Math.min(.48,scrollEnergy*.55),.20)}}mx=mix(mx,px,.045);my=mix(my,py,.045);
 const scene=Math.floor(progress),next=Math.min(8,scene+1),raw=progress-scene,t=ease(raw);
 const rgb=colors[scene].map((v,j)=>Math.round(mix(v,colors[next][j],t))).join(",");
 const mobile=w<750,base=Math.min(w*(mobile?.38:.22),h*.32),normalX=w*(mobile?.66:mix(centers[scene],centers[next],t)),normalY=h*(mobile?.25:.50);
 const av=document.querySelector(".flight-avatar-top")?.getBoundingClientRect(),ax=av?av.left+av.width/2:w*.5,ay=av?av.top+av.height/2:h*.35;
 const blast=0;
 const depart=1;
 const cx=open?mix(w*.5,normalX,depart):normalX+mx*33,cy=open?mix(h*.46,normalY,depart):normalY+my*20;
 const scale=(open?mix(Math.min(w,h)*(.29+.065*ease(seconds/1.7)),base,depart):base)*(1+.25*Math.sin(raw*Math.PI)+Math.min(.12,velocity*3));
 const dim=open?ease((seconds-2.65)/1.2)*(mobile?.44:.65):mobile?.44:.65;
 ctx.globalCompositeOperation="source-over";ctx.globalAlpha=1;ctx.fillStyle="#102139";ctx.fillRect(0,0,w,h);
 const atmosphere=ctx.createLinearGradient(0,0,w,h);atmosphere.addColorStop(0,"#132c43");atmosphere.addColorStop(.47,"#14273c");atmosphere.addColorStop(1,"#0d1c2d");ctx.fillStyle=atmosphere;ctx.fillRect(0,0,w,h);
 // One flowing warm nebula, never reset between chapters.
 for(let j=0;j<3;j++){const x=w*(.18+j*.31)+Math.sin(progress*.5+j)*w*.1,y=h*(.3+.27*j)+Math.cos(progress*.7+j)*h*.06,r=Math.min(w,h)*(.55+j*.14);const fog=ctx.createRadialGradient(x,y,0,x,y,r);fog.addColorStop(0,j===1?"rgba(93,167,217,.15)":"rgba(231,158,69,.11)");fog.addColorStop(.5,"rgba(66,127,165,.035)");fog.addColorStop(1,"rgba(8,17,30,0)");ctx.fillStyle=fog;ctx.fillRect(x-r,y-r,r*2,r*2)}
 for(const s of stars){const x=(s.x*w+mx*14*s.z+w)%w,y=(s.y*h+progress*37*s.z+h)%h;ctx.globalAlpha=.23+s.z*.52;ctx.fillStyle=s.seed%4<1?"#ffc47f":"#d8ecff";const r=.45+s.z*.95;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();if(s.z>.92){ctx.globalAlpha=.28;ctx.drawImage(glow,x-5,y-5,10,10)}}
 ctx.globalCompositeOperation="lighter";
 // Opening: two gold light streams sweep towards the portrait, forming a clean halo.
 if(open){
  const gather=ease((seconds-.35)/2.1),settle=ease((seconds-2.25)/1.4),fade=1-ease((seconds-3.25)/.6),ox=mix(w*.5,ax,gather),oy=mix(h*.48,ay,gather),r=(av?av.width/2:68)+9;
  const halo2=ctx.createRadialGradient(ox,oy,0,ox,oy,Math.min(w,h)*.48);halo2.addColorStop(0,"rgba(255,210,140,.12)");halo2.addColorStop(.24,"rgba(171,211,240,.07)");halo2.addColorStop(1,"rgba(15,33,52,0)");ctx.globalAlpha=fade;ctx.fillStyle=halo2;ctx.fillRect(0,0,w,h);
  for(let i=0;i<940;i++){const a=i*2.39996323,seed=fract(Math.sin(i*78.233+19.19)*43758.5453),side=i%2?1:-1,track=fract(seed+seconds*.34),rr=(.18+.75*track)*Math.min(w,h),theta=a+seconds*1.7;
   const startX=w*.5+side*w*.53*(1-track)+Math.cos(theta)*rr*.42,startY=h*.49+Math.sin(theta)*rr*.56;
   const ringR=r+(i%7)*1.9,ringAngle=a+seconds*.84,x=mix(startX,ox+Math.cos(ringAngle)*ringR,gather),y=mix(startY,oy+Math.sin(ringAngle)*ringR,gather),tail=(1-gather)*(3+seed*18);
   ctx.globalAlpha=fade*(.22+seed*.65);ctx.strokeStyle=i%6===0?"#fff0c8":"#eec486";ctx.lineWidth=.6+seed*1.15;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+side*tail,y+Math.cos(theta)*tail*.27);ctx.stroke();ctx.fillStyle=i%6===0?"#fff3d6":"#f0c17d";ctx.beginPath();ctx.arc(x,y,.6+seed*1.2,0,TAU);ctx.fill();if(i%17===0){ctx.globalAlpha=fade*.30;ctx.drawImage(glow,x-5,y-5,10,10)}}
  for(let j=0;j<3;j++){const radius=r+j*9+(1-gather)*Math.min(w,h)*(.21+j*.05);ctx.globalAlpha=fade*gather*(.68-j*.13);ctx.strokeStyle="#ffe3b3";ctx.lineWidth=j===0?1.8:1;ctx.beginPath();ctx.arc(ox,oy,radius,seconds*1.7+j*1.1,seconds*1.7+j*1.1+TAU*(.70+.10*j));ctx.stroke()}
  if(settle>.03){ctx.globalAlpha=fade*settle*.70;const radius=r+settle*29;ctx.strokeStyle="#ffdfad";ctx.lineWidth=1;ctx.beginPath();ctx.arc(ax,ay,radius,0,TAU);ctx.stroke()}
  if(seconds<2.65){ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";return}
 }
 const halo=ctx.createRadialGradient(cx,cy,0,cx,cy,scale*2.1);halo.addColorStop(0,"rgba("+rgb+",.12)");halo.addColorStop(.47,"rgba("+rgb+",.055)");halo.addColorStop(1,"rgba("+rgb+",0)");ctx.globalAlpha=dim;ctx.fillStyle=halo;ctx.fillRect(cx-scale*2.1,cy-scale*2.1,scale*4.2,scale*4.2);
 const angle=seconds*.21+2.5*Math.min(seconds,1.6)+.62*clamp(seconds-1.6,0,2.25)+progress*.9,ca=Math.cos(angle),sa=Math.sin(angle),tilt=.23+.26*Math.sin(progress*.68),ct=Math.cos(tilt),st=Math.sin(tilt);
 const split=open?blast:.08*Math.sin(raw*Math.PI);const formIn=open?ease(seconds/1.25):1;const dotFade=open?ease(seconds/.45):1;const pts:Array<[number,number,number,number,number]>=[];
 for(let i=0;i<n;i++){const a=forms[scene][i],b=forms[next][i];let x=mix(a[0],b[0],t),y=mix(a[1],b[1],t),z=mix(a[2],b[2],t);const f=1+split*(.25+fract(i*.31831)*1.4);
 x*=f;y*=f;z*=f;if(open&&formIn<1){const random=fract(i*.6180339),a=i*2.39996+seconds*1.4,rr=1.8+random*2.4,twist=1-formIn;x=mix(Math.cos(a)*rr,x,formIn);y=mix(Math.sin(a)*rr*.67,y,formIn);z=mix((random-.5)*2,z,formIn);x+=twist*Math.sin(a)*.35}if(open&&blast>.001){const sector=Math.floor((Math.atan2(z,x)+Math.PI)/TAU*11),out=sector*TAU/11+.285,spread=blast*(.24+(sector%4)*.14);x+=Math.cos(out)*spread;y+=Math.sin(sector*2.71)*spread*.8;z+=Math.sin(out)*spread;const rot=blast*.44*Math.sin(sector*4.3),xx=x*Math.cos(rot)-y*Math.sin(rot);y=x*Math.sin(rot)+y*Math.cos(rot);x=xx}const X=x*ca+z*sa,Z=-x*sa+z*ca,Y=y*ct-Z*st,depth=y*st+Z*ct,p=3.8/Math.max(1.5,3.8-depth);
 pts.push([cx+X*scale*p,cy+Y*scale*p,depth,p,i]);}
 pts.sort((a,b)=>a[2]-b[2]);
 for(const [x,y,z,p,i] of pts){const a=clamp(.32+(z+1.2)*.23,.13,.9)*dim*dotFade;ctx.globalAlpha=a;ctx.fillStyle=i%7===0?"#fff0c9":i%5===0?"#ffb35d":"rgb("+rgb+")";ctx.beginPath();ctx.arc(x,y,clamp(.95*p,.5,2.2),0,TAU);ctx.fill();if(i%10===0){ctx.globalAlpha=a*.54;ctx.drawImage(glow,x-5*p,y-5*p,10*p,10*p)}}
 // Moving depth field: responds continuously to the pointer and scroll velocity.
 if(!reduced&&!open){const impulse=clamp(velocity*19),travel=progress*.22;for(let j=0;j<3;j++){const ar=(seconds*.08+progress*.38+j*2.094),xx=w*(.5+.36*Math.cos(ar))+mx*23,yy=h*(.5+.30*Math.sin(ar+travel))+my*16,rad=Math.min(w,h)*(.12+j*.045);ctx.globalAlpha=.22+impulse*.19;ctx.strokeStyle=j%2?"#b6e6ff":"#ffcc86";ctx.lineWidth=.7;ctx.beginPath();ctx.ellipse(xx,yy,rad,rad*.30,ar*.46,0,TAU);ctx.stroke();for(let i=0;i<36;i++){const a=i*TAU/36+seconds*.31,rx=Math.cos(a)*rad,ry=Math.sin(a)*rad*.30,rot=ar*.46,x=xx+rx*Math.cos(rot)-ry*Math.sin(rot),y=yy+rx*Math.sin(rot)+ry*Math.cos(rot);ctx.globalAlpha=.22+impulse*.18;ctx.fillStyle="#ffda9d";ctx.beginPath();ctx.arc(x,y,i%8===0?1.9:.85,0,TAU);ctx.fill()}}if(impulse>.03){for(let i=0;i<54;i++){const v=stars[i],x=v.x*w,y=(v.y*h+progress*37*v.z+h)%h;ctx.globalAlpha=impulse*.32;ctx.strokeStyle="#ffdfad";ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(x-w*.5)*impulse*.1,y+(y-h*.5)*impulse*.1);ctx.stroke()}}}
 // A continuous gold current follows the camera through every chapter.
 const track=(u:number,lane:number):[number,number]=>[w*(.91+.038*Math.sin(u*TAU+progress*.77+lane*.13)+.016*Math.sin(u*TAU*2-progress*.41))+lane*9,u*h];
 const intensity=open?.36:.30+Math.min(.35,velocity*8);
 for(let j=-1;j<=1;j++){ctx.lineWidth=j===0?1.2:.55;ctx.globalAlpha=intensity*(j===0?1:.42);ctx.strokeStyle="#ffd18c";ctx.beginPath();for(let i=0;i<=95;i++){const [x,y]=track(i/95,j);i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke()}
 const head=fract(seconds*.085+progress*.19+.16);for(let i=0;i<100;i++){const u=fract(head-i*.0071),[x,y]=track(u,0);const a=(1-i/100)*intensity;ctx.globalAlpha=a;ctx.fillStyle="#ffcf91";ctx.beginPath();ctx.arc(x,y,.65+1.4*(1-i/100),0,TAU);ctx.fill();if(i%9===0){ctx.globalAlpha=a*.65;ctx.drawImage(glow,x-8,y-8,16,16)}}
 // A precise circular light pulse introduces the actual portrait.
 const pulse=open?ease((seconds-2.6)/1.25):arrival>=0?1-ease((now-arrival)/950):0;
 if(pulse>0){const r=(av?av.width/2:68)+10+(1-pulse)*24;ctx.globalAlpha=pulse*.72;ctx.strokeStyle="#ffdc9e";ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(ax,ay,r,0,TAU);ctx.stroke()}
 ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";
 };
 frame=requestAnimationFrame(draw);return()=>{dead=true;cancelAnimationFrame(frame);window.removeEventListener("keydown",key);window.removeEventListener("pointerdown",gesture);window.removeEventListener("keydown",gesture);audioRef.current?.pause();ambientRef.current?.pause();scrollAudioRef.current?.pause();soundEnabled.current=false;window.removeEventListener("resize",resize);window.removeEventListener("scroll",update);window.removeEventListener("pointermove",pointer);document.body.classList.remove("earth-intro-active","cosmic-opening","earth-profile-ready","agent-intro-complete")};
 },[]);
 return <><canvas ref={canvas} className="cosmos-canvas" aria-hidden="true"/><audio ref={audioRef} src="/audio/portfolio-awakening-v2.wav" preload="metadata"/><audio ref={ambientRef} src="/audio/portfolio-orbit-v3.wav" loop preload="metadata"/><audio ref={scrollAudioRef} src="/audio/portfolio-scroll.wav" loop preload="metadata"/>{opening&&<button className="cosmic-skip" type="button" onClick={()=>{skip.current=true}}>Skip intro</button>}<button className={"cosmic-sound "+(opening?"":"cosmic-sound-ambient")} type="button" aria-pressed={sound} onClick={()=>{if(sound){soundWanted.current=false;soundEnabled.current=false;audioRef.current?.pause();ambientRef.current?.pause();scrollAudioRef.current?.pause();try{sessionStorage.setItem("portfolio-sound","muted")}catch{}setSound(false)}else{soundWanted.current=true;try{sessionStorage.setItem("portfolio-sound","on")}catch{}startSound.current()}}}>{sound?"Mute sound":"Enable sound"}</button></>
}