import type { Metadata } from "next";
import pages from "@/data/pages.json";
import SitePage, { generateSiteParams } from "@/components/sites/bdscorp/SitePage";

export const dynamicParams = false;
export function generateStaticParams() { return generateSiteParams(); }
type Props = { params: Promise<{path:string[]}> };
export async function generateMetadata({params}:Props):Promise<Metadata> {
 const {path}=await params; const page=pages['/'+path.join('/') as keyof typeof pages];
 return {title:page?.title ?? 'Nội thất Corp',description:page?.description};
}
export default async function Page({params}:Props) { const {path}=await params; return <SitePage route={'/'+path.join('/')}/>; }
