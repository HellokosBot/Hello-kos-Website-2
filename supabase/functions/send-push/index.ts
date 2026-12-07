// Hello Kos — send a pushbericht as a OneSignal web push (WB-61 step 3).
//
// Called from Beheer with supabase.functions.invoke("send-push", { body: { offer_id, site_url } }).
// Keep "Verify JWT" ON for this function (the default): only signed-in users reach this code,
// and below we also check that the caller is the owner (same public.is_owner() check Beheer uses).
//
// Secret needed (Supabase > Edge Functions > Secrets): ONESIGNAL_REST_API_KEY
// The key is only read from the environment and is never logged or returned.

import { createClient } from "npm:@supabase/supabase-js@2";

const ONESIGNAL_APP_ID = "a3c979ff-ed99-493a-8e39-e8ae1de79fc9";
// Fallback only: Beheer sends site_url from hk-push.js (the one place where the site address is set).
const DEFAULT_SITE_URL = "https://hellokosbot.github.io/Hello-kos-Website-2/";
const LANGS = ["nl", "de", "en", "it", "tr", "es"] as const;
const BATCH = 20000; // OneSignal: up to 20,000 subscription ids per call
const PAGE = 1000; // Supabase returns at most 1000 rows per request by default
const MAX_AHEAD_MS = 30 * 24 * 3600 * 1000; // OneSignal send_after: max 30 days ahead
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function reply(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });
}

// New-style keys (SUPABASE_PUBLISHABLE_KEYS / SUPABASE_SECRET_KEYS) with the legacy names as fallback.
function projectKey(kind: "publishable" | "secret"): string {
  const jsonName = kind === "publishable" ? "SUPABASE_PUBLISHABLE_KEYS" : "SUPABASE_SECRET_KEYS";
  const legacy = kind === "publishable" ? "SUPABASE_ANON_KEY" : "SUPABASE_SERVICE_ROLE_KEY";
  try {
    const raw = Deno.env.get(jsonName);
    if (raw) {
      const map = JSON.parse(raw);
      if (map && typeof map.default === "string" && map.default) return map.default;
    }
  } catch (_e) { /* fall back */ }
  return Deno.env.get(legacy) || "";
}

