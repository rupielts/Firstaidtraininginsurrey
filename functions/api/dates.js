// Lists the class dates from the registration form's "Choose date" question.
import { getDates } from "../_lib/form.js";

export async function onRequestGet() {
  const headers = { "content-type": "application/json;charset=utf-8", "cache-control": "public, max-age=60, s-maxage=300" };
  try {
    const { entry, options } = await getDates();
    return new Response(JSON.stringify({ ok: true, entry, options }), { headers });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false }), { headers: { ...headers, "cache-control": "public, max-age=30" } });
  }
}
