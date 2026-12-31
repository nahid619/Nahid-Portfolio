// Is an SVG icon white, black or coloured? A white logo needs a dark tile behind it, a black one a white tile.

const NAMED = { white: 1, black: 0, currentcolor: 0 };

function brightness(colour) {
  const c = colour.toLowerCase();
  if (c in NAMED) return NAMED[c];
  let rgb = c.match(/^rgba?\(([^)]*)\)?/)?.[1].split(/[\s,/]+/).slice(0, 3).map(v => (v.endsWith("%") ? parseFloat(v) * 2.55 : parseFloat(v)));
  const hex = c.match(/^#([0-9a-f]{3,8})$/)?.[1];
  if (hex) rgb = (hex.length < 6 ? [...hex.slice(0, 3)].map(d => d + d) : hex.match(/../g).slice(0, 3)).map(d => parseInt(d, 16));
  return rgb?.length === 3 && rgb.every(Number.isFinite) ? (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255 : 0.5;
}

/** "light", "dark" or "colour" */
export function toneOf(svg) {
  if (/<image[\s>]/i.test(svg)) return "colour";
  const found = [...svg.matchAll(/(?:fill|stroke|stop-color)\s*[:=]\s*["']?\s*(rgba?\([^)]*\)|[^"';\s>}]+)/gi)].map(m => m[1]).filter(c => !/^(none|transparent|inherit|url\()/i.test(c));
  const all = (found.length ? found : ["black"]).map(brightness); // SVG draws black when nothing is said
  if (all.every(b => b > 0.8)) return "light";
  return all.every(b => b < 0.2) ? "dark" : "colour";
}

/** "" when it cannot be found out. A page never waits longer than 3 seconds for this and never fails because of it. */
export async function tone(address) {
  if (!/^https:\/\/res\.cloudinary\.com\/.+\.svg$/i.test(address)) return "";
  try {
    const answer = await fetch(address, { cache: "force-cache", signal: AbortSignal.timeout(3000) });
    return answer.ok ? toneOf(await answer.text()) : "";
  } catch {
    return "";
  }
}
