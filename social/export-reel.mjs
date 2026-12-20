// Renders the animated reel to social/output/reel-<id>.mp4 (1080×1920, 30 fps).
// Usage: npm run reel              (whole reel)
//        npm run reel -- 2026 12   (only a still of second 12, for checking; 12,30,61 for several)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import puppeteer from 'puppeteer-core';

const socialDir = path.dirname(fileURLToPath(import.meta.url));
const outputDir = path.join(socialDir, 'output');
const id = process.argv[2] || '2026';
const still = process.argv[3];

const executablePath = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium', '/opt/pw-browsers/chromium']
  .filter(Boolean)
  .find((c) => fs.existsSync(c));
if (!executablePath) {
  console.error('Chrome not found. Set CHROME_PATH.');
  process.exit(1);
}

const server = await createServer({ configFile: path.join(socialDir, 'vite.config.mjs'), server: { port: 0, host: '127.0.0.1' } });
await server.listen();
const baseUrl = server.resolvedUrls.local[0];
const browser = await puppeteer.launch({ executablePath, headless: 'new', args: process.env.CHROME_NO_SANDBOX ? ['--no-sandbox'] : [] });

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
  await page.goto(`${baseUrl}?reel=${id}`, { waitUntil: 'networkidle0' });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await window.__REEL_IMAGES;
  });
  const { fps, duration } = await page.evaluate(() => window.__REEL);
  fs.mkdirSync(outputDir, { recursive: true });

  if (still !== undefined) {
    for (const sec of still.split(',')) {
      const file = path.join(outputDir, `reel-${id}-${sec}s.png`);
      await page.evaluate((f) => window.__setFrame(f), Math.round(Number(sec) * fps));
      await page.screenshot({ path: file });
      console.log('✓', path.relative(process.cwd(), file));
    }
  } else {
    const framesDir = fs.mkdtempSync(path.join(outputDir, `.frames-${id}-`));
    const total = Math.round(fps * duration);
    for (let f = 0; f < total; f += 1) {
      await page.evaluate((n) => window.__setFrame(n), f);
      await page.screenshot({ path: path.join(framesDir, `${String(f).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 });
      if (f % fps === 0) process.stdout.write(`\r${Math.round((f / total) * 100)}%`);
    }
    const file = path.join(outputDir, `reel-${id}.mp4`);
    execFileSync('ffmpeg', [
      '-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(framesDir, '%05d.jpg'),
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', file,
    ]);
    // Silent track so Instagram treats it as a normal video; add music in the app.
    fs.rmSync(framesDir, { recursive: true, force: true });
    console.log('\n✓', path.relative(process.cwd(), file));
  }
} finally {
  await browser.close();
  await server.close();
}
