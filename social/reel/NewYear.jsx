import React from 'react';
import { LOGO_URL } from './Reel2026';

// New Year story 1080×1920: a browser types ubd.gr/2027, the page loads, a cursor
// clicks «Καλωσόρισε το 2027», 2026 rolls to 2027 and the window bursts into fireworks.
// Pure function of `t` (seconds).

export const NY_FPS = 30;
export const NY_DURATION = 15;
export const NY_COVER_T = 14.2;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const easeOut = (x) => 1 - (1 - x) ** 3;
const easeInOut = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const backOut = (x) => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;
const rnd = (i, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/* ---------- timeline ---------- */
const URL_TEXT = 'ubd.gr/2027';
const TYPE = [0.9, 2.5];
const ENTER = 2.7;
const LOAD = [2.9, 6.6];
const BUTTON = 6.7;
const MOVE = [7.0, 7.85];
const CLICK = 8.0;
const ROLL = [8.05, 8.65];
const BURST = 8.8;
const TITLE = 9.7;
const WISH = 10.7;
const SIGN = 11.6;

const STATUS = [
  { at: LOAD[0], text: 'Κρατάμε όλα τα ωραία του 2026…' },
  { at: 4.2, text: 'Φορτώνουμε νέες ιδέες…' },
  { at: 5.5, text: 'Σχεδόν έτοιμο…' },
];

/* ---------- fireworks ---------- */
const PALETTES = [
  ['#ffd98a', '#fff3d1'],
  ['#ff7aa8', '#ffd1e1'],
  ['#9f8cff', '#e2dcff'],
  ['#ffb35c', '#ffe7c4'],
  ['#7fe3ff', '#e0f8ff'],
];
const BURSTS = [
  { t: BURST, x: 540, y: 560, size: 1.25 },
  { t: BURST + 0.45, x: 250, y: 420, size: 0.9 },
  { t: BURST + 0.8, x: 840, y: 470, size: 0.95 },
  { t: BURST + 1.6, x: 380, y: 300, size: 0.8 },
  { t: BURST + 2.3, x: 760, y: 280, size: 0.85 },
  { t: BURST + 3.1, x: 190, y: 560, size: 0.75 },
  { t: BURST + 3.8, x: 900, y: 620, size: 0.8 },
  { t: BURST + 4.5, x: 560, y: 250, size: 0.9 },
  { t: BURST + 5.2, x: 300, y: 380, size: 0.8 },
  { t: BURST + 5.7, x: 820, y: 360, size: 0.85 },
].map((b, i) => ({ ...b, i, colors: PALETTES[i % PALETTES.length] }));

const LIFE = 2.1;
const LAUNCH = 0.55;

const particle = (b, k, n, age) => {
  const a = (k / n) * Math.PI * 2 + rnd(b.i, k) * 0.12;
  const v = 560 * b.size * (0.45 + 0.55 * rnd(b.i * 7 + k, 2));
  const d = (v * (1 - Math.exp(-2.4 * age))) / 2.4; // air drag
  return { x: b.x + Math.cos(a) * d, y: b.y + Math.sin(a) * d + 95 * age * age };
};

const Fireworks = ({ t }) => (
  <svg className="ny__fx" viewBox="0 0 1080 1920" width="1080" height="1920">
    <defs>
      <filter id="ny-soft" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="5" />
      </filter>
    </defs>
    {BURSTS.map((b) => {
      const age = t - b.t;
      if (age < -LAUNCH || age > LIFE) return null;
      if (age < 0) {
        // the rocket climbs
        const p = easeOut(1 - -age / LAUNCH);
        const y = 1900 - (1900 - b.y) * p;
        return (
          <g key={b.i}>
            <line x1={b.x} y1={y + 90} x2={b.x} y2={y} stroke={b.colors[1]} strokeWidth="3" strokeLinecap="round" opacity="0.5" />
            <circle cx={b.x} cy={y} r="4.5" fill="#fff" />
          </g>
        );
      }
      const n = 84;
      const fade = (1 - age / LIFE) ** 1.4;
      const flash = Math.max(0, 1 - age / 0.25);
      return (
        <g key={b.i} style={{ mixBlendMode: 'screen' }}>
          <g filter="url(#ny-soft)" opacity={fade * 0.8}>
            {Array.from({ length: n }, (_, k) => {
              const head = particle(b, k, n, age);
              const tail = particle(b, k, n, Math.max(0, age - 0.3));
              return <line key={k} x1={tail.x} y1={tail.y} x2={head.x} y2={head.y} stroke={b.colors[0]} strokeWidth={10 * b.size} strokeLinecap="round" />;
            })}
          </g>
          <circle cx={b.x} cy={b.y} r={170 * b.size * easeOut(clamp(age / 0.2))} fill={b.colors[1]} opacity={flash * 0.5} filter="url(#ny-soft)" />
          {Array.from({ length: n }, (_, k) => {
            const head = particle(b, k, n, age);
            const tail = particle(b, k, n, Math.max(0, age - 0.22));
            const sparkle = age > 0.9 ? 0.45 + 0.55 * Math.abs(Math.sin(t * 22 + k * 1.7)) : 1;
            const color = b.colors[k % 2];
            return (
              <g key={k} opacity={fade * sparkle}>
                <line x1={tail.x} y1={tail.y} x2={head.x} y2={head.y} stroke={color} strokeWidth={4 * b.size} strokeLinecap="round" />
                <circle cx={head.x} cy={head.y} r={4.2 * b.size} fill="#fff" />
              </g>
            );
          })}
        </g>
      );
    })}
  </svg>
);

/* ---------- background stars ---------- */
const STARS = Array.from({ length: 90 }, (_, i) => ({
  x: rnd(i, 11) * 1080,
  y: rnd(i, 12) * 1500,
  r: 0.8 + rnd(i, 13) * 2.2,
  ph: rnd(i, 14) * 6.28,
}));

const Sky = ({ t }) => (
  <svg className="ny__stars" viewBox="0 0 1080 1920" width="1080" height="1920">
    {STARS.map((s, i) => (
      <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.6 + s.ph))} />
    ))}
  </svg>
);

