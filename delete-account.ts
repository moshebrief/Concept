// Task Message — "delete-account" Edge Function
// Permanently deletes the signed-in user's account and everything they own (required by the App Store and Google Play).
// Deploy with "Verify JWT" turned ON (the default).
// Every query uses exact paths (no LIKE patterns built from ids people choose), and the sign-in account is only
// deleted after every step succeeded, so nothing is ever left behind half-deleted.
import { createClient } from "npm:@supabase/supabase-js@2";

const sb = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false } },
);

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "content-type": "application/json" } });

async function check<T = any>(p: PromiseLike<{ error: any; data?: T }>, what: string): Promise<T> {
  const { error, data } = await p;
  if (error) throw new Error(`${what}: ${error.message}`);
  return data as T;
}
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const jwt = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
    const { data: { user } } = await sb.auth.getUser(jwt);
    if (!user) return reply({ error: "Not signed in" }, 401);
    const uid = user.id;
    if (!UUID.test(uid)) return reply({ error: "Bad account" }, 400);
    const stamp = new Date().toISOString();

    // 1) Leave every chat (delete chats that would be left empty, with their messages)
    const chans = await check<any[]>(sb.from("docs").select("path,data").eq("col", "channels").contains("data", { members: [uid] }), "chats");
    for (const c of chans ?? []) {
      const cid = c.path.slice("channels/".length);
      const members = (c.data.members ?? []).filter((m: string) => m !== uid);
      const data = { ...c.data, members };
      for (const k of Object.keys(data)) if (/^(s|r|d|rq)_/.test(k) && k.endsWith("_" + uid)) delete data[k];
      if (data.createdBy === uid && members.length) data.createdBy = members[0]; // the chat keeps an admin
      if (!members.length) {
        await check(sb.from("docs").delete().eq("col", `channels/${cid}/messages`), "chat messages");
        await check(sb.from("docs").delete().eq("path", c.path), "chat");
      } else await check(sb.from("docs").update({ data, updated_at: stamp }).eq("path", c.path), "chat");
    }

    // 2) Leave every team (hand ownership to the next member)
    const teams = await check<any[]>(sb.from("docs").select("path,data").eq("col", "teams").contains("data", { members: [uid] }), "teams");
    const teamOwner = new Map<string, string>();
    for (const t of teams ?? []) {
      const members = (t.data.members ?? []).filter((m: string) => m !== uid);
      const owner = t.data.owner === uid ? members[0] : t.data.owner;
      teamOwner.set(t.path.slice("teams/".length), owner);
      if (!members.length) await check(sb.from("docs").delete().eq("path", t.path), "team");
      else await check(sb.from("docs").update({ data: { ...t.data, members, owner }, updated_at: stamp }).eq("path", t.path), "team");
    }

    // 3) Tasks they made: kept by the assignee, or by the team's owner for team tasks; otherwise deleted.
    const mine = await check<any[]>(sb.from("docs").select("path,data").eq("col", "tasks").eq("data->>createdBy", uid), "tasks");
    for (const t of mine ?? []) {
      const who = (t.data.assignee && t.data.assignee !== uid) ? t.data.assignee : (t.data.team ? teamOwner.get(t.data.team) : "");
      if (who) await check(sb.from("docs").update({ data: { ...t.data, createdBy: who }, updated_at: stamp }).eq("path", t.path), "task");
      else await check(sb.from("docs").delete().eq("path", t.path), "task");
    }
    const assigned = await check<any[]>(sb.from("docs").select("path,data").eq("col", "tasks").eq("data->>assignee", uid), "assigned");
    for (const t of assigned ?? []) await check(sb.from("docs").update({ data: { ...t.data, assignee: "" }, updated_at: stamp }).eq("path", t.path), "assigned task");

    // 4) Everything else they wrote (matched on the author field, never on a pattern built from ids)
    const byMe = async (colFilter: (q: any) => any, field: string, what: string) =>
      check(colFilter(sb.from("docs").delete()).eq(`data->>${field}`, uid), what);
    await byMe((q) => q.like("col", "channels/%/messages"), "by", "messages");
    await byMe((q) => q.like("col", "voice/%/parts"), "by", "voice notes");
    await byMe((q) => q.eq("col", "invites"), "by", "invites");
    await byMe((q) => q.eq("col", "reports"), "by", "reports");
    await byMe((q) => q.eq("col", "status"), "by", "statuses");
    await byMe((q) => q.eq("col", "calls"), "from", "calls");
    await byMe((q) => q.like("col", "restore/%"), "from", "restore copies sent");
    await check(sb.from("docs").delete().eq("col", `restore/${uid}`), "restore copies");

    // 5) The person's own records
    await check(sb.from("docs").delete().in("path", [`team/${uid}`, `keys/${uid}`, `contacts/${uid}`, `devices/${uid}`, `matches/${uid}`]), "records");
    await check(sb.from("docs").delete().eq("col", `data/users/${uid}`), "settings");
    await check(sb.from("docs").delete().like("col", `data/users/${uid}/%`), "settings");
    await check(sb.from("docs").delete().eq("col", `profile/${uid}`), "profile");

    // 6) Their uploaded files
    for (;;) {
      const files = await check<any[]>(sb.storage.from("media").list(uid, { limit: 100 }), "files");
      if (!files || !files.length) break;
      await check(sb.storage.from("media").remove(files.map((f: any) => `${uid}/${f.name}`)), "files");
      if (files.length < 100) break;
    }

    // 7) The sign-in account itself, only once everything above worked
    const { error } = await sb.auth.admin.deleteUser(uid);
    if (error) return reply({ error: error.message }, 500);
    return reply({ deleted: true });
  } catch (e) {
    console.error(e);
    return reply({ error: "Something went wrong. Nothing more was deleted; try again." }, 500);
  }
});
