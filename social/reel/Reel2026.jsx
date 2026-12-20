import React from 'react';
import { Instagram, Heart, Play } from 'lucide-react';
import { PROJECTS } from '@/components/About';
import { REEL_2026 } from '../content/reel-2026';

// Everything is a pure function of the time `t` (seconds), so any frame renders on its own.

export const LOGO_URL = 'https://i.imgur.com/I7mGxrV.png';

// Phone scrolls recorded by capture-sites.cjs: { id: [frame urls] }.
const CLIPS = {};
Object.entries(import.meta.glob('../assets/reel-clips/*/*.jpg', { eager: true, import: 'default' }))
  .sort(([a], [b]) => a.localeCompare(b))
  .forEach(([file, url]) => {
    const id = file.split('/').slice(-2)[0];
    (CLIPS[id] ||= []).push(url);
  });
const CLIP_FPS = 30;

const byTitle = (title) => PROJECTS.find((p) => p.title === title);
const ITEMS = REEL_2026.projects.map((p) => ({ ...p, logo: byTitle(p.project)?.image }));

/* ---------- timeline ---------- */
const INTRO_END = 5.0;
const P = REEL_2026.perProject;
const SWAP = 0.8; // cross-over between two projects
const OUTRO = INTRO_END + ITEMS.length * P;
const projectStart = (i) => INTRO_END + i * P;
const FINAL = OUTRO + REEL_2026.outro[1].after;
export const REEL_DURATION = Math.ceil(FINAL + REEL_2026.outro[1].length + 0.4);

const CUES = [
  ...REEL_2026.intro,
  ...ITEMS.map((p, i) => ({ start: projectStart(i) + 0.25, end: projectStart(i) + P - 0.1, text: p.text, accent: p.accent })),
  ...REEL_2026.outro.map((c) => ({ start: OUTRO + c.after, end: OUTRO + c.after + c.length, text: c.text, accent: c.accent })),
];

export const reelImages = () => [LOGO_URL, ...ITEMS.map((p) => p.logo).filter(Boolean)];

