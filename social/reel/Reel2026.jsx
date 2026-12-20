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

// Sound cues for export-reel.mjs (synthesized by reel/sfx.py), timed to the animation.
export const REEL_SFX = [
  { t: 1.3, kind: 'chime' }, // 2025 → 2026
  ...ITEMS.map((_, i) => ({ t: 3.4 + i * 0.07, kind: 'tick', pitch: 1 + i * 0.05 })), // logos pop in
  { t: INTRO_END - 0.45, kind: 'whoosh' }, // the phone rises
  ...ITEMS.slice(1).flatMap((_, k) => {
    const s = projectStart(k + 1);
    return [
      { t: s - SWAP / 2 - 0.1, kind: 'whoosh' },
      { t: s + SWAP / 2 - 0.12, kind: 'pop', pitch: 1 + (k % 3) * 0.06 },
    ];
  }),
  { t: OUTRO + 0.05, kind: 'whoosh' },
  { t: OUTRO + 0.6, kind: 'bell' }, // thank-you heart
  { t: FINAL - 0.1, kind: 'whoosh' },
  { t: FINAL + 0.55, kind: 'chime', pitch: 1.12 }, // 2026 → 2027
  { t: FINAL + 1.4, kind: 'pop', pitch: 1.35 }, // the empty "?" place
  { t: FINAL + 3.05, kind: 'pop', pitch: 1.5, gain: 0.8 }, // www.ubd.gr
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

// How present project i is: 0 → 1 while it comes in, 1 → 0 while it leaves.
const presence = (t, i) => {
  const s = projectStart(i);
  const inP = i === 0 ? 1 : easeInOut(prog(t, s - SWAP / 2, s + SWAP / 2));
  const outP = i === ITEMS.length - 1 ? 0 : easeInOut(prog(t, s + P - SWAP / 2, s + P + SWAP / 2));
  return { inP, outP, on: t > s - SWAP / 2 && t < s + P + SWAP / 2 };
};

// Continuous position along the projects: 0 at the first, 1 at the second… smooth through each swap.
const cursorAt = (t) => {
  const raw = (t - INTRO_END) / P;
  const i = clamp(Math.floor(raw), 0, ITEMS.length - 1);
  const s = projectStart(i);
  return i + easeInOut(prog(t, s + P - SWAP / 2, s + P + SWAP / 2)) * (i < ITEMS.length - 1 ? 1 : 0);
};

/* ---------- the strip of logos: first → last ---------- */
const STEP = 150;
const Filmstrip = ({ cursor, extra = false, extraIn = 0, extraPulse = 0 }) => {
  const count = ITEMS.length + (extra ? 1 : 0);
  return (
    <div className="reel-strip">
      <div className="reel-strip__track" style={{ transform: `translateX(${-cursor * STEP}px)` }}>
        <span className="reel-strip__line" style={{ width: (count - 1) * STEP }} />
        <span className="reel-strip__line is-fill" style={{ width: clamp(cursor, 0, count - 1) * STEP }} />
        {ITEMS.map((item, k) => {
          const d = Math.abs(k - cursor);
          const near = clamp(1 - d);
          const past = k <= cursor + 0.5;
          return (
            <span
              key={item.project}
              className="reel-strip__logo"
              style={{
                left: k * STEP,
                transform: `translate(-50%, -50%) scale(${lerp(0.62, 1.35, near)})`,
                opacity: past ? 1 : lerp(0.5, 1, near),
                zIndex: Math.round(near * 10),
                boxShadow: `0 0 0 ${lerp(3, 6, near)}px rgba(0, 151, 178, ${lerp(0.18, 0.45, near)}), 0 ${lerp(8, 24, near)}px ${lerp(20, 50, near)}px rgba(13, 34, 55, ${lerp(0.08, 0.2, near)})`,
              }}
            >
              {item.logo ? <img src={item.logo} alt={item.name} /> : null}
            </span>
          );
        })}
        {extra ? (
          <span
            className="reel-strip__logo reel-strip__next"
            style={{
              left: ITEMS.length * STEP,
              opacity: extraIn,
              transform: `translate(-50%, -50%) scale(${lerp(0.6, 1.5, clamp(1 - Math.abs(ITEMS.length - cursor))) * (1 + extraPulse * 0.05)})`,
            }}
          >
            <span className="reel-strip__ring" style={{ transform: `scale(${1 + extraPulse * 0.35})`, opacity: 1 - extraPulse }} />
            ?
          </span>
        ) : null}
      </div>
    </div>
  );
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
// Above the site, a quiet band in its own top colour (stretched and blurred), where the island sits.
const ClipScreen = ({ frames, local }) => {
  const f = clamp(Math.round(local * CLIP_FPS), 0, frames.length - 1);
  return (
    <>
      <span className="reel-screen__bar" style={{ backgroundImage: `url(${frames[f]})` }} />
      <img className="reel-screen__clip" src={frames[f]} alt="" />
    </>
  );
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
  const phoneIn = easeOut(prog(t, INTRO_END - 0.4, INTRO_END + 0.5));

  return (
    <div className="reel-scene reel-projects" style={{ opacity: o }}>
      <Filmstrip cursor={cursorAt(t)} />

      <div className="reel-phone" style={{ transform: `translateY(${(1 - phoneIn) * 240}px)` }}>
        <span className="reel-phone__btn is-action" />
        <span className="reel-phone__btn is-up" />
        <span className="reel-phone__btn is-down" />
        <span className="reel-phone__btn is-power" />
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
                  zIndex: i,
                  // Swipe: the next site slides in from the right as the strip moves.
                  transform: `translateX(${((1 - inP) - outP) * 104}%)`,
                }}
              >
                {item.screen && CLIPS[item.screen] ? <ClipScreen frames={CLIPS[item.screen]} local={local} /> : <SocialScreen item={item} local={local} />}
              </div>
            );
          })}
          <span className="reel-phone__island" />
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
// The strip comes back, runs past the last client to an empty 14th place: the next one.
const SceneOutro = ({ t }) => {
  const s = FINAL;
  const o = prog(t, s - 0.2, s + 0.5);
  if (o <= 0) return null;
  const run = easeInOut(prog(t, s + 0.2, s + 2.4));
  const cursor = lerp(ITEMS.length - 4, ITEMS.length, run);
  const extraIn = easeOut(prog(t, s + 1.2, s + 2.0));
  const pulse = (((t - (s + 2.4)) % 1.2) + 1.2) % 1.2 / 1.2;
  const logo = easeOut(prog(t, s + 0.1, s + 0.8));
  const site = easeOut(prog(t, s + 3.0, s + 3.6));
  return (
    <div className="reel-scene reel-outro" style={{ opacity: o }}>
      <img src={LOGO_URL} alt="" className="reel-logo" style={{ opacity: logo, transform: `translateY(${(1 - logo) * -20}px)` }} />
      <Year t={t} from={2026} to={2027} at={s + 0.5} size={250} />
      <div className="reel-outro__strip">
        <Filmstrip cursor={cursor} extra extraIn={extraIn} extraPulse={t > s + 2.4 ? pulse : 0} />
      </div>
      <div className="reel-site" style={{ opacity: site, transform: `translateY(${(1 - site) * 20}px) scale(${1 + Math.sin(Math.max(0, t - s - 3.6) * 4) * 0.02})` }}>
        {REEL_2026.site}
      </div>
    </div>
  );
};