function str(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

function cleanSiteUrl(raw: unknown): string {
  const text = str(raw);
  if (!text) return Deno.env.get("HK_SITE_URL") || DEFAULT_SITE_URL;
  try {
    const u = new URL(text);
    if (u.protocol !== "https:") return DEFAULT_SITE_URL;
    let href = u.origin + u.pathname;
    if (!href.endsWith("/")) href += "/";
    return href;
  } catch (_e) {
    return DEFAULT_SITE_URL;
  }
}

type Offer = {
  id: string; status: string; title: string | null; message: string | null;
  i18n: Record<string, unknown> | null; send_at: string | null; visible_until: string | null;
};

// Title and message per language: the language itself, then English, then Dutch.
function texts(offer: Offer) {
  const map = (offer.i18n || {}) as Record<string, unknown>;
  const msgMap = (map.message || {}) as Record<string, unknown>;
  const nlTitle = str(offer.title);
  const nlMsg = str(offer.message);
  const headings: Record<string, string> = {};
  const contents: Record<string, string> = {};
  for (const code of LANGS) {
    if (code === "nl") { headings.nl = nlTitle; contents.nl = nlMsg; continue; }
    headings[code] = str(map[code]) || str(map.en) || nlTitle;
    contents[code] = str(msgMap[code]) || str(msgMap.en) || nlMsg;
  }
  return { headings, contents };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return reply(405, { ok: false, error: "method" });

  const auth = req.headers.get("Authorization") || "";
  if (!/^Bearer\s+\S+\.\S+\.\S+$/.test(auth)) return reply(401, { ok: false, error: "not_owner" });

  const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
  const publishable = projectKey("publishable");
  const secret = projectKey("secret");
  if (!supabaseUrl || !publishable || !secret) return reply(500, { ok: false, error: "server_config" });

  // 1. Is the caller the owner? Uses the caller's own session, so auth.uid() is theirs.
  const asCaller = createClient(supabaseUrl, publishable, {
    global: { headers: { Authorization: auth } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const owner = await asCaller.rpc("is_owner");
  if (owner.error || owner.data !== true) return reply(403, { ok: false, error: "not_owner" });

  const apiKey = Deno.env.get("ONESIGNAL_REST_API_KEY") || "";
  if (!apiKey) return reply(500, { ok: false, error: "no_key" });

  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch (_e) { body = {}; }
  const offerId = str(body.offer_id);
  if (!UUID.test(offerId)) return reply(400, { ok: false, error: "bad_offer" });
  const siteUrl = cleanSiteUrl(body.site_url);

  const admin = createClient(supabaseUrl, secret, { auth: { persistSession: false, autoRefreshToken: false } });

  // 2. The pushbericht.
  const got = await admin.from("offers")
    .select("id,status,title,message,i18n,send_at,visible_until")
    .eq("id", offerId).maybeSingle();
  if (got.error) return reply(500, { ok: false, error: "db", detail: got.error.message });
  const offer = got.data as Offer | null;
  if (!offer) return reply(404, { ok: false, error: "no_offer" });
  if (offer.status !== "active") return reply(409, { ok: false, error: "not_active" });
  if (!str(offer.title) || !str(offer.message)) return reply(409, { ok: false, error: "no_text" });
  const now = Date.now();
  if (offer.visible_until && Date.parse(offer.visible_until) <= now) return reply(409, { ok: false, error: "expired" });

  let sendAfter: string | null = null;
  if (offer.send_at) {
    const at = Date.parse(offer.send_at);
    if (at > now + 60 * 1000) {
      if (at > now + MAX_AHEAD_MS) return reply(409, { ok: false, error: "too_far" });
      sendAfter = new Date(at).toISOString();
    }
  }

  // 3. Who gets it: everyone who chose "Alles", plus everyone who chose one of its categories.
  const links = await admin.from("offer_categories").select("category_id").eq("offer_id", offerId);
  if (links.error) return reply(500, { ok: false, error: "db", detail: links.error.message });
  const catIds = (links.data || []).map((r: { category_id: string }) => r.category_id).filter((id) => UUID.test(id));

  const ids: string[] = [];
  for (let from = 0; ; from += PAGE) {
    let q = admin.from("push_subscribers").select("subscription_id").eq("active", true);
    q = catIds.length ? q.or(`all_categories.eq.true,category_ids.ov.{${catIds.join(",")}}`) : q.eq("all_categories", true);
    const page = await q.order("id").range(from, from + PAGE - 1);
    if (page.error) {
      const missing = /push_subscribers|schema cache|does not exist/i.test(page.error.message || "");
      return reply(500, { ok: false, error: missing ? "no_table" : "db", detail: page.error.message });
    }
    const rows = page.data || [];
    for (const r of rows) if (r.subscription_id) ids.push(String(r.subscription_id));
    if (rows.length < PAGE) break;
  }
  if (!ids.length) return reply(200, { ok: false, error: "no_recipients", recipients: 0 });

  // 4. Send in batches of 20,000.
  const { headings, contents } = texts(offer);
  const icon = siteUrl + "img/hk/push-icon-192.png";
  const pageUrl = siteUrl + "pushbericht.html?id=" + encodeURIComponent(offerId);
  const notificationIds: string[] = [];
  const invalid: string[] = [];
  const problems: string[] = [];
  for (let i = 0; i < ids.length; i += BATCH) {
    const chunk = ids.slice(i, i + BATCH);
    const payload: Record<string, unknown> = {
      app_id: ONESIGNAL_APP_ID,
      target_channel: "push",
      include_subscription_ids: chunk,
      headings,
      contents,
      web_url: pageUrl,
      chrome_web_icon: icon,
      firefox_icon: icon,
      name: ("Pushbericht: " + str(offer.title)).slice(0, 128),
      idempotency_key: crypto.randomUUID(),
    };
    if (sendAfter) payload.send_after = sendAfter;
    let res: Response;
    try {
      res = await fetch("https://api.onesignal.com/notifications?c=push", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Key ${apiKey}` },
        body: JSON.stringify(payload),
      });
    } catch (_e) {
      problems.push("network");
      continue;
    }
    let data: Record<string, unknown> = {};
    try { data = await res.json(); } catch (_e) { data = {}; }
    if (!res.ok) {
      problems.push(`onesignal_${res.status}` + (data.errors ? ": " + JSON.stringify(data.errors).slice(0, 300) : ""));
      continue;
    }
    const errs = data.errors as unknown;
    if (errs && typeof errs === "object" && !Array.isArray(errs)) {
      const bad = (errs as Record<string, unknown>).invalid_player_ids;
      if (Array.isArray(bad)) for (const b of bad) invalid.push(String(b));
    }
    if (typeof data.id === "string" && data.id) notificationIds.push(data.id);
    else problems.push("not_sent" + (errs ? ": " + JSON.stringify(errs).slice(0, 300) : ""));
  }

  // Subscriptions OneSignal reports as unsubscribed are switched off here, so the count stays honest.
  if (invalid.length) {
    for (let i = 0; i < invalid.length; i += 500) {
      await admin.from("push_subscribers")
        .update({ active: false, updated_at: new Date().toISOString() })
        .in("subscription_id", invalid.slice(i, i + 500));
    }
  }

  if (!notificationIds.length) {
    return reply(502, { ok: false, error: "send_failed", detail: problems.join(" | ").slice(0, 800), recipients: ids.length });
  }

  const sentAt = sendAfter || new Date().toISOString();
  await admin.from("offers").update({ last_sent_at: sentAt }).eq("id", offerId);

  return reply(200, {
    ok: true,
    recipients: ids.length - invalid.length,
    scheduled_for: sendAfter,
    last_sent_at: sentAt,
    notification_ids: notificationIds,
    partial: problems.length ? problems.join(" | ").slice(0, 800) : null,
  });
});
