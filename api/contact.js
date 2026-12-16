// WESTHAVEN RIDGE LLC — project inquiry endpoint (Vercel Serverless Function, Node.js).
// Validates on the server, filters spam, and delivers the inquiry by email through Resend.
// Required environment variables (Vercel → Settings → Environment Variables):
//   RESEND_API_KEY  API key from resend.com
//   CONTACT_TO      inbox that receives inquiries (default: supportwhrllc@gmail.com)
//   CONTACT_FROM    verified sender, e.g. "Westhaven Ridge Website <inquiries@westhavenridge.com>"
//   ALLOWED_ORIGINS optional, comma-separated (default: https://www.westhavenridge.com,https://westhavenridge.com)

"use strict";

const SERVICES = [
  "Custom Website Development", "E-Commerce Solutions", "Web Application Development",
  "Website Maintenance & Support", "User Interface & Experience Design", "Digital Platform Integration", "Not sure yet",
];
const BUDGETS = ["", "Under US$1,000", "US$1,000 – US$5,000", "US$5,000 – US$15,000", "Over US$15,000", "Not defined yet"];
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map(); // best-effort, per function instance

const clean = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max);
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") { try { return JSON.parse(req.body); } catch { return null; } }
  const chunks = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > 32 * 1024) return null; chunks.push(c); }
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"); } catch { return null; }
}

function limited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now); hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

function validate(b) {
  const d = {
    name: clean(b.name, 100), company: clean(b.company, 120), email: clean(b.email, 160).toLowerCase(),
    phone: clean(b.phone, 30), country: clean(b.country, 60), service: clean(b.service, 80),
    budget: clean(b.budget, 40), description: clean(b.description, 4000), consent: b.consent === true || b.consent === "on",
  };
  const e = {};
  if (d.name.length < 2) e.name = "Please enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) e.email = "Please enter a valid email address.";
  if (d.phone && !/^[0-9+()\-.\s]{6,30}$/.test(d.phone)) e.phone = "Please use digits, spaces and + ( ) - only.";
  if (!d.country) e.country = "Please select your country.";
  if (!SERVICES.includes(d.service)) e.service = "Please select a service.";
  if (!BUDGETS.includes(d.budget)) e.budget = "Please select a budget option.";
  if (d.description.length < 20) e.description = "Please describe your project (at least 20 characters).";
  if (!d.consent) e.consent = "Please accept the Privacy Policy to send your inquiry.";
  return { d, e };
}

module.exports = async function handler(req, res) {
  if (req.method === "OPTIONS") { res.statusCode = 204; return res.end(); }
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return json(res, 405, { ok: false, error: "method_not_allowed" }); }

  const allowed = (process.env.ALLOWED_ORIGINS || "https://www.westhavenridge.com,https://westhavenridge.com").split(",").map((s) => s.trim());
  const origin = req.headers.origin;
  const host = req.headers.host;
  if (origin && !allowed.includes(origin) && !(host && origin.endsWith("//" + host))) return json(res, 403, { ok: false, error: "forbidden_origin" });

  const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown").split(",")[0].trim();
  if (limited(ip)) return json(res, 429, { ok: false, error: "rate_limited" });

  const body = await readBody(req);
  if (!body) return json(res, 400, { ok: false, error: "bad_request" });

  // Spam protection: hidden honeypot field and minimum time on page. Bots receive a neutral success.
  const started = Number(body.started || 0);
  if (clean(body.website, 200) || (started && Date.now() - started < 3000)) return json(res, 200, { ok: true });

  const { d, e } = validate(body);
  if (Object.keys(e).length) return json(res, 422, { ok: false, errors: e });
  if (/(https?:\/\/[^\s]+[\s\S]*){6,}/i.test(d.description)) return json(res, 422, { ok: false, errors: { description: "Please reduce the number of links in your message." } });

  const key = process.env.RESEND_API_KEY;
  if (!key) return json(res, 503, { ok: false, error: "not_configured" });
  const to = (process.env.CONTACT_TO || "supportwhrllc@gmail.com").split(",").map((s) => s.trim()).filter(Boolean);
  const from = process.env.CONTACT_FROM || "Westhaven Ridge Website <onboarding@resend.dev>";

  const rows = [["Full name", d.name], ["Company", d.company || "-"], ["Business email", d.email], ["Phone", d.phone || "-"], ["Country", d.country], ["Service required", d.service], ["Estimated budget", d.budget || "-"], ["Privacy consent", "Yes"]];
  const html = `<h2 style="font-family:Arial,sans-serif">New project inquiry — westhavenridge.com</h2>
<table style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">${rows.map(([k, v]) => `<tr><td style="padding:6px 16px 6px 0;color:#475467">${k}</td><td style="padding:6px 0"><strong>${esc(v)}</strong></td></tr>`).join("")}</table>
<h3 style="font-family:Arial,sans-serif">Project description</h3><p style="font-family:Arial,sans-serif;font-size:14px;white-space:pre-wrap">${esc(d.description)}</p>`;
  const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n") + `\n\nProject description:\n${d.description}`;

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, reply_to: d.email, subject: `Project inquiry: ${d.service} — ${d.name}`.slice(0, 150), html, text }),
    });
    if (!r.ok) return json(res, 502, { ok: false, error: "delivery_failed" });
    return json(res, 200, { ok: true });
  } catch {
    return json(res, 502, { ok: false, error: "delivery_failed" });
  }
};
