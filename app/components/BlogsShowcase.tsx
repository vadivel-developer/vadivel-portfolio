import Link from "next/link";
import Image from "next/image";
import Icon from "./Icon";
import { Reveal } from "./Motion";
type B={title:string;slug:string;tag?:string;image?:string;desc:string};
export default function BlogsList({blogs,limit}:{blogs:B[];limit?:number}){
 const list=(limit?blogs.slice(0,limit):blogs).filter(Boolean);
 return <div className="article-grid">{list.map((b,i)=><Reveal key={b.slug} delay={(i%3)*.07} className="h-full">
 <Link href={"/blogs/"+b.slug} className="article-card group">
  <div className="article-image">{b.image?<Image src={b.image} fill alt={b.title+" illustration"} sizes="(min-width:1024px) 350px, 90vw" className="object-cover"/>:<div className="project-placeholder"><Icon name="fa-solid fa-book"/></div>}<span>{b.tag??"Articles"}</span></div>
  <div className="article-body"><p className="project-eyebrow">FIELD NOTES / 0{i+1}</p><h3>{b.title}</h3><p>{b.desc}</p><span className="article-link">Read article <Icon name="fa-solid fa-arrow-right"/></span></div>
 </Link></Reveal>)}</div>;
}
