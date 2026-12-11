// Contact form handler. Static files are served by Cloudflare before this
// runs; only /api/* reaches the Worker (run_worker_first in wrangler.jsonc).
// Mail goes out through the send_email binding to Nick's verified Gmail.

const TO = "nick.bullard001@gmail.com";
const FROM = { email: "form@pindrops.ca", name: "Pin Drops website" };

const NEEDS = [
  "Google Business Profile",
  "New website",
  "Fix or rebuild my website",
  "Move off Wix, Squarespace or GoDaddy",
  "Social media",
  "AI assistant or automation",
  "Not sure yet",
];

const HEARD = [
  "Google search",
  "Google Maps",
  "Facebook or Instagram ad",
  "Facebook post",
  "Referral from a friend or past customer",
  "Community event (parade, fundraiser)",
  "Directory (HomeStars, Houzz, Yelp)",
  "Webinar",
  "Other",
];

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

// One line, no control characters, capped length. Used for anything that
// could reach an email header.
function line(v, max = 200) {
  return String(v ?? "").replace(/[\r\n\t\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max);
}

function block(v, max = 4000) {
  return String(v ?? "").replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").trim().slice(0, max);
}

async function handleContact(request, env) {
  let data;
  try {
    data = await request.json();
  } catch {
    return json({ ok: false, error: "That didn't come through. Please try again." }, 400);
  }

  // Honeypot: real visitors never see this field.
  if (line(data.fax)) return json({ ok: true });

  const name = line(data.name, 100);
  const phone = line(data.phone, 40);
  const email = line(data.email, 200);
  const business = line(data.business, 150);
  const town = line(data.town, 100);
  const website = line(data.website, 200);
  const message = block(data.message);
  const heard = HEARD.includes(data.heard) ? data.heard : "";
  const needs = Array.isArray(data.needs) ? data.needs.filter((n) => NEEDS.includes(n)) : [];
  const utmSource = line(data.utm_source, 100);
  const utmCampaign = line(data.utm_campaign, 100);

  if (!name) return json({ ok: false, error: "Please add your name." }, 422);
  if (!phone && !email) return json({ ok: false, error: "Please add a phone number or an email so I can reply." }, 422);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ ok: false, error: "That email address doesn't look right." }, 422);
  }

  const rows = [
    `Phone: ${phone || "not given"}`,
    `Email: ${email || "not given"}`,
    "",
    `Name: ${name}`,
    `Business: ${business || "not given"}`,
    `Town: ${town || "not given"}`,
    `Current website: ${website || "none given"}`,
    `Heard about Pin Drops: ${heard || "not given"}`,
    `Interested in: ${needs.length ? needs.join(", ") : "not given"}`,
  ];
  if (utmSource || utmCampaign) rows.push(`Ad tracking: ${utmSource || "-"} / ${utmCampaign || "-"}`);
  rows.push("", "Message:", message || "(no message)");

  const subject = line(`Website enquiry: ${name}${business ? `, ${business}` : ""}`, 150);

  const mail = { to: TO, from: FROM, subject, text: rows.join("\n") };
  if (email) mail.replyTo = email;

  try {
    await env.EMAIL.send(mail);
  } catch (e) {
    console.error("send failed", e && e.code, e && e.message);
    return json({ ok: false, error: "send_failed" }, 502);
  }
  return json({ ok: true });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/contact") {
      if (request.method !== "POST") return json({ ok: false, error: "Method not allowed" }, 405);
      return handleContact(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