/* ---------- cover: title, an iPhone with a site, every client's logo around it ---------- */
export const ReelCover = () => {
  const frames = CLIPS.eprepe || Object.values(CLIPS)[0];
  return (
    <div className="reel reel-cover" style={{ '--gx': '50%', '--gy': '30%' }}>
      <div className="reel__bg" />
      <div className="reel__dots" />
      <img src={LOGO_URL} alt="" className="reel-cover__logo" />
      <h1 className="reel-cover__title">
        <span>Τι φτιάξαμε</span>
        <span>
          το <strong>2026</strong>
        </span>
      </h1>
      <div className="reel-cover__stage">
        {ITEMS.map((p, i) => {
          // six on each side, on an arc around the phone
          const side = i % 2 ? 1 : -1;
          const k = Math.floor(i / 2);
          const a = ((-60 + k * 24) * Math.PI) / 180;
          return (
            <span
              key={p.project}
              className="reel-cover__logo-dot"
              style={{ transform: `translate(${side * Math.cos(a) * 415}px, ${Math.sin(a) * 345}px) scale(${1 - Math.abs(k - 2.5) * 0.06})` }}
            >
              {p.logo ? <img src={p.logo} alt="" /> : null}
            </span>
          );
        })}
        <div className="reel-phone reel-cover__phone">
          <span className="reel-phone__btn is-action" />
          <span className="reel-phone__btn is-up" />
          <span className="reel-phone__btn is-down" />
          <span className="reel-phone__btn is-power" />
          <div className="reel-phone__screen">
            <div className="reel-screen">{frames ? <ClipScreen frames={frames} local={0.2} /> : null}</div>
            <span className="reel-phone__island" />
          </div>
        </div>
      </div>
      <div className="reel-site reel-cover__site">{REEL_2026.site}</div>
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
