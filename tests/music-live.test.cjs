const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

async function main() {
  const executablePath = process.env.CHROME_PATH || (process.platform === 'win32'
    ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : undefined);
  const browser = await chromium.launch({ executablePath, headless: true });
  try {
    for (const width of [1280, 390, 320]) {
      const mobile = width < 600;
      const context = await browser.newContext({ viewport: { width, height: mobile ? 844 : 800 },
        isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1, reducedMotion: 'reduce' });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      const response = await page.goto('https://jvtopsilva090.github.io/', { waitUntil: 'domcontentloaded' });
      assert.equal(response.status(), 200);
      await page.locator('#unlock').click();
      await page.locator('#dock [data-open="music"]').click();
      await page.getByRole('button', { name: 'Playlists', exact: true }).click();
      await page.getByRole('button', { name: /Guns N/ }).click();
      await page.getByText('November Rain').waitFor();
      const size = await page.locator('.jm-app').evaluate(el => ({ scroll: el.scrollWidth, width: el.clientWidth }));
      assert(size.scroll <= size.width + 1, 'overflow horizontal em ' + width);
      assert.deepEqual(errors, []);
      console.log(`GitHub Pages ${width}px: biblioteca e layout verificados.`);
      await context.close();
    }
  } finally { await browser.close(); }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
