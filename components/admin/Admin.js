"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { signOut } from "next-auth/react";
import { api } from "./api";
import { PARTS } from "./config";
import Backup from "./Backup";
import Entries from "./Entries";
import Inbox from "./Inbox";
import Profile from "./Profile";
import { ThemeButton } from "@/components/site/Header";
import Icon from "@/components/site/Icons";

const ICONS = { inbox: "inbox", profile: "person", experiences: "work", projects: "grid", certifications: "medal", skills: "spark", qualifications: "school", "social-links": "link", backup: "box" };
const MENU = [["profile", "Profile and CV"], ...Object.entries(PARTS).map(([id, p]) => [id, p.title]), ["inbox", "Inbox"], ["backup", "Backup and trash"]];

export default function Admin({ look: first }) {
  const [at, setAt] = useState("profile");
  const [menu, setMenu] = useState(false);
  const [note, setNote] = useState(null);
  const [look, setLook] = useState(first);
  const [messages, setMessages] = useState(null);
  const dirty = useRef(false);
  const timer = useRef(0);
  const unread = messages?.filter(m => !m.read).length ?? 0;

  const onDirty = useCallback(on => { dirty.current = on; }, []);
  const say = useCallback((text, action = null, bad = false) => {
    clearTimeout(timer.current);
    setNote({ text, action, bad });
    timer.current = setTimeout(() => setNote(null), action || bad ? 9000 : 3500);
  }, []);
  const mail = useCallback(() => api("messages").then(setMessages).catch(() => setMessages(m => m ?? [])), []);

  useEffect(() => {
    const start = setTimeout(mail);
    const leave = event => { if (dirty.current) event.preventDefault(); }; // the browser asks before it closes the page
    window.addEventListener("beforeunload", leave);
    return () => { clearTimeout(start); window.removeEventListener("beforeunload", leave); };
  }, [mail]);

  function go(id) {
    setMenu(false);
    if (id === at) return;
    if (dirty.current && !window.confirm("Leave without saving? What you typed here is lost.")) return;
    dirty.current = false;
    setAt(id);
    window.scrollTo({ top: 0 });
    if (id === "inbox") mail();
  }

  const shared = { say, onDirty };
  return (
    <div className={`admin look-${look}`}>
      <header className="a-top">
        <button type="button" className="icon-btn" onClick={() => setMenu(m => !m)} aria-expanded={menu} aria-label="Menu"><Icon name={menu ? "close" : "menu"} size={20} /></button>
        <b>{MENU.find(([id]) => id === at)[1]}</b>
      </header>
      {menu && <button type="button" className="a-shade" onClick={() => setMenu(false)} aria-label="Close the menu" />}
      <aside aria-label="Side menu" className={menu ? "a-side open" : "a-side"}>
        <p className="a-brand"><b className="brand">Nahid<i aria-hidden="true" />Hasan</b><span>Admin</span></p>
        <nav className="a-nav" aria-label="Admin">
          {MENU.map(([id, title]) => (
            <button key={id} type="button" aria-current={at === id ? "page" : undefined} onClick={() => go(id)}>
              <Icon name={ICONS[id]} />{title}{id === "inbox" && unread > 0 && <i>{unread}</i>}
            </button>
          ))}
        </nav>
        <div className="a-foot">
          <a href="/" target="_blank" rel="noopener" className="btn btn-small">View site<Icon name="out" size={16} /></a>
          <ThemeButton />
          <button type="button" className="icon-btn" onClick={() => signOut({ callbackUrl: "/admin" })} aria-label="Log out" title="Log out"><Icon name="leave" /></button>
        </div>
      </aside>
      <main className="a-main">
        {at === "inbox" ? <Inbox messages={messages} reload={mail} say={say} /> : at === "profile" ? <Profile {...shared} onLook={setLook} /> : at === "backup" ? <Backup say={say} /> : <Entries key={at} name={at} part={PARTS[at]} {...shared} />}
      </main>
      <div className="a-toast" role="status">
        {note && <p className={note.bad ? "bad" : undefined}>{note.text}{note.action && <button type="button" onClick={async () => { const { run } = note.action; setNote(null); try { await run(); say("It is back."); } catch (error) { say(error.message, null, true); } }}>{note.action.text}</button>}</p>}
      </div>
    </div>
  );
}