/* ---------- the year digits (last one rolls 6 → 7) ---------- */
const Year = ({ t, className }) => {
  const roll = easeInOut(prog(t, ROLL[0], ROLL[1]));
  const bounce = backOut(prog(t, ROLL[0], ROLL[1]));
  return (
    <div className={`ny__year ${className || ''}`}>
      <span>2</span><span>0</span><span>2</span>
      <span className="ny__roll">
        <span className="ny__roll-track" style={{ transform: `translateY(${-50 * (roll > 0.99 ? bounce : roll)}%)` }}>
          <span>6</span>
          <span className="ny__seven">7</span>
        </span>
      </span>
    </div>
  );
};

/* ---------- browser ---------- */
const Cursor = ({ t }) => {
  const m = easeInOut(prog(t, MOVE[0], MOVE[1]));
  if (t < MOVE[0] - 0.2) return null;
  const gone = prog(t, BURST - 0.05, BURST + 0.3);
  if (gone >= 1) return null;
  const x = 980 + (560 - 980) * m;
  const y = 1330 + (1158 - 1330) * m;
  const press = t > CLICK - 0.06 && t < CLICK + 0.14 ? 0.86 : 1;
  const ring = prog(t, CLICK, CLICK + 0.5);
  return (
    <>
      {ring > 0 && ring < 1 ? (
        <span className="ny__ripple" style={{ left: 560, top: 1158, transform: `translate(-50%, -50%) scale(${0.3 + ring * 1.4})`, opacity: 1 - ring }} />
      ) : null}
      <svg className="ny__cursor" width="56" height="56" viewBox="0 0 24 24" style={{ left: x - 9, top: y - 5, opacity: 1 - gone, transform: `scale(${press})` }}>
        <path d="M4 2 L4 19 L8.6 14.8 L11.6 21.4 L14.4 20.2 L11.4 13.7 L17.6 13.4 Z" fill="#0d1030" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    </>
  );
};

const Browser = ({ t }) => {
  const rise = easeOut(prog(t, 0.1, 0.9));
  const typed = Math.floor(URL_TEXT.length * prog(t, TYPE[0], TYPE[1]));
  const caret = t < ENTER && Math.floor(t * 2.4) % 2 === 0;
  const loadP = easeInOut(prog(t, LOAD[0], LOAD[1]));
  const status = [...STATUS].reverse().find((s) => t >= s.at);
  const statusIn = status ? easeOut(prog(t, status.at, status.at + 0.35)) : 0;
  const button = backOut(prog(t, BUTTON, BUTTON + 0.45));
  const press = t > CLICK - 0.06 && t < CLICK + 0.14 ? 0.95 : 1;
  const content = easeOut(prog(t, ENTER, ENTER + 0.5));
  const out = prog(t, BURST - 0.08, BURST + 0.28);
  if (out >= 1) return null;
  return (
    <div
      className="ny__browser"
      style={{
        opacity: rise * (1 - out) ** 3,
        transform: `translate(-50%, ${(1 - rise) * 120}px) scale(${1 + out * 0.25})`,
        filter: out > 0 ? `blur(${out * 10}px)` : undefined,
        boxShadow: out > 0 ? 'none' : undefined,
      }}
    >
      <div className="ny__chrome">
        <span className="ny__dots"><i /><i /><i /></span>
        <div className="ny__url">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
          <span>{URL_TEXT.slice(0, typed)}</span>
          <span className="ny__caret" style={{ opacity: caret ? 1 : 0 }} />
        </div>
      </div>
      <div className="ny__load-line" style={{ width: `${loadP * 100}%`, opacity: t < LOAD[1] + 0.3 ? 1 : 0 }} />
      <div className="ny__page" style={{ opacity: content }}>
        <p className="ny__kicker">Η UBD φορτώνει</p>
        <Year t={t} />
        <div className="ny__bar"><span style={{ width: `${loadP * 100}%` }} /></div>
        <div className="ny__status">
          <span style={{ opacity: t < BUTTON ? statusIn : 0, transform: `translateY(${(1 - statusIn) * 12}px)` }}>{status?.text}</span>
          <b>{Math.round(loadP * 100)}%</b>
        </div>
        <div className="ny__btn" style={{ opacity: clamp(button), transform: `scale(${(0.6 + 0.4 * button) * press})` }}>
          Καλωσόρισε το 2027 →
        </div>
      </div>
    </div>
  );
};

