// Shared helpers for the Pages functions. Not a route (it exports no onRequest handler).

// The public registration form. Its "Choose date" list is the one source of class dates.
export const FORM = "https://docs.google.com/forms/d/e/1FAIpQLSd6vaZjImw5oUv58NsYlstE_fEaAbzJ8Xz3VQoItz8GDVg2LA/viewform";

// Prices in cents (CAD). Change them here; the browser never decides the price.
export const COURSES = {
  ofa1: { name: "OFA 1 / Basic First Aid (Red Cross Emergency First Aid with CPR/AED)", short: "OFA 1 (Basic)", cents: 7500 },
  ofa2: { name: "OFA 2 / Intermediate First Aid (Red Cross Standard First Aid with CPR/AED)", short: "OFA 2 (Intermediate)", cents: 13000 },
};

// Works out the course from a date label such as "Sat Dec 20 - OFA 1". Returns null when the label does not say.
export function courseFromText(s) {
  s = String(s || "");
  const one = /\b(ofa|level)\s*-?\s*(1|i|one)\b|\bbasic\b|\bemergency\b/i.test(s);
  const two = /\b(ofa|level)\s*-?\s*(2|ii|two)\b|\bintermediate\b|\bstandard\b/i.test(s);
  if (one && !two) return "ofa1";
  if (two && !one) return "ofa2";
  return null;
}

function walk(n, out) {
  if (!Array.isArray(n)) return;
  if (typeof n[1] === "string" && /choose\s*date/i.test(n[1]) && Array.isArray(n[4])) out.push(n);
  for (const c of n) walk(c, out);
}
function options(root) {
  const queue = [root];
  while (queue.length) {
    const a = queue.shift();
    if (!Array.isArray(a)) continue;
    if (a.length && a.every((o) => Array.isArray(o) && typeof o[0] === "string")) return a.map((o) => o[0]);
    for (const c of a) queue.push(c);
  }
  return [];
}

// Reads the "Choose date" options from the form. It never reads anyone's answers.
export async function getDates() {
  const r = await fetch(FORM, { headers: { "accept-language": "en-CA,en;q=0.9" }, cf: { cacheTtl: 300, cacheEverything: true } });
  const html = await r.text();
  const m = html.match(/FB_PUBLIC_LOAD_DATA_\s*=\s*(\[[\s\S]*?\]);\s*<\/script>/);
  if (!m) throw new Error("form data not found");
  const found = [];
  walk(JSON.parse(m[1]), found);
  const q = found[0];
  if (!q) throw new Error("question not found");
  const opts = options(q[4]);
  if (!opts.length) throw new Error("no options");
  const first = q[4][0];
  const entry = first && typeof first[0] === "number" ? first[0] : null;
  return { entry, options: opts };
}

export function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json;charset=utf-8", "cache-control": "no-store", ...extra } });
}

// Calls the Stripe API with a form-encoded body. The secret key comes from the STRIPE_SECRET_KEY Cloudflare secret.
export async function stripe(env, method, path, params) {
  const body = params ? new URLSearchParams(params).toString() : undefined;
  const r = await fetch("https://api.stripe.com/v1/" + path, {
    method,
    headers: { authorization: "Bearer " + env.STRIPE_SECRET_KEY, "content-type": "application/x-www-form-urlencoded" },
    body,
  });
  const data = await r.json();
  if (!r.ok) throw new Error((data && data.error && data.error.message) || "Stripe error " + r.status);
  return data;
}
