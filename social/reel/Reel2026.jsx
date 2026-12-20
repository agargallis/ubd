import React from 'react';
import { Instagram, Heart, Play, HeartHandshake } from 'lucide-react';
import { PROJECTS } from '@/components/About';
import { REEL_2026 } from '../content/reel-2026';
import koulisBarbers from '../assets/projects/koulis-barbers.jpg';
import koulisCalendar from '../assets/projects/koulis-calendar.jpg';

// Everything is a pure function of the time `t` (seconds), so any frame renders on its own.

export const LOGO_URL = 'https://i.imgur.com/I7mGxrV.png';

const CAPTURES = Object.fromEntries(
  Object.entries(import.meta.glob('../assets/reel/*.jpg', { eager: true, import: 'default' })).map(([file, url]) => [
    file.split('/').pop().replace(/\.jpg$/, ''),
    url,
  ])
);
const SCREENS = { ...Object.fromEntries(Object.entries(CAPTURES).map(([k, v]) => [k, [v]])), koulis: [koulisBarbers, koulisCalendar] };

const byTitle = (title) => PROJECTS.find((p) => p.title === title);
const ITEMS = REEL_2026.projects.map((p) => ({ ...p, logo: byTitle(p.project)?.image }));

/* ---------- timeline ---------- */
const INTRO_END = 5.0;
const P = REEL_2026.perProject;
const OUTRO = INTRO_END + ITEMS.length * P;
const projectStart = (i) => INTRO_END + i * P;
export const REEL_DURATION = Math.ceil(OUTRO + 8);

const CUES = [
  ...REEL_2026.intro,
  ...ITEMS.map((p, i) => ({ start: projectStart(i) + 0.15, end: projectStart(i) + P - 0.05, text: p.text, accent: p.accent })),
  ...REEL_2026.outro.map((c) => ({ start: OUTRO + c.after, end: OUTRO + c.after + c.length, text: c.text, accent: c.accent })),
];

// Natural sizes, filled while the images preload, so a screen never scrolls past its end.
const SIZES = {};
export const registerSize = (src, w, h) => {
  SIZES[src] = [w, h];
};
const SCREEN_W = 428;
const SCREEN_H = 888;
const maxScroll = (srcs) =>
  Math.max(0, srcs.reduce((sum, src) => sum + (SIZES[src] ? (SIZES[src][1] * SCREEN_W) / SIZES[src][0] : 0), 0) - SCREEN_H);

export const reelImages = () => [LOGO_URL, ...Object.values(SCREENS).flat(), ...ITEMS.map((p) => p.logo).filter(Boolean)];

