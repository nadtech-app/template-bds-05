"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Replaces the bits of Flatsome's jQuery the clone needs: slider autoplay, mobile menu, sticky header.
export function Interactions() {
  const path = usePathname();
  useEffect(() => {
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
  return null;
}
