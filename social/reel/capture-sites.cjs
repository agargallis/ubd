// Records each client's live site as a phone scroll, frame by frame, into
// social/assets/reel-clips/<id>/NNN.jpg (gitignored).
// Usage: node social/reel/capture-sites.cjs [id]
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '../assets/reel-clips');
const FPS = 30;
const LENGTH = 4.8; // seconds per clip: hold, scroll, hold
const HOLD = 0.7;
const HERO = path.join(__dirname, 'eprepe-hero.mp4');

// [id, live url, how far to scroll (css px), { hold: seconds at the top, clock: step the page's own time }]
const SITES = [
  ['eprepe', 'https://eprepe-salamina.gr/', 1300, { hold: 2.0 }],
  ['liotrivi', 'https://liotriviperisteri.gr/', 1500],
  ['giafaliscar', 'https://giafaliscar.gr/', 1000],
  ['jim-vlachos', 'https://jimvlachos.gr/', 700],
  ['metaxu-mas', 'https://metaxumas.gr/', 1500],
  ['noobs', 'https://noobs.gr/', 1500],
  ['mathletes', 'https://www.mathletes.gr/', 1400],
  ['koulis', 'https://koulis80.gr/', 900],
  ['leader', 'https://metakomizete.gr/', 0, { clock: true }],
];

const VCACHE = path.join(require('os').tmpdir(), 'reel-video-cache');
function h264(u) {
  fs.mkdirSync(VCACHE, { recursive: true });
  const key = path.join(VCACHE, Buffer.from(u).toString('base64url').slice(-80));
  if (!fs.existsSync(key + '.mp4')) {
    execFileSync('curl', ['-sfL', '--max-time', '120', '-o', key + '.src', u]);
    const codec = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=codec_name', '-of', 'csv=p=0', key + '.src']).toString().trim();
    if (codec === 'h264') fs.renameSync(key + '.src', key + '.mp4');
    else execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', key + '.src', '-an', '-vf', 'scale=1280:-2', '-c:v', 'libx264', '-crf', '22', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', key + '.mp4']);
  }
  return fs.readFileSync(key + '.mp4');
}

// Answer range requests too, or the browser can't seek the video frame by frame.
function serveVideo(route, buf) {
  const m = /bytes=(\d+)-(\d*)/.exec(route.request().headers().range || '');
  if (!m) return route.fulfill({ status: 200, contentType: 'video/mp4', headers: { 'accept-ranges': 'bytes' }, body: buf });
  const a = +m[1];
  const b = m[2] ? Math.min(+m[2], buf.length - 1) : buf.length - 1;
  return route.fulfill({
    status: 206,
    contentType: 'video/mp4',
    headers: { 'accept-ranges': 'bytes', 'content-range': `bytes ${a}-${b}/${buf.length}` },
    body: buf.subarray(a, b + 1),
  });
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const ease = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);

// Every image in view (and lazy ones about to be) has finished loading.
const imagesSettled = (page) =>
  page
    .waitForFunction(
      () =>
        [...document.images].every((img) => {
          const r = img.getBoundingClientRect();
          const near = r.bottom > -window.innerHeight && r.top < window.innerHeight * 2;
          return !near || (img.complete && img.naturalWidth > 0) || img.loading === 'lazy' && !img.currentSrc;
        }),
      null,
      { timeout: 8000 }
    )
    .catch(() => {});

