"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV, OLD_ANCHORS } from "@/lib/site";
import Icon from "./Icons";
import Social from "./Social";

const cleanAddress = () => window.history.replaceState(window.history.state, "", window.location.pathname);

function scrollToPart(id) {
  const target = id === "top" ? document.body : document.getElementById(id);
  target?.scrollIntoView({ behavior: "auto", block: "start" });
  return !!target;
}

export function ThemeButton() {
  function change() {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {} // private windows can forbid this; then the choice lasts until the page closes
  }
  return (
    <button type="button" className="icon-btn theme-btn" onClick={change} aria-label="Change between dark and light">
      <span className="when-dark"><Icon name="sun" /></span>
      <span className="when-light"><Icon name="moon" /></span>
    </button>
  );
}

export default function Header({ links = [], name }) {
  const path = usePathname();
  const home = path === "/";
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState("");
  const active = home ? seen : NAV.find(n => n.page === path)?.id;

  // Which section is on the screen?
  useEffect(() => {
    if (!home) return;
    const watch = new IntersectionObserver(entries => entries.forEach(e => e.isIntersecting && setSeen(e.target.id)), { rootMargin: "-20% 0px -75% 0px" });
    document.querySelectorAll("main > [id]").forEach(part => watch.observe(part));
    return () => watch.disconnect();
  }, [home]);

  // "/#projects" scrolls there, and then the address is just "/" again. This also covers links from before.
  useEffect(() => {
    if (!home) return;
    function follow() {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (id && scrollToPart(OLD_ANCHORS[id] ?? id)) cleanAddress();
    }
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, [home]);

  useEffect(() => {
    if (!open) return;
    const key = e => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);

  function go(event, id) {
    setOpen(false);
    if (!home || event.ctrlKey || event.metaKey || event.shiftKey || event.button) return; // a new tab gets the real address
    event.preventDefault();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (window.glide) window.glide(id === "top" ? 0 : window.scrollY + document.getElementById(id).getBoundingClientRect().top - document.querySelector(".header").offsetHeight - 16, { duration: 1.1 });
    else if (id === "top") window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
    else document.getElementById(id)?.scrollIntoView({ behavior: still ? "auto" : "smooth" });
  }

  const [first, ...rest] = name.split(" ");
  return (
    <header className="header">
      <i className="read" aria-hidden="true" />
      <div className="wrap header-in">
        <Link href="/" className="brand" aria-label={`${name}, home`} onClick={e => go(e, "top")}>{first}<i aria-hidden="true" /><span className="gap"> </span>{rest.join(" ")}</Link>
        <nav id="menu" className={open ? "nav open" : "nav"} aria-label="Main">
          {NAV.map(n => (
            <Link key={n.id} href={`/#${n.id}`} onClick={e => go(e, n.id)} aria-current={active === n.id ? "true" : undefined}>{n.label}</Link>
          ))}
        </nav>
        <div className="header-end">
          {links.map(l => <Social key={l.id} link={l} />)}
          <ThemeButton />
          <button type="button" className="icon-btn menu-btn" onClick={() => setOpen(o => !o)} aria-expanded={open} aria-controls="menu" aria-label="Menu">
            <Icon name={open ? "close" : "menu"} size={20} />
          </button>
        </div>
      </div>
    </header>
  );
}
