import type { Metadata } from "next";
import { notFound } from "next/navigation";
import pages from "@/data/pages.json";
import site from "@/data/site.json";
import { Interactions } from "@/components/interactions";

type Page = { title: string; description: string; bodyClass: string; html: string };
const all = pages as Record<string, Page>;
const route = (slug?: string[]) => "/" + (slug ?? []).join("/");

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(all).map((r) => ({ slug: r === "/" ? [] : r.slice(1).split("/") }));
}

type Props = { params: Promise<{ slug?: string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = all[route((await params).slug)];
  return p ? { title: p.title, description: p.description } : {};
}

export default async function SitePage({ params }: Props) {
  const p = all[route((await params).slug)];
  if (!p) notFound();
  return (
    <div className={p.bodyClass}>
      <div id="wrapper">
        <header id="header" className="header has-sticky sticky-jump" dangerouslySetInnerHTML={{ __html: site.header }} />
        <main id="main" dangerouslySetInnerHTML={{ __html: p.html }} />
        <footer id="footer" className="footer-wrapper" dangerouslySetInnerHTML={{ __html: site.footer }} />
      </div>
      <div dangerouslySetInnerHTML={{ __html: site.mobileMenu }} />
      <Interactions />
    </div>
  );
}
