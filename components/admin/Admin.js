"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { signOut } from "next-auth/react";
import { api } from "./api";
import { PARTS } from "./config";
import Backup from "./Backup";
import Entries from "./Entries";
import Inbox from "./Inbox";
import Profile from "./Profile";
import Icon from "@/components/site/Icons";

const MENU = [["inbox", "Inbox"], ["profile", "Profile and CV"], ...Object.entries(PARTS).map(([id, p]) => [id, p.title]), ["backup", "Backup and trash"]];

export default function Admin() {
  const [at, setAt] = useState("profile");
  const [menu, setMenu] = useState(false);
  const [note, setNote] = useState(null);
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
    const first = setTimeout(mail);
    const leave = event => { if (dirty.current) event.preventDefault(); }; // the browser asks before it closes the page
    window.addEventListener("beforeunload", leave);
    return () => { clearTimeout(first); window.removeEventListener("beforeunload", leave); };
  }, [mail]);

  function go(id) {
    if (id === at) return setMenu(false);
    if (dirty.current && !window.confirm("Leave without saving? What you typed here is lost.")) return;
    dirty.current = false;
    setAt(id);
    setMenu(false);
    window.scrollTo({ top: 0 });
    if (id === "inbox") mail();
  }

  const shared = { say, onDirty };
  return (
    <div className="admin">
      <header className="a-top">
        <button type="button" className="icon-btn a-menu-btn" onClick={() => setMenu(m => !m)} aria-expanded={menu} aria-label="Menu"><Icon name={menu ? "close" : "menu"} size={20} /></button>
        <b className="brand">Admin</b>
        <a href="/" target="_blank" rel="noopener" className="btn btn-small">View site</a>
        <button type="button" className="btn btn-small" onClick={() => signOut({ callbackUrl: "/admin" })}>Log out</button>
      </header>
      {menu && <button type="button" className="a-shade" onClick={() => setMenu(false)} aria-label="Close the menu" />}
      <nav className={menu ? "a-nav open" : "a-nav"} aria-label="Admin">
        {MENU.map(([id, title]) => <button key={id} type="button" aria-current={at === id ? "page" : undefined} onClick={() => go(id)}>{title}{id === "inbox" && unread > 0 && <i>{unread}</i>}</button>)}
      </nav>
      <main className="a-main">
        {at === "inbox" ? <Inbox messages={messages} reload={mail} say={say} /> : at === "profile" ? <Profile {...shared} /> : at === "backup" ? <Backup say={say} /> : <Entries key={at} name={at} part={PARTS[at]} {...shared} />}
      </main>
      <div className="a-toast" role="status">
        {note && <p className={note.bad ? "bad" : undefined}>{note.text}{note.action && <button type="button" onClick={async () => { const { run } = note.action; setNote(null); try { await run(); say("It is back."); } catch (error) { say(error.message, null, true); } }}>{note.action.text}</button>}</p>}
      </div>
    </div>
  );
}
