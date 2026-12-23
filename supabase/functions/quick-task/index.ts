// Public YouTube search and video metadata only. No Google user tokens are accepted.
const allowedOrigin = "https://jvtopsilva090.github.io";
const cors = {
  "Access-Control-Allow-Origin": allowedOrigin,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Vary": "Origin",
  "Cache-Control": "no-store",
};
const cache = new Map<string, { until: number; items: unknown[] }>();
const videoId = /^[A-Za-z0-9_-]{11}$/;
function reply(status: number, body: unknown) {
  return Response.json(body, { status, headers: cors });
}
async function boundedJson(req: Request): Promise<Record<string, unknown>> {
  if (Number(req.headers.get("content-length") || 0) > 4096) throw Error();
  const reader = req.body?.getReader();
  if (!reader) throw Error();
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 4096) { await reader.cancel(); throw Error(); }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  const data = JSON.parse(new TextDecoder().decode(bytes));
  if (!data || typeof data !== "object" || Array.isArray(data)) throw Error();
  return data;
}
async function rpc(name: string, args: unknown, url: string, service: string) {
  const response = await fetch(url + "/rest/v1/rpc/" + name, {
    method: "POST", headers: { apikey: service, Authorization: "Bearer " + service,
      "Content-Type": "application/json" }, body: JSON.stringify(args),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw Error("rate service unavailable");
  return await response.json() === true;
}
async function digest(value: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, "0")).join("");
}
Deno.serve(async (req: Request) => {
  const requestOrigin = req.headers.get("origin");
  if (requestOrigin && requestOrigin !== allowedOrigin) return reply(403, { error: "origin_denied" });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "POST") return reply(405, { error: "method_not_allowed" });
  const jwt = /^Bearer ([A-Za-z0-9_.-]+)$/i.exec(req.headers.get("authorization") || "")?.[1];
  if (!jwt) return reply(401, { error: "unauthorized" });
  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const youtube = Deno.env.get("YOUTUBE_API_KEY");
  if (!url || !anon || !service || !youtube) return reply(503, { error: "not_configured" });
  let userId: string;
  try {
    const auth = await fetch(url + "/auth/v1/user", {
      headers: { apikey: anon, Authorization: "Bearer " + jwt },
      signal: AbortSignal.timeout(8000),
    });
    if (!auth.ok) return reply(401, { error: "unauthorized" });
    const user = await auth.json();
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(user.id || "") ||
        user.role !== "authenticated") return reply(401, { error: "unauthorized" });
    userId = user.id;
  } catch { return reply(503, { error: "auth_unavailable" }); }
  let body: Record<string, unknown>;
  try { body = await boundedJson(req); } catch { return reply(400, { error: "invalid_body" }); }
  const action = body.action;
  let params: URLSearchParams;
  let cacheKey: string;
  let endpoint: string;
  if (action === "search") {
    const query = typeof body.query === "string" ? body.query.trim() : "";
    if (query.length < 2 || query.length > 120 || /[\x00-\x1f\x7f]/.test(query))
      return reply(400, { error: "invalid_query" });
    params = new URLSearchParams({ part: "snippet", type: "video", videoCategoryId: "10",
      videoEmbeddable: "true", maxResults: "20", q: query });
    endpoint = "search";
    cacheKey = await digest("search:" + query);
  } else if (action === "videos") {
    const ids = body.ids;
    if (!Array.isArray(ids) || !ids.length || ids.length > 50 ||
        !ids.every(id => typeof id === "string" && videoId.test(id)))
      return reply(400, { error: "invalid_ids" });
    params = new URLSearchParams({ part: "snippet", id: [...new Set(ids)].join(",") });
    endpoint = "videos";
    cacheKey = await digest("videos:" + params.get("id"));
  } else return reply(400, { error: "invalid_action" });
  try {
    if (!await rpc("jv_music_rate_gate", { p_user: userId }, url, service))
      return reply(429, { error: "rate_limited" });
    const hit = cache.get(cacheKey);
    if (hit && hit.until > Date.now()) return reply(200, { version: 1, items: hit.items });
    if (!await rpc("jv_music_reserve", { p_kind: action }, url, service))
      return reply(429, { error: "quota_limited" });
    // The key is added only to a server-side request and is never logged or returned.
    const upstream = await fetch("https://www.googleapis.com/youtube/v3/" + endpoint + "?" + params, {
      headers: { "X-Goog-Api-Key": youtube },
      signal: AbortSignal.timeout(10000), redirect: "error",
    });
    if (!upstream.ok) return reply(upstream.status === 403 || upstream.status === 429 ? 429 : 502,
      { error: "youtube_unavailable" });
    const data = await upstream.json();
    const items = (Array.isArray(data.items) ? data.items : []).flatMap((item: any) => {
      const id = action === "search" ? item.id?.videoId : item.id;
      if (typeof id !== "string" || !videoId.test(id)) return [];
      return [{ id, title: String(item.snippet?.title || "Vídeo").slice(0, 300),
        artist: String(item.snippet?.channelTitle || "YouTube").slice(0, 200) }];
    });
    if (cache.size >= 128) cache.delete(cache.keys().next().value!);
    cache.set(cacheKey, { until: Date.now() + 300000, items });
    return reply(200, { version: 1, items });
  } catch { return reply(503, { error: "service_unavailable" }); }
});
