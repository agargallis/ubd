// Records each project's site as a phone scroll, frame by frame, into
// social/assets/reel-clips/<id>/NNN.jpg (gitignored). Every site runs locally from its repo.
// Usage: REPOS=/home/user node social/reel/capture-sites.cjs [id]
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const REPOS = process.env.REPOS || '/home/user';
const OUT = path.join(__dirname, '../assets/reel-clips');
const MOCK = path.join(__dirname, '../assets/reel-mock');
const FPS = 30;
const LENGTH = 4.8; // seconds per clip: hold, scroll, hold
const HOLD = 0.6;

// [id, repo dir, how far to scroll (css px)]
const SITES = [
  ['aspro-provato', 'aspro-provato', 900],
  ['eprepe', 'eprepe', 1500],
  ['liotrivi', 'liotrivi', 1500],
  ['giafaliscar', 'giafalis', 1500],
  ['jim-vlachos', 'jim-vlachos', 1500],
  ['metaxu-mas', 'agargallis/metaxumas', 1500],
  ['noobs', 'noobsbc', 1500],
  ['mathletes', 'mathletes', 1400],
  ['koulis', 'barbershop-booking/frontend', 640],
  ['leader', 'leader-removals', 1500],
];

// Koulis reads its barbers from Supabase; serve the real five from the shop's own screenshot.
const KOULIS_BARBERS = ['Κούλης', 'Στάθης', 'Άλκης', 'Αθηνά', 'Γιώργος'].map((name, i) => ({
  id: i + 1, name, name_en: name, image_url: `/__mock/b${i + 1}.jpg`, is_active: true, active: true,
  is_partner: false, display_order: i + 1, sort_order: i + 1, service_ids: [],
}));

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const ease = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);

(async () => {
  const only = process.argv[2];
  const browser = await chromium.launch();
  let port = 5400;
  for (const [id, repo, distance] of SITES) {
    if (only && id !== only) continue;
    port += 1;
    const dir = path.join(REPOS, repo);
    const env = { ...process.env, VITE_SUPABASE_URL: 'https://demo.supabase.co', VITE_SUPABASE_ANON_KEY: 'demo' };
    const vite = spawn(path.join(dir, 'node_modules/.bin/vite'), ['--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: dir, detached: true, env });
    let log = '';
    vite.stdout.on('data', (d) => (log += d));
    vite.stderr.on('data', (d) => (log += d));
    try {
      for (let i = 0; i < 60 && !/Local:/.test(log); i++) await wait(500);
      const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 1.4, isMobile: true, hasTouch: true, locale: 'el-GR' });
      // imgur refuses headless Chrome; fetch those images with curl instead.
      await ctx.route(/i\.imgur\.com|images\.unsplash\.com/, async (route) => {
        try {
          const body = execFileSync('curl', ['-sfL', '--max-time', '20', route.request().url()], { maxBuffer: 64 << 20 });
          await route.fulfill({ status: 200, body });
        } catch {
          await route.abort();
        }
      });
      await ctx.route(/demo\.supabase\.co/, (route) => {
        const url = route.request().url();
        const body = id === 'koulis' && /\/rest\/v1\/barbers/.test(url) && !/is_partner=eq\.true/.test(url) ? KOULIS_BARBERS : [];
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
      });
      await ctx.route(/\/__mock\//, (route) => route.fulfill({ path: path.join(MOCK, path.basename(new URL(route.request().url()).pathname)) }));

      const page = await ctx.newPage();
      await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'load', timeout: 60000 });
      await wait(7000);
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
      await page.evaluate(() => window.scrollTo(0, 0));
      await wait(4000);
      await accept();

      const max = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
      const target = Math.min(distance, max);
      const dirOut = path.join(OUT, id);
      fs.rmSync(dirOut, { recursive: true, force: true });
      fs.mkdirSync(dirOut, { recursive: true });
      const total = Math.round(LENGTH * FPS);
      for (let f = 0; f < total; f++) {
        const t = f / FPS;
        const y = Math.round(ease(Math.min(1, Math.max(0, (t - HOLD) / (LENGTH - 2 * HOLD)))) * target);
        await page.evaluate((v) => window.scrollTo(0, v), y);
        await wait(25);
        if (f % 20 === 0 && (await accept())) await page.evaluate((v) => window.scrollTo(0, v), y);
        await page.screenshot({ path: path.join(dirOut, `${String(f).padStart(3, '0')}.jpg`), type: 'jpeg', quality: 80 });
      }
      console.log('✓', id, `${total} frames, scrolled ${target}px`);
      await ctx.close();
    } catch (e) {
      console.log('✗', id, e.message.split('\n')[0], log.slice(-300));
    } finally {
      try {
        process.kill(-vite.pid);
      } catch {}
    }
  }
  await browser.close();
})();
