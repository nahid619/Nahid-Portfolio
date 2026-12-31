const PATHS = {
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  moon: <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  down: <><path d="M12 4v11M7 11l5 5 5-5" /><path d="M5 20h14" /></>,
  out: <><path d="M9 7h8v8" /><path d="M17 7 7 17" /></>,
  copy: <><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15H4V5a1 1 0 0 1 1-1h10v1" /></>,
  inbox: <><path d="M4 13 6.5 5h11L20 13v6H4Z" /><path d="M4 13h5l1.5 2.5h3L15 13h5" /></>,
  person: <><circle cx="12" cy="8" r="3.6" /><path d="M5 20c.6-4 3.4-6 7-6s6.400 2 7 6" /></>,
  work: <><rect x="4" y="8" width="16" height="11" rx="2" /><path d="M9 8V5h6v3M4 13h16" /></>,
  grid: <><rect x="4" y="4" width="16" height="10" rx="2" /><path d="M4 18h7M14 18h6" /></>,
  medal: <><circle cx="12" cy="9" r="5" /><path d="m9 13.500-1.500 7L12 18l4.500 2.500-1.500-7" /></>,
  spark: <path d="M12 4v16M4 12h16M6.500 6.500l11 11M17.500 6.500l-11 11" />,
  school: <><path d="m3 9 9-4 9 4-9 4Z" /><path d="M7 11.500V16c3 2.500 7 2.500 10 0v-4.500" /></>,
  link: <><path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1" /><path d="M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1" /></>,
  box: <><path d="M4 8h16v11H4ZM3 4.500h18V8H3Z" /><path d="M10 12h4" /></>,
  up: <path d="M12 19V5M6 11l6-6 6 6" />,
  back: <path d="M19 12H5M11 6l-6 6 6 6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  leave: <><path d="M10 5H5v14h5" /><path d="M10 12h10M16 8l4 4-4 4" /></>,
  play: <path d="M8 5.5v13l11-6.5Z" />,
};

export default function Icon({ name, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}
