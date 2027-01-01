import { unmark } from "@/lib/points";

export default function School({ entry: q }) {
  return (
    <>
      <h3>{q.title}</h3>
      {q.subtitle && <p>{q.subtitle}</p>}
      <p>{q.institution}</p>
      <p className="faint">{[q.period, q.detail].filter(Boolean).join(", ")}</p>
      {q.highlights.length > 0 && <ul>{q.highlights.map(h => <li key={h}>{unmark(h)}</li>)}</ul>}
    </>
  );
}
