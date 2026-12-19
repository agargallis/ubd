// Renders every social post to social/output/<id>.png (1080×1440 3:4, or 1080×1920 9:16 stories, @2x).
// Usage: npm run social            (all posts)
//        npm run social -- hero    (only ids containing "hero")
// Set CHROME_PATH if Chrome/Edge is installed somewhere unusual.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import puppeteer from 'puppeteer-core';

const socialDir = path.dirname(fileURLToPath(import.meta.url));
const outputDir = path.join(socialDir, 'output');
const filter = process.argv[2];
// SOCIAL_THEME=dark|light renders every post in that theme, saved as <id>-<theme>.png.
const forcedTheme = process.env.SOCIAL_THEME;

const BROWSER_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);

const executablePath = BROWSER_CANDIDATES.find((candidate) => fs.existsSync(candidate));
if (!executablePath) {
  console.error('Chrome/Edge not found. Set CHROME_PATH to your browser executable.');
  process.exit(1);
}

const server = await createServer({
  configFile: path.join(socialDir, 'vite.config.mjs'),
  server: { port: 0, host: '127.0.0.1' },
});
await server.listen();
const baseUrl = server.resolvedUrls.local[0];

// CHROME_NO_SANDBOX=1 for containers that run as root.
const args = process.env.CHROME_NO_SANDBOX ? ['--no-sandbox'] : [];
const browser = await puppeteer.launch({ executablePath, headless: 'new', args });

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 2 });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);

  await page.goto(baseUrl, { waitUntil: 'networkidle0' });
  const ids = await page.evaluate(() =>
    [...document.querySelectorAll('.social-index a')].map((link) => link.textContent)
  );
  const selected = filter ? ids.filter((id) => id.includes(filter)) : ids;

  fs.mkdirSync(outputDir, { recursive: true });
  for (const id of selected) {
    const url = `${baseUrl}?post=${id}${forcedTheme ? `&theme=${forcedTheme}` : ''}`;
    // Posts may declare their own canvas (e.g. 1080×1920 story / highlight covers).
    await page.setViewport({ width: 1080, height: 1440, deviceScaleFactor: 2 });
    await page.goto(url, { waitUntil: 'networkidle0' });
    const [width, height] = await page.evaluate(() => window.__SOCIAL_SIZE || [1080, 1440]);
    if (height !== 1440 || width !== 1080) {
      await page.setViewport({ width, height, deviceScaleFactor: 2 });
      await page.goto(url, { waitUntil: 'networkidle0' });
    }
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => window.__SOCIAL_READY === true, { timeout: 30000 });
    const file = path.join(outputDir, `${id}${forcedTheme ? `-${forcedTheme}` : ''}.png`);
    // Story frames (.social-frame--story) are taller than the declared size.
    const frameHeight = await page.evaluate(() => document.querySelector('.social-frame--story')?.offsetHeight || 0);
    await page.screenshot({ path: file, clip: { x: 0, y: 0, width, height: frameHeight || height } });
    console.log('✓', path.relative(process.cwd(), file));
  }
} finally {
  await browser.close();
  await server.close();
}