(async () => {
  const only = process.argv[2];
  const browser = await chromium.launch();
  for (const [id, url, distance, opts = {}] of SITES) {
    if (only && id !== only) continue;
    try {
      const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 1.4, isMobile: true, hasTouch: true, locale: 'el-GR' });
      // imgur refuses headless Chrome; fetch those images with curl instead (cached).
      const cache = new Map();
      await ctx.route(/i\.imgur\.com/, async (route) => {
        const u = route.request().url();
        try {
          if (!cache.has(u)) cache.set(u, execFileSync('curl', ['-sfL', '--max-time', '20', u], { maxBuffer: 64 << 20 }));
          await route.fulfill({ status: 200, body: cache.get(u) });
        } catch {
          await route.abort();
        }
      });
      // Vimeo puts headless Chrome behind a Cloudflare check, so the Eprepe hero
      // shows the same footage from the site's repo instead, stepped frame by frame.
      await ctx.route(/player\.vimeo\.com/, (route) =>
        route.request().url().endsWith('/__hero.mp4')
          ? serveVideo(route, fs.readFileSync(HERO))
          : route.fulfill({
              status: 200,
              contentType: 'text/html',
              body: '<style>html,body{margin:0;height:100%;background:#000;overflow:hidden}video{width:100%;height:100%;object-fit:cover}</style><video src="/__hero.mp4" muted playsinline preload="auto"></video>',
            })
      );
      // Site videos in HEVC (iPhone footage) don't decode in this Chromium; serve an H.264 copy.
      await ctx.route(/\.(mp4|mov)(\?|$)/i, async (route) => {
        const u = route.request().url();
        if (u.includes('player.vimeo.com')) return route.fallback();
        try {
          await serveVideo(route, h264(u));
        } catch {
          await route.continue();
        }
      });
      // The basketaki CDN that serves opponents' logos doesn't answer from here; use copies
      // cut from a phone screenshot of noobs.gr (the rest of the page stays live).
      await ctx.route(/basketaki-web\.b-cdn\.net\/teams\/([\w-]+)\.png/, (route) => {
        const slug = /teams\/([\w-]+)\.png/.exec(route.request().url())[1];
        const file = path.join(__dirname, 'noobs-teams', `${slug}.png`);
        return fs.existsSync(file) ? route.fulfill({ status: 200, contentType: 'image/png', body: fs.readFileSync(file) }) : route.abort();
      });
      const page = await ctx.newPage();
      // Pages animated in JS (the Leader 3D truck) get a fake clock, advanced exactly one frame per shot.
      if (opts.clock) await page.clock.install();
      await page.goto(url, { waitUntil: 'load', timeout: 60000 });
      await wait(6000);

      const accept = async () => {
        for (const label of [/^Αποδοχή όλων$/i, /^Αποδοχή$/i, /Accept all/i, /^Accept$/i]) {
          const b = page.getByRole('button', { name: label }).first();
          if ((await b.count()) && (await b.isVisible().catch(() => false))) {
            await b.click().catch(() => {});
            await wait(700);
            return true;
          }
        }
        return false;
      };
      await accept();
      await page.addStyleTag({ content: 'html, body { scroll-behavior: auto !important; }' });

      // Warm-up pass: walk the whole stretch slowly so every lazy image and section loads.
      const max = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
      const target = Math.min(distance, max);
      for (let y = 0; y <= target + 900; y += 250) {
        await page.evaluate((v) => window.scrollTo(0, v), y);
        await wait(250);
        await imagesSettled(page);
      }
      // Images whose host is gone (e.g. the basketaki CDN) show alt text; blank them instead.
      await page.evaluate(() => {
        for (const img of document.images)
          if (img.complete && !img.naturalWidth && img.src) {
            img.alt = '';
            img.removeAttribute('srcset');
            img.src = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
          }
      });
      await page.evaluate(() => window.scrollTo(0, 0));
      await wait(2500);
      await accept();
      await imagesSettled(page);

      const dirOut = path.join(OUT, id);
      fs.rmSync(dirOut, { recursive: true, force: true });
      fs.mkdirSync(dirOut, { recursive: true });
      if (opts.clock) await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 500);
      const total = Math.round(LENGTH * FPS);
      for (let f = 0; f < total; f++) {
        const t = f / FPS;
        const start = opts.hold ?? HOLD;
        const y = Math.round(ease(Math.min(1, Math.max(0, (t - start) / (LENGTH - start - HOLD)))) * target);
        await page.evaluate((v) => window.scrollTo(0, v), y);
        // Step every video to the clip's own clock, so it plays at true speed.
        for (const fr of page.frames()) {
          await Promise.race([
            fr.evaluate(
              (sec) =>
                new Promise((ok) => {
                  const vs = [...document.querySelectorAll('video')].filter((v) => v.readyState > 0 && v.duration && v.seekable.length);
                  if (!vs.length) return ok();
                  let left = vs.length;
                  for (const v of vs) {
                    v.pause();
                    v.onseeked = () => --left || ok();
                    v.currentTime = sec % v.duration;
                  }
                  setTimeout(ok, 600);
                }),
              t
            ).catch(() => {}),
            wait(800),
          ]);
        }
        if (opts.clock) await page.clock.runFor(1000 / FPS);
        // CSS animations and transitions (e.g. the Viber halo) follow the clip's clock too.
        await page
          .evaluate((ms) => {
            const base = (window.__reelBase ||= new WeakMap());
            for (const a of document.getAnimations()) {
              if (!base.has(a)) base.set(a, [a.currentTime || 0, ms]);
              const [ct, at] = base.get(a);
              a.pause();
              a.currentTime = ct + (ms - at);
            }
          }, (f * 1000) / FPS)
          .catch(() => {});
        await wait(30);
        if (f % 20 === 0 && (await accept())) await page.evaluate((v) => window.scrollTo(0, v), y);
        await page.screenshot({ path: path.join(dirOut, `${String(f).padStart(3, '0')}.jpg`), type: 'jpeg', quality: 82 });
      }
      // A WebGL canvas can be caught mid-clear: such a frame is far lighter than its neighbours.
      const file = (f) => path.join(dirOut, `${String(f).padStart(3, '0')}.jpg`);
      let fixed = 0;
      for (let f = 1; f < total - 1; f++) {
        const [a, b, c] = [f - 1, f, f + 1].map((k) => fs.statSync(file(k)).size);
        if (b < 0.8 * Math.min(a, c)) {
          fs.copyFileSync(file(f - 1), file(f));
          fixed++;
        }
      }
      if (fixed) console.log('  replaced', fixed, 'blank frames');
      console.log('✓', id, `${total} frames, scrolled ${target}px`);
      await ctx.close();
    } catch (e) {
      console.log('✗', id, e.message.split('\n')[0]);
    }
  }
  await browser.close();
})();
