// Task Message — "cleanup" Edge Function (runs every 15 minutes from the database scheduler)
// WhatsApp-style storage: a message is removed from the server once every member of the chat has
// saved it on their own device (s_<user> marker), or after 30 days. Voice notes go with their message;
// uploaded photo/video files are removed after 30 days, except
// profile photos in use and files attached to tasks. Deploy with "Verify JWT" OFF.
// Times come from the server (created_at), never from a phone's clock, so a wrong clock can't purge early.
import { createClient } from "npm:@supabase/supabase-js@2";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const DAY = 86_400_000, KEEP_MIN = 10 * 60_000, MARGIN = 2 * 60_000, MAX_AGE = 30 * DAY;
const SAFE_ID = /^[A-Za-z0-9_.~:@+-]{1,128}$/; // ids people choose are never used as patterns

async function allRows(col: string, cols = "path,data,updated_at,created_at") {
  const out: any[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await sb.from("docs").select(cols).eq("col", col).order("path").range(from, from + 999);
    if (error) throw new Error(`read ${col}: ${error.message}`);
    if (!data) break; out.push(...data); if (data.length < 1000) break;
  }
  return out;
}

Deno.serve(async (req) => {
  try {
    const { data: cfg } = await sb.from("push_settings").select("cron_secret").eq("id", 1).maybeSingle();
    if (!cfg?.cron_secret || req.headers.get("x-cron-secret") !== cfg.cron_secret) return new Response("forbidden", { status: 403 });
    const now = Date.now();
    let removed = 0, voices = 0, files = 0;

    for (const ch of await allRows("channels", "path,data")) {
      const cid = ch.path.slice("channels/".length);
      const members: string[] = (ch.data.members ?? []).filter(Boolean);
      // Everyone's "saved up to" marker; the server never lets one be later than the moment it was written.
      // A chat nobody is in any more keeps nothing on the server.
      let savedByAll = members.length ? now - KEEP_MIN : Infinity;
      for (const m of members) { const v = Number(ch.data["s_" + m] ?? 0); savedByAll = Math.min(savedByAll, Number.isFinite(v) ? v : 0); }
      const msgs = await allRows(`channels/${cid}/messages`);
      const gone: string[] = [];
      const voiceParts: { col: string; by: string }[] = [];
      for (const m of msgs) {
        const created = Date.parse(m.created_at ?? m.updated_at), touched = Date.parse(m.updated_at);
        if (!Number.isFinite(created)) continue;
        const tooOld = now - created > MAX_AGE;                                  // 30 days, whatever happened since
        const saved = members.length === 0 || (now - touched >= KEEP_MIN && created <= savedByAll - MARGIN);
        if (tooOld || saved) {
          gone.push(m.path);
          const vid = m.data.voice?.id;
          if (m.data.kind === "voice" && typeof vid === "string" && SAFE_ID.test(vid) && m.data.by) voiceParts.push({ col: `voice/${vid}/parts`, by: String(m.data.by) });
        }
      }
      for (let i = 0; i < gone.length; i += 200) { await sb.from("docs").delete().in("path", gone.slice(i, i + 200)); }
      for (const v of voiceParts) { await sb.from("docs").delete().eq("col", v.col).eq("data->>by", v.by); }
      removed += gone.length; voices += voiceParts.length;
    }

    // uploaded media files older than 30 days
    // Files that must stay: profile photos in use, and photos/files attached to tasks (tasks are kept).
    const keep = new Set<string>();
    const PATHRX = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[A-Za-z0-9._-]+/g;
    for (const r of await allRows("tasks", "path,data")) for (const m of JSON.stringify(r.data).match(PATHRX) ?? []) keep.add(m);
    for (let from = 0; ; from += 1000) {
      const { data, error } = await sb.from("docs").select("data").like("col", "profile/%").order("path").range(from, from + 999);
      if (error) throw new Error("read profiles: " + error.message);
      if (!data) break;
      for (const r of data) for (const m of JSON.stringify(r.data).match(PATHRX) ?? []) keep.add(m);
      if (data.length < 1000) break;
    }

    const { data: folders } = await sb.storage.from("media").list("", { limit: 1000 });
    for (const f of folders ?? []) {
      if (f.id) continue; // a file at the top level, not a user folder
      for (let off = 0; ; off += 1000) {
        const { data: items } = await sb.storage.from("media").list(f.name, { limit: 1000, offset: off });
        const old = (items ?? []).filter((x) => x.created_at && now - Date.parse(x.created_at) > MAX_AGE).map((x) => `${f.name}/${x.name}`).filter((p) => !keep.has(p));
        if (old.length) { await sb.storage.from("media").remove(old); files += old.length; }
        if (!items || items.length < 1000) break;
      }
    }
    return new Response(JSON.stringify({ removed, voices, files }), { headers: { "content-type": "application/json" } });
  } catch (e) {
    console.error(e);
    return new Response("error", { status: 500 });
  }
});