/* ---------- helpers ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const easeOut = (x) => 1 - (1 - x) ** 3;
const easeInOut = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const backOut = (x) => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2;
const lerp = (a, b, x) => a + (b - a) * x;
const windowed = (t, a, b, fade = 0.35) => Math.min(prog(t, a, a + fade), 1 - prog(t, b - fade, b));
const pad = (n) => String(n).padStart(2, '0');

// How present project i is: 0 → 1 while it comes in, 1 → 0 while it leaves.
const presence = (t, i) => {
  const s = projectStart(i);
  const inP = i === 0 ? 1 : easeInOut(prog(t, s - SWAP / 2, s + SWAP / 2));
  const outP = i === ITEMS.length - 1 ? 0 : easeInOut(prog(t, s + P - SWAP / 2, s + P + SWAP / 2));
  return { inP, outP, on: t > s - SWAP / 2 && t < s + P + SWAP / 2 };
};

/* ---------- subtitles ---------- */
const Subtitle = ({ t, cue }) => {
  const words = cue.text.split(' ');
  const span = Math.min((cue.end - cue.start) * 0.45, words.length * 0.14);
  const per = span / words.length;
  const out = 1 - prog(t, cue.end - 0.3, cue.end);
  return (
    <div className="reel-sub" style={{ opacity: out }}>
      {words.map((w, i) => {
        const at = cue.start + i * per;
        const p = easeOut(prog(t, at, at + 0.25));
        return (
          <span
            key={i}
            className={`reel-sub__w${cue.accent?.includes(w) ? ' is-accent' : ''}`}
            style={{ opacity: p, transform: `translateY(${(1 - p) * 22}px)`, filter: `blur(${(1 - p) * 4}px)` }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

/* ---------- year swap ---------- */
const Year = ({ t, from, to, at, size }) => {
  const p = easeInOut(prog(t, at, at + 0.7));
  return (
    <div className="reel-year" style={{ fontSize: size }}>
      <span>{String(from).slice(0, 3)}</span>
      <span className="reel-year__roll">
        <span className="reel-year__ghost">{String(to).slice(3)}</span>
        <span style={{ opacity: 1 - p, transform: `translateY(${-p * 45}%)`, filter: `blur(${p * 6}px)` }}>{String(from).slice(3)}</span>
        <span className="is-accent" style={{ opacity: p, transform: `translateY(${(1 - p) * 45}%)`, filter: `blur(${(1 - p) * 6}px)` }}>
          {String(to).slice(3)}
        </span>
      </span>
    </div>
  );
};

const SceneIntro = ({ t }) => {
  const o = windowed(t, 0, INTRO_END + 0.2, 0.5);
  if (o <= 0) return null;
  const rise = easeInOut(prog(t, 3.0, 3.8));
  return (
    <div className="reel-scene" style={{ opacity: o }}>
      <img src={LOGO_URL} alt="" className="reel-logo" style={{ opacity: easeOut(prog(t, 0.1, 0.8)) * (1 - rise) }} />
      <div style={{ transform: `translateY(${-rise * 260}px) scale(${lerp(1, 0.62, rise)})` }}>
        <Year t={t} from={2025} to={2026} at={1.3} size={320} />
      </div>
      <div className="reel-intro-track" style={{ opacity: rise }}>
        {ITEMS.map((p, i) => {
          const pop = backOut(prog(t, 3.4 + i * 0.07, 3.8 + i * 0.07));
          return (
            <span key={p.project} className="reel-dot-logo" style={{ transform: `scale(${pop})` }}>
              {p.logo ? <img src={p.logo} alt="" /> : null}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/* ---------- phone screens ---------- */
const ClipScreen = ({ frames, local }) => {
  const f = clamp(Math.round(local * CLIP_FPS), 0, frames.length - 1);
  return <img className="reel-screen__clip" src={frames[f]} alt="" />;
};

const TILE_TONES = ['#0097b2', '#22d3ee', '#0d2237', '#5ee7f5', '#0b6f86', '#9ff3fb', '#123a5c', '#38bdf8', '#0e7490'];
const SocialScreen = ({ item, local }) => (
  <div className="reel-screen__social" style={{ transform: `translateY(${-easeInOut(prog(local, 1.0, P)) * 170}px)` }}>
    <div className="reel-ig__head">
      <Instagram className="reel-ig__icon" />
      <span>{item.name}</span>
    </div>
    <div className="reel-ig__profile">
      <span className="reel-ig__avatar">{item.logo ? <img src={item.logo} alt="" /> : null}</span>
      <strong>{item.name}</strong>
      <small>Social Media by UBD</small>
      <span className="reel-ig__follow">Ακολούθησε</span>
    </div>
    <div className="reel-ig__grid">
      {TILE_TONES.map((tone, i) => {
        const p = backOut(prog(local, 0.5 + i * 0.08, 0.9 + i * 0.08));
        const Icon = i % 3 === 1 ? Play : Heart;
        return (
          <span key={tone} className="reel-ig__tile" style={{ background: `linear-gradient(140deg, ${tone}, #ffffff22)`, transform: `scale(${p})` }}>
            {i % 2 === 0 && item.logo ? <img src={item.logo} alt="" /> : <Icon className="reel-ig__tile-icon" />}
          </span>
        );
      })}
    </div>
  </div>
);

const SceneProjects = ({ t }) => {
  const o = windowed(t, INTRO_END - 0.4, OUTRO + 0.4, 0.5);
  if (o <= 0) return null;
  const idx = clamp(Math.round((t - INTRO_END - P / 2) / P), 0, ITEMS.length - 1);
  const phoneIn = easeOut(prog(t, INTRO_END - 0.4, INTRO_END + 0.5));
  const fill = easeInOut(clamp((t - INTRO_END) / (ITEMS.length * P - P / 2)));

  return (
    <div className="reel-scene reel-projects" style={{ opacity: o }}>
      <div className="reel-progress">
        <div className="reel-progress__count">
          <strong>{pad(idx + 1)}</strong>
          <span>/ {pad(ITEMS.length)}</span>
        </div>
        <div className="reel-progress__bar">
          <span className="reel-progress__fill" style={{ width: `${fill * 100}%` }} />
          {ITEMS.map((p, i) => (
            <span key={p.project} className={`reel-progress__dot${i <= idx ? ' is-on' : ''}`} style={{ left: `${(i / (ITEMS.length - 1)) * 100}%` }} />
          ))}
        </div>
        <div className="reel-progress__ends">
          <span>Το πρώτο</span>
          <span>Το τελευταίο</span>
        </div>
      </div>

      <div className="reel-badges">
        {ITEMS.map((item, i) => {
          const { inP, outP, on } = presence(t, i);
          if (!on) return null;
          const pop = i === 0 ? backOut(prog(t, INTRO_END - 0.3, INTRO_END + 0.4)) : backOut(clamp(inP));
          return (
            <span
              key={item.project}
              className="reel-badge"
              style={{
                opacity: Math.min(inP, 1 - outP) * (i === 0 ? clamp(pop) : 1),
                transform: `scale(${lerp(0.6, 1, clamp(pop)) * lerp(1, 0.8, outP)}) rotate(${(1 - clamp(inP)) * -12}deg)`,
              }}
            >
              {item.logo ? <img src={item.logo} alt={item.name} /> : null}
            </span>
          );
        })}
      </div>

      <div className="reel-phone" style={{ transform: `translateY(${(1 - phoneIn) * 240}px)` }}>
        <div className="reel-phone__screen">
          {ITEMS.map((item, i) => {
            const { inP, outP, on } = presence(t, i);
            if (!on) return null;
            const local = t - projectStart(i) + SWAP / 2;
            return (
              <div
                key={item.project}
                className="reel-screen"
                style={{
                  opacity: inP * (1 - outP),
                  zIndex: i,
                  transform: `translateY(${(1 - inP) * 60}px) scale(${lerp(1.06, 1, inP) * lerp(1, 0.94, outP)})`,
                  filter: `blur(${(1 - inP) * 8 + outP * 8}px)`,
                }}
              >
                {item.screen && CLIPS[item.screen] ? <ClipScreen frames={CLIPS[item.screen]} local={local} /> : <SocialScreen item={item} local={local} />}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ---------- thanks ring ---------- */
const SceneThanks = ({ t }) => {
  const o = windowed(t, OUTRO + 0.1, OUTRO + 3.8, 0.5);
  if (o <= 0) return null;
  const open = easeOut(prog(t, OUTRO + 0.2, OUTRO + 1.4));
  const spin = t * 8;
  return (
    <div className="reel-scene" style={{ opacity: o }}>
      <div className="reel-ring">
        {ITEMS.map((p, i) => {
          const a = ((i / ITEMS.length) * 360 + spin) * (Math.PI / 180);
          const r = 340 * open;
          return (
            <span
              key={p.project}
              className="reel-ring__logo"
              style={{ opacity: open, transform: `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r}px) scale(${lerp(0.4, 1, open)})` }}
            >
              {p.logo ? <img src={p.logo} alt="" /> : null}
            </span>
          );
        })}
        <Heart className="reel-ring__heart" style={{ transform: `scale(${1 + Math.sin(t * 6) * 0.06})` }} />
      </div>
    </div>
  );
};

/* ---------- 2027… μήπως ήρθε η δική σου ώρα; ---------- */
const TICKS = Array.from({ length: 60 }, (_, i) => i);
const SceneOutro = ({ t }) => {
  const s = FINAL;
  const o = prog(t, s - 0.1, s + 0.5);
  if (o <= 0) return null;
  const clockIn = backOut(prog(t, s + 1.3, s + 2.1));
  const ticks = prog(t, s + 1.4, s + 2.4);
  // The hand sweeps up to twelve and settles: it's time.
  const sweep = easeInOut(prog(t, s + 1.6, s + 3.4));
  const tick = Math.sin(prog(t, s + 3.4, s + 3.8) * Math.PI) * 6;
  const hand = lerp(-210, 0, sweep) + tick;
  const site = easeOut(prog(t, s + 3.6, s + 4.2));
  return (
    <div className="reel-scene reel-outro" style={{ opacity: o }}>
      <Year t={t} from={2026} to={2027} at={s + 0.4} size={230} />
      <div className="reel-clock" style={{ opacity: clamp(clockIn), transform: `scale(${lerp(0.7, 1, clamp(clockIn))})` }}>
        <svg viewBox="-300 -300 600 600">
          <circle r="285" className="reel-clock__face" />
          {TICKS.map((i) => (
            <line
              key={i}
              x1="0"
              x2="0"
              y1={-262}
              y2={i % 5 === 0 ? -228 : -246}
              className={i % 5 === 0 ? 'reel-clock__tick is-hour' : 'reel-clock__tick'}
              transform={`rotate(${i * 6})`}
              style={{ opacity: i / 60 <= ticks ? 1 : 0 }}
            />
          ))}
          <g transform={`rotate(${hand})`}>
            <line x1="0" y1="30" x2="0" y2="-215" className="reel-clock__hand" />
            <circle cy="-215" r="12" className="reel-clock__tip" />
          </g>
          <circle r="16" className="reel-clock__pin" />
        </svg>
        <img src={LOGO_URL} alt="" className="reel-clock__logo" />
      </div>
      <div className="reel-site" style={{ opacity: site, transform: `translateY(${(1 - site) * 20}px)` }}>
        {REEL_2026.site}
      </div>
    </div>
  );
};

const Reel2026 = ({ t }) => {
  const cue = CUES.find((c) => t >= c.start && t < c.end);
  return (
    <div className="reel" style={{ '--gx': `${50 + Math.sin(t * 0.3) * 25}%`, '--gy': `${28 + Math.cos(t * 0.25) * 10}%` }}>
      <div className="reel__bg" />
      <div className="reel__dots" style={{ backgroundPosition: `0 ${-t * 12}px` }} />
      <SceneIntro t={t} />
      <SceneProjects t={t} />
      <SceneThanks t={t} />
      <SceneOutro t={t} />
      {cue ? <Subtitle t={t} cue={cue} /> : null}
    </div>
  );
};

export default Reel2026;
