export default function Tags({ items = [], most = 99 }) {
  if (!items.length) return null;
  return (
    <ul className="tags">
      {items.slice(0, most).map(t => <li key={t}>{t}</li>)}
      {items.length > most && <li className="more">+{items.length - most}</li>}
    </ul>
  );
}
