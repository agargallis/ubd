// UBD admin reminders: once a day (pg_cron, see supabase/push.sql) it sends a push to every
// enabled device for renewals (services.next_due) and domains (domains.expires_on) that are due
// in 14, 7, 3 or 1 days, or today. The admin can also ask for a test push to its own device.
//
// Secrets (Edge Functions > Secrets): VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, INTERNAL_SECRET,
// ADMIN_URL (full link to the admin). SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are built in.
// Deploy with "Verify JWT" off: the function checks the caller itself.
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const VAPID_PUBLIC_KEY = Deno.env.get("VAPID_PUBLIC_KEY") ?? "";
const VAPID_PRIVATE_KEY = Deno.env.get("VAPID_PRIVATE_KEY") ?? "";
const INTERNAL_SECRET = Deno.env.get("INTERNAL_SECRET") ?? "";
const ADMIN_URL = Deno.env.get("ADMIN_URL") ?? "https://www.ubd.gr/";
const REMIND_DAYS = [14, 7, 3, 1, 0];

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-internal-secret",
};
const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const db = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });

// Today in Greece as YYYY-MM-DD.
const athensToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Athens" }).format(new Date());
const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000);
const niceDate = (value: string) =>
  new Date(`${value}T00:00:00Z`).toLocaleDateString("el-GR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const when = (days: number) => (days === 0 ? "σήμερα" : days === 1 ? "αύριο" : `σε ${days} μέρες`);
const euro = (n: number) => new Intl.NumberFormat("el-GR", { style: "currency", currency: "EUR" }).format(n);
const link = (view: string) => {
  const url = new URL(ADMIN_URL);
  url.searchParams.set("view", view);
  return url.toString();
};

const decodeJwt = (token: string): Record<string, unknown> => {
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(part.padEnd(part.length + ((4 - (part.length % 4)) % 4), "=")));
  } catch {
    return {};
  }
};

// Only the UBD admin, signed in with 2FA, may ask for a test push.
const isAdmin = async (req: Request) => {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return false;
  const { data, error } = await db.auth.getUser(token);
  if (error || !data?.user) return false;
  return data.user.app_metadata?.role === "ubd_admin" && decodeJwt(token).aal === "aal2";
};

type Note = { title: string; body: string; url: string; tag: string };

const dueNotes = async (): Promise<Note[]> => {
  const today = athensToday();
  const notes: Note[] = [];

  const { data: services, error: svcError } = await db
    .from("services")
    .select("id, title, amount, period, next_due, active, clients(name)")
    .not("next_due", "is", null);
  if (svcError) throw svcError;
  for (const s of services || []) {
    if (s.active === false) continue;
    const days = daysBetween(today, s.next_due);
    if (!REMIND_DAYS.includes(days)) continue;
    const who = (s.clients as { name?: string } | null)?.name || s.title;
    const amount = Number(s.amount) ? ` ${euro(Number(s.amount))}` : "";
    notes.push({
      title: `Ανανέωση: ${who}`,
      body: `${s.title}${amount}, ${when(days)} (${niceDate(s.next_due)})`,
      url: link("money"),
      tag: `ubd-renewal-${s.id}`,
    });
  }

  const { data: domains, error: domError } = await db
    .from("domains")
    .select("id, domain, expires_on")
    .not("expires_on", "is", null);
  if (domError) throw domError;
  for (const d of domains || []) {
    const days = daysBetween(today, d.expires_on);
    if (!REMIND_DAYS.includes(days)) continue;
    notes.push({
      title: `Λήγει το ${d.domain}`,
      body: `Λήγει ${when(days)} (${niceDate(d.expires_on)})`,
      url: link("domains"),
      tag: `ubd-domain-${d.id}`,
    });
  }

  return notes;
};

const send = async (notes: Note[], endpoint?: string) => {
  let query = db.from("push_subscriptions").select("id, endpoint, p256dh, auth").eq("active", true);
  if (endpoint) query = query.eq("endpoint", endpoint);
  const { data: subs, error } = await query;
  if (error) throw error;

  let sent = 0;
  for (const sub of subs || []) {
    for (const note of notes) {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          JSON.stringify(note),
        );
        sent += 1;
      } catch (err) {
        const code = (err as { statusCode?: number })?.statusCode;
        if (code === 404 || code === 410) {
          await db.from("push_subscriptions").update({ active: false }).eq("id", sub.id);
          break;
        }
        console.error("push failed", code, (err as Error).message);
      }
    }
  }
  return sent;
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    if (!SUPABASE_URL || !SERVICE_KEY || !VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY || !INTERNAL_SECRET) {
      return reply(500, { error: "Push is not configured" });
    }
    webpush.setVapidDetails("https://www.ubd.gr", VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);

    const body = await req.json().catch(() => ({}));

    if (body?.test) {
      if (!(await isAdmin(req))) return reply(401, { error: "Unauthorized" });
      const endpoint = typeof body.endpoint === "string" ? body.endpoint : "";
      if (!endpoint) return reply(400, { error: "Missing endpoint" });
      const sent = await send(
        [{ title: "UBD", body: "Οι ειδοποιήσεις είναι ενεργές.", url: link("money"), tag: "ubd-test" }],
        endpoint,
      );
      return reply(200, { sent });
    }

    if (req.headers.get("x-internal-secret") !== INTERNAL_SECRET) return reply(401, { error: "Unauthorized" });
    const notes = await dueNotes();
    const sent = notes.length ? await send(notes) : 0;
    return reply(200, { due: notes.length, sent });
  } catch (err) {
    console.error(err);
    return reply(500, { error: (err as Error).message });
  }
});