/* ---------- helpers ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const easeOut = (x) => 1 - (1 - x) ** 3;
const easeInOut = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const backOut = (x) => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2;
const lerp = (a, b, x) => a + (b - a) * x;
const windowed = (t, a, b, fade = 0.35) => Math.min(prog(t, a, a + fade), 1 - prog(t, b - fade, b));
const pad = (n) => String(n).padStart(2, '0');

/* ---------- subtitles ---------- */
const Subtitle = ({ t, cue }) => {
  const words = cue.text.split(' ');
  const span = Math.min((cue.end - cue.start) * 0.5, words.length * 0.13);
  const per = span / words.length;
  const out = 1 - prog(t, cue.end - 0.2, cue.end);
  return (
    <div className="reel-sub" style={{ opacity: out }}>
      {words.map((w, i) => {
        const at = cue.start + i * per;
        const p = easeOut(prog(t, at, at + 0.2));
        return (
          <span
            key={i}
            className={`reel-sub__w${cue.accent?.includes(w) ? ' is-accent' : ''}`}
            style={{ opacity: p, transform: `translateY(${(1 - p) * 24}px)` }}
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
  const o = windowed(t, 0, INTRO_END + 0.1);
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
const SiteScreen = ({ srcs, scroll }) => (
  <div className="reel-screen__site" style={{ transform: `translateY(${-scroll}px)` }}>
    {srcs.map((src) => (
      <img key={src} src={src} alt="" />
    ))}
  </div>
);

const TILE_TONES = ['#0097b2', '#22d3ee', '#0d2237', '#5ee7f5', '#0b6f86', '#9ff3fb', '#123a5c', '#38bdf8', '#0e7490'];
const SocialScreen = ({ item, local }) => (
  <div className="reel-screen__social" style={{ transform: `translateY(${-easeInOut(prog(local, 0.6, P)) * 160}px)` }}>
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
        const p = backOut(prog(local, 0.25 + i * 0.07, 0.6 + i * 0.07));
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
  const o = windowed(t, INTRO_END - 0.25, OUTRO + 0.3, 0.35);
  if (o <= 0) return null;
  const idx = clamp(Math.floor((t - INTRO_END) / P), 0, ITEMS.length - 1);
  const phoneIn = easeOut(prog(t, INTRO_END - 0.25, INTRO_END + 0.35));
  const fill = clamp((t - INTRO_END) / (ITEMS.length * P));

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

      <div className="reel-tags">
        {ITEMS.map((item, i) => {
          const s = projectStart(i);
          const v = windowed(t, s - 0.1, s + P + 0.1, 0.25);
          if (v <= 0) return null;
          const enter = easeOut(prog(t, s - 0.1, s + 0.3));
          return (
            <div key={item.project} className="reel-tag" style={{ opacity: v, transform: `translateY(${(1 - enter) * 26}px)` }}>
              <span className="reel-tag__logo">{item.logo ? <img src={item.logo} alt="" /> : null}</span>
              <span>
                <strong>{item.name}</strong>
                <small className={item.sponsor ? 'is-sponsor' : ''}>
                  {item.sponsor ? <HeartHandshake className="reel-tag__icon" /> : null}
                  {item.kind}
                </small>
              </span>
            </div>
          );
        })}
      </div>

      <div className="reel-phone" style={{ transform: `translateY(${(1 - phoneIn) * 220}px)` }}>
        <div className="reel-phone__screen">
          {ITEMS.map((item, i) => {
            const s = projectStart(i);
            if (t < s - 0.4 || t > s + P + 0.4) return null;
            const enter = easeInOut(prog(t, s - 0.2, s + 0.25));
            const leave = easeInOut(prog(t, s + P - 0.2, s + P + 0.25));
            const x = i === 0 ? -leave * 100 : (1 - enter) * 100 - leave * 100;
            const local = t - s;
            return (
              <div key={item.project} className="reel-screen" style={{ transform: `translateX(${x}%)` }}>
                {item.screen ? (
                  <SiteScreen srcs={SCREENS[item.screen]} scroll={easeInOut(prog(local, 0.45, P + 0.2)) * Math.min(item.scroll ?? 1150, maxScroll(SCREENS[item.screen]))} />
                ) : (
                  <SocialScreen item={item} local={local} />
                )}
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
  const o = windowed(t, OUTRO + 0.05, OUTRO + 3.5);
  if (o <= 0) return null;
  const open = easeOut(prog(t, OUTRO + 0.1, OUTRO + 1.1));
  const spin = t * 9;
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

/* ---------- 2026 → 2027 ---------- */
const SceneOutro = ({ t }) => {
  const s = OUTRO + 3.4;
  const o = prog(t, s, s + 0.4);
  if (o <= 0) return null;
  const logo = backOut(prog(t, s + 1.6, s + 2.3));
  const site = easeOut(prog(t, s + 2.2, s + 2.8));
  return (
    <div className="reel-scene" style={{ opacity: o }}>
      <Year t={t} from={2026} to={2027} at={s + 0.6} size={290} />
      <img src={LOGO_URL} alt="" className="reel-logo reel-logo--big" style={{ opacity: clamp(logo), transform: `scale(${logo})` }} />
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
