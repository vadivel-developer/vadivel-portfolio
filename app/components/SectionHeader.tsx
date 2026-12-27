import {Reveal} from "./Motion";
export default function SectionHeader({eyebrow,title,desc,align="left"}:{eyebrow:string;title:string;desc:string;align?:"left"|"center"}){
 return <Reveal className={"section-heading "+(align==="center"?"text-center mx-auto":"")}>
 <p className="section-eyebrow"><span aria-hidden="true"/> {eyebrow}</p>
 <h2>{title}</h2>
 <p className="section-description">{desc}</p>
 </Reveal>;
}
