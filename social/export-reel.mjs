// Renders the animated reel to social/output/reel-<id>.mp4 (1080×1920, 30 fps).
// Usage: npm run reel              (whole reel)
//        npm run reel -- 2026 12   (only a still of second 12, for checking; 12,30,61 for several)
//        npm run reel -- 2026 cover (the cover image)
//        npm run reel -- 2026 sound (only redo the sound of the rendered video)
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
  await page.goto(`${baseUrl}?reel=${id}${still === 'cover' ? '&cover' : ''}`, { waitUntil: 'networkidle0' });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await window.__REEL_IMAGES;
  });
  const window_reel = await page.evaluate(() => window.__REEL);
  const { fps, duration } = window_reel;
  fs.mkdirSync(outputDir, { recursive: true });

  // Lay the UI sounds under the video (keeps the picture as is).
  const addSound = (file) => {
    const { sfx } = window_reel;
    const cues = path.join(outputDir, `.sfx-${id}.json`);
    const wav = path.join(outputDir, `.sfx-${id}.wav`);
    const tmp = path.join(outputDir, `.reel-${id}-sound.mp4`);
    fs.writeFileSync(cues, JSON.stringify(sfx));
    execFileSync('python3', [path.join(socialDir, 'reel', 'sfx.py'), cues, String(duration), wav]);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', file, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', tmp]);
    fs.renameSync(tmp, file);
    fs.rmSync(cues);
    fs.rmSync(wav);
  };

  if (still === 'cover') {
    const file = path.join(outputDir, `reel-${id}-cover.png`);
    await page.evaluate(() => window.__setFrame(0));
    await page.screenshot({ path: file });
    console.log('✓', path.relative(process.cwd(), file));
  } else if (still === 'sound') {
    const file = path.join(outputDir, `reel-${id}.mp4`);
    addSound(file);
    console.log('✓ sound →', path.relative(process.cwd(), file));
  } else if (still !== undefined) {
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
    fs.rmSync(framesDir, { recursive: true, force: true });
    addSound(file);
    console.log('\n✓', path.relative(process.cwd(), file));
  }
} finally {
  await browser.close();
  await server.close();
}
