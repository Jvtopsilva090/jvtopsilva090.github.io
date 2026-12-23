const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');
const root = process.cwd();
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const file = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404).end(); return;
  }
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
async function testAuth(browser, base) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  const user = { id: '11111111-1111-4111-8111-111111111111', aud: 'authenticated',
    role: 'authenticated', email: 'test@example.invalid', app_metadata: { provider: 'google' }, user_metadata: {} };
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const encode = v => Buffer.from(JSON.stringify(v)).toString('base64url');
  const jwt = encode({ alg: 'HS256', typ: 'JWT' }) + '.' + encode({ sub: user.id, role: 'authenticated', exp }) + '.test';
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*',
    'access-control-allow-methods': 'GET,POST,OPTIONS' };
  let authorize, playlistBearer = false, edgeCalled = false;
  await page.route('**/*', async route => {
    const req = route.request(), url = new URL(req.url());
    if (url.origin === base) return route.continue();
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    const json = body => route.fulfill({ json: body, headers: cors });
    if (url.pathname === '/auth/v1/authorize') {
      authorize = url;
      return route.fulfill({ contentType: 'text/html', body: 'OAuth simulado' });
    }
    if (url.pathname === '/auth/v1/token') return json({ access_token: jwt, refresh_token: 'test-refresh',
      token_type: 'bearer', expires_in: 3600, expires_at: exp, user, provider_token: 'test-google-token' });
    if (url.pathname === '/auth/v1/user') return json(user);
    if (url.pathname === '/auth/v1/logout') return route.fulfill({ status: 204, headers: cors });
    if (url.pathname.endsWith('/quick-task')) {
      edgeCalled = true;
      return json({ version: 1, items: [{ id: 'pAgnJDJN4VA', title: 'Back In Black', artist: 'AC/DC' }] });
    }
    if (url.pathname.endsWith('/youtube/v3/playlists')) {
      playlistBearer = req.headers().authorization === 'Bearer test-google-token';
      return json({ items: [{ id: 'PLtest', snippet: { title: 'Minha playlist' } }] });
    }
    if (url.pathname.endsWith('/youtube/v3/playlistItems'))
      return json({ items: [{ contentDetails: { videoId: 'pAgnJDJN4VA' }, snippet: { title: 'Faixa privada' } }] });
    return route.abort();
  });
  try {
    await page.goto(base + '/');
    await page.locator('#unlock').click();
    await page.locator('#dock [data-open="music"]').click();
    await page.getByRole('button', { name: 'Conta YouTube' }).click();
    await page.getByRole('button', { name: 'Conectar com Google' }).click();
    await page.getByText('OAuth simulado').waitFor();
    assert.equal(authorize.searchParams.get('code_challenge_method'), 's256');
    assert(authorize.searchParams.get('scopes').includes('youtube.readonly'));
    await page.goto(base + '/jv-music.html?code=simulated-code');
    await page.waitForURL(base + '/');
    await page.locator('#unlock').click();
    await page.getByRole('button', { name: 'Minha playlist' }).waitFor();
    assert(playlistBearer);
    assert(!(await page.evaluate(() => localStorage.getItem('jv-music-supabase-auth'))).includes('test-google-token'));
    await page.getByRole('button', { name: 'Minha playlist' }).click();
    await page.getByText('Faixa privada').waitFor();
    await page.locator('#jmSearch').fill('rock');
    await page.locator('#jmSearchForm button').click();
    await page.getByText('Resultados carregados.').waitFor();
    assert(edgeCalled);
    await page.reload();
    await page.locator('#unlock').click();
    await page.locator('#dock [data-open="music"]').click();
    await page.getByRole('button', { name: 'Conta YouTube' }).click();
    await page.getByText('Conectado como test@example.invalid').waitFor();
    await page.getByRole('button', { name: 'Reconectar YouTube' }).waitFor();
    await page.getByRole('button', { name: 'Sair', exact: true }).click();
    await page.getByRole('button', { name: 'Conectar com Google' }).waitFor();
    await page.reload();
    assert.equal(await page.evaluate(() => localStorage.getItem('jv-music-supabase-auth')), null);
  } catch (error) {
    console.error('Auth test state', await page.evaluate(() => ({
      ready: window.JVMusicAuth?.state.ready, user: !!window.JVMusicAuth?.state.user,
      provider: !!window.JVMusicAuth?.state.providerToken, error: window.JVMusicAuth?.state.error,
      view: document.querySelector('#jmView')?.innerText, status: document.querySelector('#jmStatus')?.textContent,
      pending: !!sessionStorage.getItem('jv-music-oauth-pending')
    })));
    throw error;
  } finally { await page.close(); }
}
async function main() {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const executablePath = process.env.CHROME_PATH || (process.platform === 'win32'
    ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : undefined);
  const browser = await chromium.launch({ executablePath, headless: true });
  try {
    for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }, { width: 320, height: 700 }]) {
      const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.route('**/*', route => {
        const url = route.request().url();
        if (url.startsWith('http://127.0.0.1:')) return route.continue();
        if (url === 'https://www.youtube.com/iframe_api') return route.fulfill({
          contentType: 'text/javascript',
          body: `window.YT={PlayerState:{PLAYING:1,ENDED:0},Player:class {
            constructor(host,options){this.options=options;setTimeout(()=>options.events.onReady({target:this}),0)}
            setVolume(){} playVideo(){setTimeout(()=>this.options.events.onStateChange({data:1}),0)}
            pauseVideo(){} loadVideoById(){} destroy(){} getDuration(){return 120} getCurrentTime(){return 0}
          }};window.onYouTubeIframeAPIReady();`
        });
        return route.abort();
      });
      const base = 'http://127.0.0.1:' + server.address().port;
      if (viewport.width === 1280) {
        await page.goto(base + '/jv-music.html');
        await page.getByRole('link', { name: 'Abrir JV Music no Desktop →' }).click();
      } else await page.goto(base + '/');
      await page.locator('#unlock').click();
      if (viewport.width !== 1280) await page.locator('#dock [data-open="music"]').click();
      await page.getByRole('button', { name: 'Playlists', exact: true }).click();
      await page.getByRole('button', { name: /Guns N/ }).click();
      assert(await page.getByText('November Rain').isVisible());
      await page.locator('[data-jm-play]').first().click();
      await page.getByText('Reproduzindo.', { exact: true }).waitFor();
      await page.locator('#jmSearch').fill('AC DC');
      await page.locator('#jmSearchForm button').click();
      assert(await page.getByText('Back In Black').first().isVisible());
      await page.getByRole('button', { name: 'Conta YouTube' }).click();
      assert(await page.getByRole('button', { name: 'Conectar com Google' }).isEnabled());
      const sizes = await page.locator('.jm-app').evaluate(el => ({ scroll: el.scrollWidth, width: el.clientWidth }));
      assert(sizes.scroll <= sizes.width + 1, 'overflow horizontal em ' + viewport.width);
      assert.deepEqual(errors, []);
      await page.close();
    }
    await testAuth(browser, 'http://127.0.0.1:' + server.address().port);
  } finally { await browser.close(); server.close(); }
  console.log('Interface desktop e celular verificada no Chrome com player simulado.');
}
main().catch(e => { server.close(); console.error(e); process.exitCode = 1; });
