import Link from "next/link";
import { notFound } from "next/navigation";
import pages from "@/data/pages.json";
import site from "@/data/site.json";
import ContactForm from "@/components/sites/bdscorp/ContactForm";

type Card = {title:string;href:string;image:string|null;excerpt:string};
type Section = {title:string;paragraphs:string[];images:string[]};
type Route = {title:string;description:string;kind:string;heading?:string;cards?:Card[];body?:string;image?:string|null;sections?:Section[]};
const all = pages as unknown as Record<string, Route>;
const href = (url:string) => url.endsWith('.html') ? url : `${url}.html`;

export function generateSiteParams() { return Object.keys(all).filter(x=>x!=='/').map(path=>({path:path.slice(1).split('/')})); }

function Hero({title,image}:{title:string;image?:string|null}) {
 return <div className="relative grid min-h-64 place-items-center bg-neutral-800 bg-cover bg-center px-4 py-16 text-center text-white" style={image?{backgroundImage:`linear-gradient(#0008,#0008),url("${image}")`}:undefined}><h1 className="relative text-3xl font-semibold md:text-5xl">{title}</h1></div>
}

function Cards({items}:{items:Card[]}) {
 return <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">{items.map((card,i)=><article key={`${card.href}-${i}`} className="overflow-hidden rounded bg-white shadow-sm ring-1 ring-black/5"><Link href={href(card.href)}>{card.image&&<img src={card.image} alt={card.title} className="aspect-[16/10] w-full object-cover"/>}<div className="p-5"><h2 className="text-lg font-semibold leading-snug text-neutral-900">{card.title}</h2>{card.excerpt&&<p className="mt-3 line-clamp-3 text-sm leading-6 text-neutral-600">{card.excerpt}</p>}</div></Link></article>)}</div>
}

function PageContent({page}:{page:Route}) {
 if(page.kind==='archive') return <><Hero title={page.heading||page.title} image="/images/banner-02.webp"/><section className="mx-auto max-w-7xl px-4 py-12 lg:px-8">{page.cards?.length?<Cards items={page.cards}/>:<p>Chưa có nội dung trong danh mục này.</p>}</section></>;
 if(page.kind==='article') return <><Hero title={page.title} image={page.image}/><article className="detail-content mx-auto max-w-4xl px-4 py-12" dangerouslySetInnerHTML={{__html:page.body||''}}/></>;
 const contact=page.title.toLowerCase().includes('liên hệ');
 const sections=page.sections||[];
 return <><Hero title={page.title} image={sections.find(s=>s.images.length)?.images[0]}/><main className="mx-auto max-w-6xl space-y-12 px-4 py-12">{sections.map((s,i)=><section key={i} className="grid items-center gap-8 md:grid-cols-2">{s.images[0]&&<img src={s.images[0]} alt={s.title} className="max-h-[420px] w-full rounded object-cover"/>}<div>{s.title&&<h2 className="mb-4 text-2xl font-semibold text-neutral-900">{s.title}</h2>}{s.paragraphs.map((p,j)=><p key={j} className="mb-4 leading-7 text-neutral-700">{p}</p>)}{contact&&<div className="mt-4 grid gap-3"><a href={`tel:${site.contact.phone}`}>{site.contact.phoneDisplay}</a><a href={`mailto:${site.contact.email}`}>{site.contact.email}</a><span>{site.contact.address}</span></div>}</div>{s.images.slice(1).map(src=><img key={src} src={src} alt={s.title} className="w-full rounded object-cover"/> )}</section>)}{contact&&<ContactForm/>}</main></>;
}

export default function SitePage({route}:{route:string}) { const page=all[route]; if(!page) notFound(); return <PageContent page={page}/>; }