/* ---------- final scene ---------- */
const Words = ({ t, text, start }) =>
  text.split(' ').map((word, k) => {
    const p = easeOut(prog(t - start - k * 0.16, 0, 0.6));
    return (
      <span key={k} style={{ opacity: p, transform: `translateY(${(1 - p) * 44}px) scale(${0.9 + 0.1 * p})`, filter: `blur(${(1 - p) * 8}px)` }}>
        {word}
      </span>
    );
  });

export const NY_SFX = [
  ...URL_TEXT.split('').map((_, k) => ({
    t: TYPE[0] + (k / URL_TEXT.length) * (TYPE[1] - TYPE[0]),
    kind: 'tick',
    pitch: 1.6 + rnd(k, 9) * 0.5,
    gain: 0.7,
  })),
  { t: ENTER, kind: 'pop', pitch: 0.9 },
  ...STATUS.map((s, k) => ({ t: s.at + 0.05, kind: 'tick', pitch: 1 + k * 0.2 })),
  { t: LOAD[1] - 0.05, kind: 'chime', pitch: 1.2, gain: 0.45 },
  { t: BUTTON, kind: 'pop', pitch: 1.2 },
  { t: CLICK, kind: 'click' },
  { t: ROLL[0], kind: 'whoosh' },
  ...BURSTS.map((b, k) => ({ t: b.t, kind: 'firework', gain: k === 0 ? 1 : 0.55 + rnd(k, 3) * 0.25 })),
  { t: TITLE - 0.05, kind: 'jingle', gain: 0.7 },
  { t: SIGN, kind: 'chime', pitch: 1.33, gain: 0.55 },
];

export const nyImages = () => [LOGO_URL];

export default function NewYear({ t }) {
  const bg = easeOut(prog(t, 0, 0.6));
  const final = easeOut(prog(t, BURST + 0.15, BURST + 0.9));
  const wish = easeOut(prog(t, WISH, WISH + 0.8));
  const sign = easeOut(prog(t, SIGN, SIGN + 0.7));
  const flash = Math.max(0, 1 - Math.abs(t - BURST) / 0.22);
  return (
    <div className="ny">
      <div className="ny__bg" style={{ opacity: bg }} />
      <Sky t={t} />
      <div className="ny__glow" style={{ opacity: 0.45 + 0.55 * final }} />
      <Fireworks t={t} />
      <Browser t={t} />
      <Cursor t={t} />
      <div className="ny__final">
        <div style={{ opacity: final, transform: `scale(${0.7 + 0.3 * backOut(prog(t, BURST + 0.15, BURST + 0.9))})` }}>
          <Year t={t} className="ny__year--big" />
        </div>
        <h1 className="ny__title"><Words t={t} text="Καλή Χρονιά!" start={TITLE} /></h1>
        <p className="ny__wish" style={{ opacity: wish, transform: `translateY(${(1 - wish) * 24}px)` }}>
          Υγεία, έμπνευση και<br />πολλά νέα projects μαζί!
        </p>
        <div className="ny__sign" style={{ opacity: sign, transform: `translateY(${(1 - sign) * 18}px)` }}>
          <span className="ny__rule" />
          <span>η ομάδα της UBD</span>
          <span className="ny__rule" />
        </div>
        <img src={LOGO_URL} alt="" className="ny__logo" style={{ opacity: sign }} />
      </div>
      <div className="ny__flash" style={{ opacity: flash * 0.55 }} />
    </div>
  );
}
