const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { webcrypto } = require('node:crypto');
const { transformSync } = require('esbuild');
const { PGlite } = require('@electric-sql/pglite');

async function main() {
  const db = new PGlite();
  await db.exec('create role anon; create role authenticated; create role service_role;');
  await db.exec(fs.readFileSync('supabase/migrations/20261223000100_jv_music_limits.sql', 'utf8'));
  const user = '11111111-1111-4111-8111-111111111111';
  for (let i = 0; i < 12; i++) {
    const r = await db.query('select public.jv_music_rate_gate($1) as ok', [user]);
    assert.equal(r.rows[0].ok, true);
  }
  assert.equal((await db.query('select public.jv_music_rate_gate($1) as ok', [user])).rows[0].ok, false);
  assert.equal((await db.query('select public.jv_music_rate_gate($1) as ok', ['22222222-2222-4222-8222-222222222222'])).rows[0].ok, true);
  for (let i = 0; i < 80; i++) assert.equal((await db.query("select public.jv_music_reserve('search') as ok")).rows[0].ok, true);
  assert.equal((await db.query("select public.jv_music_reserve('search') as ok")).rows[0].ok, false);
  assert.equal((await db.query("select public.jv_music_reserve('unknown') as ok")).rows[0].ok, false);
  await db.exec('set role authenticated');
  await assert.rejects(db.query('select public.jv_music_rate_gate($1)', [user]));
  await db.exec('reset role');
  await db.close();

  let handler, calls = [], gate = true, reserve = true, auth = true;
  const context = {
    Deno: { serve: fn => { handler = fn; }, env: { get: name => ({
      SUPABASE_URL: 'https://example.supabase.co', SUPABASE_ANON_KEY: 'public',
      SUPABASE_SERVICE_ROLE_KEY: 'server-only', YOUTUBE_API_KEY: 'server-only-youtube'
    })[name] } },
    Request, Response, URLSearchParams, TextEncoder, TextDecoder, Uint8Array, AbortSignal, crypto: webcrypto,
    fetch: async (url, options) => {
      calls.push(String(url));
      if (url.includes('/auth/v1/user')) return Response.json(auth ? { id: user, role: 'authenticated' } : {}, { status: auth ? 200 : 401 });
      if (url.includes('/rpc/jv_music_rate_gate')) return Response.json(gate);
      if (url.includes('/rpc/jv_music_reserve')) return Response.json(reserve);
      assert(url.startsWith('https://www.googleapis.com/youtube/v3/'));
      assert(!new URL(url).searchParams.has('key'));
      assert.equal(options.headers['X-Goog-Api-Key'], 'server-only-youtube');
      return Response.json({ items: [{ id: { videoId: 'pAgnJDJN4VA' }, snippet: { title: 'Song', channelTitle: 'Artist' } }] });
    }
  };
  const js = transformSync(fs.readFileSync('supabase/functions/quick-task/index.ts', 'utf8'), { loader: 'ts' }).code;
  vm.runInNewContext(js, context);
  const request = (body, headers = {}) => handler(new Request('https://example.test', {
    method: 'POST', headers: { authorization: 'Bearer test.jwt', origin: 'https://jvtopsilva090.github.io', ...headers },
    body: JSON.stringify(body)
  }));
  assert.equal((await request({ action: 'search', query: 'rock' }, { origin: 'https://evil.example' })).status, 403);
  assert.equal((await request({ action: 'search', query: 'rock' }, { authorization: '' })).status, 401);
  auth = false;
  assert.equal((await request({ action: 'search', query: 'rock' })).status, 401);
  auth = true;
  assert.equal((await request({ action: 'search', query: 'x' })).status, 400);
  gate = false;
  assert.equal((await request({ action: 'search', query: 'rock' })).status, 429);
  gate = true; reserve = false;
  assert.equal((await request({ action: 'search', query: 'rock' })).status, 429);
  reserve = true;
  const response = await request({ action: 'search', query: 'rock' });
  const data = await response.json();
  assert.equal(data.version, 1);
  assert.equal(data.items[0].id, 'pAgnJDJN4VA');
  assert(!JSON.stringify(data).includes('server-only'));
  const upstreamCalls = calls.filter(x => x.includes('googleapis.com/youtube')).length;
  assert.equal((await request({ action: 'search', query: 'rock' })).status, 200);
  assert.equal(calls.filter(x => x.includes('googleapis.com/youtube')).length, upstreamCalls);
  assert.equal((await request({ action: 'videos', ids: ['bad'] })).status, 400);
  console.log('Migração PostgreSQL, privilégios, limites e função simulada verificados.');
}
main().catch(e => { console.error(e); process.exitCode = 1; });
