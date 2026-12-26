import React from 'react';
import { LOGO_URL } from './Reel2026';

// New Year story 1080×1920: sky lanterns over a night sea. Five carry a wish each,
// then dozens fly up and form «2027». Pure function of `t` (seconds).

export const LAN_FPS = 30;
export const LAN_DURATION = 16;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const easeOut = (x) => 1 - (1 - x) ** 3;
const easeInOut = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const rnd = (i, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const HORIZON = 1520;

/* ---------- timeline ---------- */
const WISHES = ['Υγεία', 'Αγάπη', 'Έμπνευση', 'Επιτυχία', 'Χαρά'];
const HEROES = WISHES.map((word, k) => ({
  word,
  k,
  x: [300, 770, 470, 830, 230][k],
  ignite: 0.9 + k * 1.15,
  size: [1.75, 1.6, 1.7, 1.55, 1.65][k],
}));
const FORM = 7.2; // little lanterns start flying into «2027»
const FLY = 2.4;
const TITLE = 10.6;
const WISH = 11.6;
const SIGN = 12.5;

/* ---------- «2027» as a dot matrix ---------- */
const GLYPHS = {
  2: ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  0: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  7: ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
};
const DOT = 38;
const DIGIT_GAP = 46;
const YEAR_TOP = 470;
const YEAR_W = 4 * 5 * DOT + 3 * DIGIT_GAP - DOT;
const DOTS = [];
'2027'.split('').forEach((d, di) => {
  GLYPHS[d].forEach((row, r) =>
    row.split('').forEach((c, col) => {
      if (c === '1') DOTS.push({ x: (1080 - YEAR_W) / 2 + di * (5 * DOT + DIGIT_GAP) + col * DOT, y: YEAR_TOP + r * DOT });
    })
  );
});
const FLYERS = DOTS.map((d, i) => ({
  ...d,
  i,
  sx: 80 + rnd(i, 21) * 920,
  sy: HORIZON - 20 + rnd(i, 22) * 40,
  start: FORM + rnd(i, 23) * 1.4,
}));

/* ---------- background lanterns ---------- */
const DRIFTERS = Array.from({ length: 46 }, (_, i) => ({
  i,
  x: 60 + rnd(i, 31) * 960,
  start: 1.4 + rnd(i, 32) * 14,
  speed: 50 + rnd(i, 33) * 70,
  size: 0.12 + rnd(i, 34) ** 1.6 * 0.3,
  sway: 8 + rnd(i, 35) * 18,
}));

/* ---------- one lantern (unit width 100, origin = its open bottom) ---------- */
const Lantern = ({ x, y, s, lit, t, seed, word, alpha = 1 }) => {
  const flicker = 0.85 + 0.15 * Math.sin(t * 13 + seed * 2.1) * Math.sin(t * 7.3 + seed);
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})`} opacity={alpha}>
      <circle cy="-62" r="170" fill="url(#lan-halo)" opacity={lit * flicker} />
      <path d="M-37,0 L-50,-118 Q-50,-130 -38,-130 L38,-130 Q50,-130 50,-118 L37,0 Z" fill="#4a3a33" />
      <path d="M-37,0 L-50,-118 Q-50,-130 -38,-130 L38,-130 Q50,-130 50,-118 L37,0 Z" fill="url(#lan-paper)" opacity={lit * (0.85 + 0.15 * flicker)} />
      {[-20, 0, 20].map((rx) => (
        <line key={rx} x1={rx * 0.76} y1="0" x2={rx} y2="-130" stroke="#7a2f12" strokeWidth="1.2" opacity={0.25} />
      ))}
      {word ? (
        <text y="-56" textAnchor="middle" fontSize="22" fontWeight="700" fill="#6b230a" opacity={0.25 + 0.7 * lit} style={{ fontFamily: 'Whiz Bang, sans-serif' }}>
          {word}
        </text>
      ) : null}
      <ellipse cy="0" rx="37" ry="5" fill="#3a2418" />
      <ellipse cy="-8" rx={7 * lit * flicker} ry={13 * lit * flicker} fill="#fff4b8" />
    </g>
  );
};

const Defs = () => (
  <defs>
    <radialGradient id="lan-paper" cx="50%" cy="96%" r="95%">
      <stop offset="0" stopColor="#fff6c8" />
      <stop offset="0.3" stopColor="#ffbe55" />
      <stop offset="0.7" stopColor="#f2802c" />
      <stop offset="1" stopColor="#b5461b" />
    </radialGradient>
    <radialGradient id="lan-halo">
      <stop offset="0" stopColor="#ffb85a" stopOpacity="0.5" />
      <stop offset="0.4" stopColor="#ff9a3c" stopOpacity="0.14" />
      <stop offset="1" stopColor="#ff9a3c" stopOpacity="0" />
    </radialGradient>
    <filter id="lan-blur" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="6 14" />
    </filter>
    <clipPath id="lan-sea"><rect x="0" y={HORIZON} width="1080" height={1920 - HORIZON} /></clipPath>
  </defs>
);

const heroPos = (h, t) => {
  const a = Math.max(0, t - h.ignite - 0.35);
  return {
    x: h.x + Math.sin(a * 0.9 + h.k) * 14 * Math.min(1, a),
    y: HORIZON - 30 - 150 * a - 26 * a * a,
    s: h.size * (1 - 0.1 * Math.min(a, 5)),
  };
};

const Lanterns = ({ t }) => {
  const items = [];
  DRIFTERS.forEach((d) => {
    const a = t - d.start;
    if (a < 0) return;
    const y = HORIZON - 20 - d.speed * a;
    if (y < -60) return;
    const lit = easeOut(clamp(a / 0.5));
    const textDim = 1 - 0.6 * easeOut(prog(t, TITLE - 0.5, TITLE + 0.5));
    items.push({ key: `d${d.i}`, z: d.size, x: d.x + Math.sin(a * 0.7 + d.i) * d.sway, y, s: d.size, lit, seed: d.i, alpha: (0.55 + d.size) * textDim * clamp((y + 60) / 400) });
  });
  FLYERS.forEach((f) => {
    const p = prog(t, f.start, f.start + FLY);
    if (p <= 0) return;
    const e = easeInOut(p);
    const bob = Math.sin(t * 1.6 + f.i) * 3 * p;
    // a curved path: rises first, then glides in
    const x = f.sx + (f.x - f.sx) * easeOut(p) + Math.sin(p * Math.PI) * (rnd(f.i, 24) - 0.5) * 160;
    const y = f.sy + (f.y + 22 - f.sy) * e + bob;
    items.push({ key: `f${f.i}`, z: 0.5, x, y, s: 0.36 - 0.1 * e, lit: easeOut(clamp(p * 4)), seed: f.i + 300, alpha: 1 });
  });
  HEROES.forEach((h) => {
    if (t < h.ignite - 0.35) return;
    const { x, y, s } = heroPos(h, t);
    if (y < -300) return;
    items.push({ key: `h${h.k}`, z: 1, x, y, s, lit: easeOut(prog(t, h.ignite, h.ignite + 0.45)), seed: h.k * 9, word: h.word, alpha: easeOut(prog(t, h.ignite - 0.35, h.ignite)) });
  });
  items.sort((a, b) => a.z - b.z);
  return items.map(({ key, z, ...rest }) => <Lantern key={key} t={t} {...rest} />);
};

/* ---------- sky & sea ---------- */
const STARS = Array.from({ length: 120 }, (_, i) => ({
  x: rnd(i, 1) * 1080,
  y: rnd(i, 2) * (HORIZON - 200),
  r: 0.7 + rnd(i, 3) * 2,
  ph: rnd(i, 4) * 6.28,
}));

const Scene = ({ t }) => (
  <svg className="lan__svg" viewBox="0 0 1080 1920" width="1080" height="1920">
    <Defs />
    {STARS.map((s, i) => (
      <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={0.2 + 0.4 * (0.5 + 0.5 * Math.sin(t * 1.4 + s.ph))} />
    ))}
    {/* moon */}
    <circle cx="860" cy="340" r="120" fill="url(#lan-halo)" opacity="0.35" />
    <circle cx="860" cy="340" r="44" fill="#fff3d6" />
    <circle cx="880" cy="326" r="40" fill="#141d4a" />
    {/* far hills */}
    <path d={`M0,${HORIZON} L0,${HORIZON - 70} Q120,${HORIZON - 130} 260,${HORIZON - 60} Q330,${HORIZON - 30} 400,${HORIZON} Z`} fill="#0a0f2a" />
    <path d={`M1080,${HORIZON} L1080,${HORIZON - 95} Q930,${HORIZON - 150} 800,${HORIZON - 55} Q740,${HORIZON - 20} 680,${HORIZON} Z`} fill="#0a0f2a" />
    {/* sea */}
    <rect x="0" y={HORIZON} width="1080" height={1920 - HORIZON} fill="url(#lan-water)" />
    <linearGradient id="lan-water" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#1c2457" />
      <stop offset="1" stopColor="#060818" />
    </linearGradient>
    <g clipPath="url(#lan-sea)">
      <g transform={`translate(0 ${2 * HORIZON}) scale(1 -1)`} filter="url(#lan-blur)" opacity="0.45">
        <Lanterns t={t} />
      </g>
      {Array.from({ length: 14 }, (_, k) => {
        const y = HORIZON + 14 + k * k * 2.4;
        const w = 120 + rnd(k, 41) * 260;
        const x = (rnd(k, 42) * 1080 + t * (12 + k * 3)) % 1300 - 160;
        return <rect key={k} x={x} y={y} width={w} height={2 + k * 0.2} rx="1" fill="#ffd9a0" opacity={0.08 + 0.05 * Math.sin(t * 2 + k)} />;
      })}
    </g>
    <Lanterns t={t} />
  </svg>
);

/* ---------- sound ---------- */
// An original music-box tune (semitones from C5), one note every 0.5 s.
const TUNE = [4, 7, 12, 11, 9, 7, 4, 2, 4, 7, 9, 12, 11, 7, 9, null, 4, 7, 12, 14, 16, 14, 12, 11, 9, 11, 12, null];
export const LAN_SFX = [
  ...TUNE.flatMap((semi, k) =>
    semi === null ? [] : [{ t: 0.6 + k * 0.5, kind: 'musicbox', pitch: 2 ** (semi / 12), gain: 0.8 }]
  ),
  ...[0, 4, 8, 12, 16, 20, 24].map((k, j) => ({ t: 0.6 + k * 0.5, kind: 'musicbox', pitch: [0.5, 0.42, 0.45, 0.5, 0.5, 0.42, 0.5][j], gain: 0.5 })),
  ...HEROES.map((h) => ({ t: h.ignite, kind: 'ignite' })),
  ...[0, 4, 7, 12, 16, 19, 24].map((semi, k) => ({ t: FORM + 1.2 + k * 0.18, kind: 'glock', pitch: 2 ** (semi / 12) * 0.9, gain: 0.35 })),
  { t: TITLE - 0.05, kind: 'chime', gain: 0.55 },
  { t: SIGN, kind: 'bell', pitch: 1.2, gain: 0.5 },
];

export const lanImages = () => [LOGO_URL];

const Words = ({ t, text, start }) =>
  text.split(' ').map((word, k) => {
    const p = easeOut(prog(t - start - k * 0.18, 0, 0.7));
    return (
      <span key={k} style={{ opacity: p, transform: `translateY(${(1 - p) * 40}px)`, filter: `blur(${(1 - p) * 8}px)` }}>
        {word}
      </span>
    );
  });

export default function Lanterns2027({ t }) {
  const bg = easeOut(prog(t, 0, 0.8));
  const wish = easeOut(prog(t, WISH, WISH + 0.8));
  const sign = easeOut(prog(t, SIGN, SIGN + 0.7));
  const warm = easeOut(prog(t, FORM + 1, FORM + FLY + 1.5));
  return (
    <div className="lan">
      <div className="lan__bg" style={{ opacity: bg }} />
      <div className="lan__warm" style={{ opacity: 0.3 + 0.7 * warm }} />
      <Scene t={t} />
      <div className="lan__text">
        <h1 className="lan__title"><Words t={t} text="Καλή Χρονιά!" start={TITLE} /></h1>
        <p className="lan__wish" style={{ opacity: wish, transform: `translateY(${(1 - wish) * 22}px)` }}>
          Να είναι μια χρονιά<br />γεμάτη φως για όλους μας!
        </p>
        <div className="lan__sign" style={{ opacity: sign, transform: `translateY(${(1 - sign) * 16}px)` }}>
          <span className="lan__rule" />
          <span>η ομάδα της UBD</span>
          <span className="lan__rule" />
        </div>
        <img src={LOGO_URL} alt="" className="lan__logo" style={{ opacity: sign }} />
      </div>
    </div>
  );
}
