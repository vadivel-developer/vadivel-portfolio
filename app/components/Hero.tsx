import Image from "next/image";
import Link from "next/link";
import { profile, skills } from "../data/portfolio";
import Icon from "./Icon";
import { Counter, Parallax, Reveal } from "./Motion";
import { ParticleSpace, TiltCard } from "./CinematicEffects";

const stats=[
 {n:5,s:"+",label:"Years building for the web"},
 {n:50,s:"+",label:"WordPress projects"},
 {n:Math.floor(skills.length/10)*10,s:"+",label:"Technologies & tools"},
];
const chips=[
 {icon:"fa-brands fa-wordpress",label:"WordPress",pos:"orbit-chip-one"},
 {icon:"fa-brands fa-hubspot",label:"HubSpot CMS",pos:"orbit-chip-two"},
 {icon:"fa-brands fa-react",label:"Next.js",pos:"orbit-chip-three"},
];
export default function Hero(){
 return(
  <section id="home" className="hero-cinematic relative overflow-hidden">
   <div className="hero-grid" aria-hidden="true"/>
   <div className="hero-shell mx-auto max-w-6xl px-6 md:px-10">
    <div className="hero-composition">
     <div className="hero-copy">
      <Reveal><div className="hero-kicker"><span className="pulse-dot"/> AVAILABLE FOR NEW PROJECTS <span className="hero-location">{profile.location}</span></div></Reveal>
      <Reveal delay={.08}>
       <p className="hero-intro">HELLO, I AM <strong>{profile.name}</strong></p>
       <h1 className="hero-headline">I build digital experiences<span className="hero-gradient"> that perform.</span></h1>
      </Reveal>
      <Reveal delay={.16}>
       <p className="hero-role">Web Developer <span> / </span> CMS Specialist <span> / </span> AI-assisted workflows</p>
       <p className="hero-description">I turn designs into responsive, accessible web experiences with Next.js, WordPress and HubSpot CMS. With 5+ years of hands-on experience, I bring together clean development, SEO, performance, and automation to help teams ship confidently.</p>
       <div className="hero-actions">
        <Link href="/projects" className="hero-primary">Explore my work <Icon name="fa-solid fa-arrow-right"/></Link>
        <a href="/pdf/vadivel-resume.pdf" target="_blank" rel="noreferrer" className="hero-secondary"><Icon name="fa-solid fa-download"/> Download resume</a>
       </div>
       <div className="hero-socials"><span>CONNECT</span><a href={profile.github} aria-label="GitHub" rel="noreferrer" target="_blank"><Icon name="fa-brands fa-github"/></a><a href={profile.linkedin} aria-label="LinkedIn" rel="noreferrer" target="_blank"><Icon name="fa-brands fa-linkedin"/></a><Link href="/contact">LET'S TALK <Icon name="fa-solid fa-arrow-right"/></Link></div>
      </Reveal>
     </div>
     <div className="hero-visual" aria-label="Portrait of Vadivel T and his technology stack">
      <ParticleSpace/>
      <div className="orbit-ring ring-one" aria-hidden="true"/><div className="orbit-ring ring-two" aria-hidden="true"/><div className="orbit-ring ring-three" aria-hidden="true"/>
      <Parallax speed={.045} className="portrait-parallax">
       <TiltCard className="portrait-tilt">
        <div className="portrait-frame">
         <div className="portrait-meta"><span>DEVELOPER PROFILE</span><span className="portrait-light">● ONLINE</span></div>
         <div className="portrait-image">
          <Image src="/images/vadivel-web-developer.jpg" alt={profile.name} width={380} height={380} priority sizes="(min-width: 1024px) 365px, 280px" className="h-full w-full object-cover object-top"/>
          <div className="portrait-shade"/>
         </div>
         <div className="portrait-caption"><span><strong>{profile.name}</strong><small>Web & CMS Developer</small></span><span className="portrait-code">&lt;/&gt;</span></div>
        </div>
        {chips.map(c=><span key={c.label} className={"orbit-chip "+c.pos}><Icon name={c.icon}/>{c.label}</span>)}
       </TiltCard>
      </Parallax>
      <span aria-hidden="true" className="visual-index">FIG. 01 / DIGITAL CRAFT</span>
     </div>
    </div>
    <dl className="hero-stats">
      {stats.map((s,i)=><Reveal key={s.label} delay={i*.08}><div className="stat-tile"><dt><Counter to={s.n} suffix={s.s}/></dt><dd>{s.label}</dd><span aria-hidden="true">0{i+1}</span></div></Reveal>)}
    </dl>
    <a href="#projects" className="scroll-note"><span className="scroll-notch"/><span>SCROLL TO EXPLORE</span><span>01 — 07</span></a>
   </div>
  </section>
 );
}
