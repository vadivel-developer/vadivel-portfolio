import Link from "next/link";
import Image from "next/image";
import Icon from "./Icon";
import { Reveal } from "./Motion";
import { TiltCard } from "./CinematicEffects";

type P={title:string;slug:string;tag?:string;tags?:string[];technologies?:string[];desc:string;outcome?:string;image?:string;[key:string]:unknown};
const captions=["CMS ENGINEERING","PROCESS AUTOMATION","AI INTEGRATION","FRONTEND","FULL-STACK","CMS DEVELOPMENT"];
export default function ProjectsIndex({projects,limit}:{projects:P[];limit?:number}){
 const list=(limit?projects.slice(0,limit):projects).filter(Boolean);
 return <div className="project-grid">
 {list.map((p,i)=>{
  const tech=p.technologies?.length?p.technologies:p.tags??[];
  return <Reveal key={p.slug} delay={(i%3)*.09} className="h-full">
   <TiltCard className="project-tilt h-full">
    <Link href={"/projects/"+p.slug} className="project-card group">
     <div className="project-media">
      {p.image && p.slug !== "hubspot-development-project"?<Image src={p.image} alt={p.title+" project illustration"} fill sizes="(min-width:1024px) 350px, (min-width:768px) 45vw, 90vw" className="project-image"/>:<div className="project-placeholder"><Icon name={p.slug === "hubspot-development-project" ? "fa-brands fa-hubspot" : "fa-solid fa-code"}/></div>}
      <span className="project-index">0{i+1}</span><span className="project-tag">{p.tag??captions[i%captions.length]}</span>
     </div>
     <div className="project-body">
      <p className="project-eyebrow">{captions[i%captions.length]}</p>
      <h3>{p.title}</h3>
      <p className="project-description">{p.desc}</p>
      {p.outcome && <div className="project-outcome"><span>OUTCOME</span><p>{p.outcome}</p></div>}
      <div className="project-tech">{tech.slice(0,4).map(t=><span key={t}>{t}</span>)}</div>
      <div className="project-footer"><span>Read case study</span><span className="project-arrow"><Icon name="fa-solid fa-arrow-right"/></span></div>
     </div>
    </Link>
   </TiltCard>
  </Reveal>;
 })}
 </div>;
}
