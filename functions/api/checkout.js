// Starts a Stripe Checkout payment for one seat in one class.
// GET  /api/checkout            -> { enabled } so the site only shows "Pay online" once the Stripe key is set.
// POST /api/checkout {course, date} -> { url } of the Stripe payment page.
import { COURSES, courseFromText, getDates, json, stripe } from "../_lib/form.js";

export async function onRequestGet({ env }) {
  return json({ enabled: !!env.STRIPE_SECRET_KEY, prices: { ofa1: COURSES.ofa1.cents / 100, ofa2: COURSES.ofa2.cents / 100 } }, 200, { "cache-control": "public, max-age=60" });
}

export async function onRequestPost({ request, env }) {
  if (!env.STRIPE_SECRET_KEY) return json({ ok: false, error: "Online payment is not set up yet." }, 503);
  let input;
  try { input = await request.json(); } catch (e) { return json({ ok: false, error: "Bad request." }, 400); }
  const date = String(input.date || "").slice(0, 200);
  const course = String(input.course || "");
  if (!COURSES[course]) return json({ ok: false, error: "Please choose a course." }, 400);

  // The date must be one that is open in the registration form right now.
  let dates;
  try { dates = await getDates(); } catch (e) { return json({ ok: false, error: "Could not check class dates. Please call 604-825-8882." }, 502); }
  // Compare with spacing tidied, because browsers collapse repeated spaces in dropdown values.
  const norm = (v) => String(v).replace(/\s+/g, " ").trim();
  const match = dates.options.find((o) => norm(o) === norm(date));
  if (!match) return json({ ok: false, error: "That class date is no longer available. Please pick another date." }, 409);
  const fixed = courseFromText(match);
  if (fixed && fixed !== course) return json({ ok: false, error: "That date is for " + COURSES[fixed].short + ". Please pick the matching course." }, 409);

  const c = COURSES[course];
  const origin = new URL(request.url).origin;
  const desc = c.short + " - " + match;
  const params = {
    mode: "payment",
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "cad",
    "line_items[0][price_data][unit_amount]": String(c.cents),
    "line_items[0][price_data][product_data][name]": c.name,
    "line_items[0][price_data][product_data][description]": "Class date: " + match + ". 112-8232 120 St, Surrey, BC.",
    "metadata[course]": course,
    "metadata[class_date]": match,
    "payment_intent_data[description]": desc,
    "payment_intent_data[metadata][course]": course,
    "payment_intent_data[metadata][class_date]": match,
    "phone_number_collection[enabled]": "true",
    "custom_fields[0][key]": "student_name",
    "custom_fields[0][label][type]": "custom",
    "custom_fields[0][label][custom]": "Student full name (for the certificate)",
    "custom_fields[0][type]": "text",
    customer_creation: "always",
    success_url: origin + "/registered/?session_id={CHECKOUT_SESSION_ID}",
    cancel_url: origin + "/#dates",
  };
  try {
    const s = await stripe(env, "POST", "checkout/sessions", params);
    return json({ ok: true, url: s.url });
  } catch (e) {
    return json({ ok: false, error: "Payment could not start. Please try again or call 604-825-8882." }, 502);
  }
}
