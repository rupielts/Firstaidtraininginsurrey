// Backup class dates: reads the OFA 1 and OFA 2 "Choose date" options from the public rupielts.com Book Now page.
// app.js asks for these only when the registration form has no upcoming dates.
const PAGE = "https://rupielts.com/book-now/";
const text = (s) => s.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#0?39;|&#8217;/g, "'").replace(/&#8211;|&ndash;/g, "-").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
export function readDates(html) {
  const byDate = new Map();
  const levels = [...html.matchAll(/value="(\d+)"[^>]*>\s*<span>\s*OFA\s*([12])\b/g)];
  for (const [, id, level] of levels) {
    const form = html.match(new RegExp(`<form[^>]*data-course="${id}"[\\s\\S]*?</form>`));
    const list = form && form[0].match(/<legend>\s*Choose date[\s\S]*?<\/fieldset>/i);
    if (!list) continue;
    for (const [label] of list[0].matchAll(/<label[\s\S]*?<\/label>/g)) {
      if (/<input[^>]*\sdisabled/.test(label)) continue;
      const date = text((label.match(/<b>([\s\S]*?)<\/b>/) || [])[1] || "");
      const note = text((label.match(/<small>([\s\S]*?)<\/small>/) || [])[1] || "");
      if (!date) continue;
      const key = date + "|" + note;
      if (!byDate.has(key)) byDate.set(key, { date, note, levels: new Set() });
      byDate.get(key).levels.add(level);
    }
  }
  return [...byDate.values()].map((d) => `${d.date} - ${[d.levels.size === 1 ? `OFA ${[...d.levels][0]} only` : "", d.note].filter(Boolean).join(". ")}`);
}
export async function onRequestGet() {
  const headers = { "content-type": "application/json;charset=utf-8", "cache-control": "public, max-age=60, s-maxage=300" };
  try {
    const r = await fetch(PAGE, { headers: { "accept-language": "en-CA,en;q=0.9" }, cf: { cacheTtl: 300, cacheEverything: true } });
    if (!r.ok) throw new Error("page returned " + r.status);
    const options = readDates(await r.text());
    if (!options.length) throw new Error("no dates found");
    return new Response(JSON.stringify({ ok: true, book: PAGE, options }), { headers });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false }), { headers: { ...headers, "cache-control": "public, max-age=30" } });
  }
}
