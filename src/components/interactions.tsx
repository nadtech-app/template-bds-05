"use client";
import { useEffect } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";

const lucideIcons: Record<string, string> = {
  "icon-angle-down": "chevron-down",
  "icon-angle-left": "chevron-left",
  "icon-angle-right": "chevron-right",
  "icon-angle-up": "chevron-up",
  "icon-envelop": "mail",
  "icon-facebook": "thumbs-up",
  "icon-linkedin": "briefcase-business",
  "icon-menu": "menu",
  "icon-search": "search",
  "icon-twitter": "bird",
  "icon-x": "x",
};

declare global {
  interface Window {
    lucide?: { createIcons: () => void };
  }
}

function renderIcons() {
  if (!window.lucide) return;

  document.querySelectorAll<HTMLElement>('i[class*="icon-"]').forEach((element) => {
    const legacyClass = [...element.classList].find((name) => name in lucideIcons);
    if (!legacyClass) return;
    element.classList.remove(legacyClass);
    element.classList.add("lucide-icon");
    element.dataset.lucide = lucideIcons[legacyClass];
  });

  const prependIcon = (element: HTMLElement, name: string) => {
    if (element.querySelector(":scope > .lucide-icon")) return;
    const icon = document.createElement("i");
    icon.className = "lucide-icon";
    icon.dataset.lucide = name;
    icon.setAttribute("aria-hidden", "true");
    element.prepend(icon);
  };

  document.querySelectorAll<HTMLElement>(".breadcrumbs a:first-of-type").forEach((element) => prependIcon(element, "house"));
  document.querySelectorAll<HTMLElement>("#post-list .post-item .post-meta, .single-post .single-post-date").forEach((element) => prependIcon(element, "clock"));

  window.lucide.createIcons();
}

// Replaces the bits of Flatsome's jQuery the clone needs: slider autoplay, mobile menu, sticky header.
export function Interactions() {
  const path = usePathname();
  useEffect(() => {
    renderIcons();

    const sliders = [...document.querySelectorAll<HTMLElement>(".slider")];
    let i = 0;
    const show = () =>
      sliders.forEach((s) => [...s.children].forEach((c, n) => ((c as HTMLElement).style.display = n === i % s.children.length ? "" : "none")));
    show();

    // header HTML is shared, so mark the current top-level nav item here
    document.querySelectorAll<HTMLAnchorElement>("#header a.nav-top-link").forEach((a) => {
      const href = a.getAttribute("href") ?? "";
      a.parentElement?.classList.toggle("active", href === "/" ? path === "/" : path.startsWith(href) || path.startsWith(href.replace("/chuyen-muc", "")));
    });
    const timer = setInterval(() => (i++, show()), 5000);

    const menu = document.getElementById("main-menu");
    const onClick = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('[data-open="#main-menu"]')) { e.preventDefault(); menu?.classList.toggle("is-open"); }
      else if (menu?.classList.contains("is-open") && !t.closest("#main-menu")) menu.classList.remove("is-open");
    };
    const header = document.getElementById("header");
    const onScroll = () => header?.classList.toggle("stuck", window.scrollY > 100);
    document.addEventListener("click", onClick);
    window.addEventListener("scroll", onScroll);
    return () => { clearInterval(timer); document.removeEventListener("click", onClick); window.removeEventListener("scroll", onScroll); };
  }, [path]);
  return <Script src="https://unpkg.com/lucide@1.77.0" strategy="afterInteractive" onReady={renderIcons} />;
}
