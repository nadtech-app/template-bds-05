import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import site from "@/data/site.json";

function Links({ mobile = false }: { mobile?: boolean }) {
  return <nav className={mobile ? "grid gap-2" : "hidden items-center gap-6 lg:flex"} aria-label="Điều hướng chính">
    {site.menu.map((item) => <div key={item.href} className="group relative">
      <Link className="block py-3 text-sm font-semibold uppercase tracking-wide text-white hover:text-amber-300" href={item.href}>{item.label}</Link>
      {item.children && <div className={mobile ? "ml-4 grid" : "invisible absolute left-0 top-full z-20 min-w-56 rounded bg-white p-2 opacity-0 shadow-xl group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100"}>
        {item.children.map((child) => <Link key={child.href} className="block rounded px-3 py-2 text-sm text-neutral-800 hover:bg-neutral-100" href={child.href}>{child.label}</Link>)}
      </div>}
    </div>)}
  </nav>;
}

export function Header() {
  return <header className="bg-[#171717] text-white"><div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 lg:px-8">
    <Link href="/" aria-label={site.name}><img className="h-12 w-auto object-contain" src={site.logo} alt={site.name} /></Link>
    <Links />
    <details className="relative lg:hidden"><summary className="cursor-pointer list-none rounded border border-white/30 px-3 py-2" aria-label="Mở menu">☰</summary><div className="absolute right-0 top-12 z-30 w-72 rounded bg-neutral-900 p-4 shadow-xl"><Links mobile /></div></details>
  </div></header>;
}

export function Footer() {
  const c=site.contact;
  return <footer className="bg-[#171717] text-white"><div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-3 lg:px-8">
    <div><h2 className="mb-3 text-xl font-semibold">{site.name}</h2><p className="text-sm leading-7 text-white/70">{site.footerDescription}</p><a className="mt-4 inline-flex gap-2 text-white/80" href={c.facebook} aria-label="Facebook">Facebook</a></div>
    <div><h2 className="mb-3 text-lg font-semibold">Liên hệ</h2><p className="mb-2 flex gap-2 text-sm"><MapPin size={17}/>{c.address}</p><a className="mb-2 flex gap-2 text-sm" href={`tel:${c.phone}`}><Phone size={17}/>{c.phoneDisplay}</a><a className="flex gap-2 text-sm" href={`mailto:${c.email}`}><Mail size={17}/>{c.email}</a></div>
    <div><h2 className="mb-3 text-lg font-semibold">Khám phá</h2><div className="grid gap-2 text-sm">{site.menu.map(x=><Link key={x.href} href={x.href} className="text-white/75 hover:text-white">{x.label}</Link>)}</div></div>
  </div><div className="border-t border-white/15 px-4 py-4 text-center text-xs text-white/60">© {new Date().getFullYear()} {site.name}. <a className="nad-credit" href="https://nadtech.app/">Design &amp; development by NAD</a></div></footer>;
}
