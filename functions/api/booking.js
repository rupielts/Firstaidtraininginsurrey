// GET /api/booking?session_id=cs_... -> the paid course and date, for the thank-you page.
import { COURSES, json, stripe } from "../_lib/form.js";

export async function onRequestGet({ request, env }) {
  const id = new URL(request.url).searchParams.get("session_id") || "";
  if (!env.STRIPE_SECRET_KEY || !/^cs_[A-Za-z0-9_]+$/.test(id)) return json({ ok: false }, 400);
  try {
    const s = await stripe(env, "GET", "checkout/sessions/" + id);
    const c = COURSES[s.metadata && s.metadata.course];
    const name = (s.custom_fields || []).find((f) => f.key === "student_name");
    return json({
      ok: true,
      paid: s.payment_status === "paid",
      course: c ? c.short : "",
      date: (s.metadata && s.metadata.class_date) || "",
      amount: (s.amount_total || 0) / 100,
      email: (s.customer_details && s.customer_details.email) || "",
      name: (name && name.text && name.text.value) || "",
    });
  } catch (e) {
    return json({ ok: false }, 502);
  }
}
