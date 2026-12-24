import React from 'react';
import { LOGO_URL } from './Reel2026';

// Christmas story 1080×1920: a tree made of string lights that wind up a slowly
// turning cone, a star on top, snow. Pure function of `t` (seconds).

export const XMAS_FPS = 30;
export const XMAS_DURATION = 10;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const easeOut = (x) => 1 - (1 - x) ** 3;
const backOut = (x) => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;
// deterministic pseudo-random in [0, 1)
const rnd = (i, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/* ---------- timeline ---------- */
const DRAW = [0.4, 3.1]; // lights climb the tree
const STAR = 3.15;
const TITLE = 3.7;
const WISH = 4.9;
const SIGN = 5.7;

/* ---------- tree geometry ---------- */
const CX = 540;
const TOP = 300; // apex
const BASE = 1000;
const R = 320; // radius at the base
const TILT = 0.2; // how much of the depth shows as height (camera slightly above)

const STRANDS = [
  { turns: 6.2, offset: 0, count: 120, colors: ['#ffe6a8', '#fff4d6'] }, // warm white
  { turns: 6.2, offset: Math.PI, count: 120, colors: ['#ffc83d', '#ff4d5e', '#ffb02e'] }, // gold & red
];

const BULBS = STRANDS.flatMap((strand, si) =>
  Array.from({ length: strand.count }, (_, i) => {
    const s = (i + 0.5) / strand.count; // 0 bottom → 1 top
    return { si, i, s, strand, color: strand.colors[i % strand.colors.length], seed: si * 1000 + i };
  })
);

const project = (s, angle) => {
  const r = R * (1 - s) ** 1.04;
  const x = CX + r * Math.cos(angle);
  const z = Math.sin(angle); // -1 back … 1 front
  const y = BASE - s * (BASE - TOP) + r * z * TILT;
  return { x, y, z };
};

const Tree = ({ t }) => {
  const spin = t * 0.38;
  const reveal = easeOut(prog(t, DRAW[0], DRAW[1]) ** 0.9);
  const bulbs = BULBS.map((b) => {
    const angle = b.s * b.strand.turns * Math.PI * 2 + b.strand.offset + spin;
    const p = project(b.s, angle);
    const born = clamp((reveal - b.s) * 14 + 1, 0, 1) * (reveal > 0 ? 1 : 0);
    const twinkle = 0.72 + 0.28 * Math.sin(t * (2.2 + rnd(b.seed) * 3.5) + rnd(b.seed, 1) * 6.28);
    const depth = (p.z + 1) / 2; // 0 back … 1 front
    return { ...b, ...p, born, twinkle, depth };
  }).sort((a, b) => a.z - b.z);

  // the wire: thin line through the lit part of each strand
  const wires = STRANDS.map((strand) => {
    const pts = [];
    for (let k = 0; k <= 520; k += 1) {
      const s = k / 520;
      if (s > reveal) break;
      const angle = s * strand.turns * Math.PI * 2 + strand.offset + spin;
      const p = project(s, angle);
      pts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
    }
    return pts.join(' ');
  });

  return (
    <svg className="xmas__tree" viewBox="0 0 1080 1920" width="1080" height="1920">
      <defs>
        <radialGradient id="xmas-glow">
          <stop offset="0" stopColor="#fff" stopOpacity="1" />
          <stop offset="0.25" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <filter id="xmas-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      {wires.map((pts, k) => (
        <polyline key={k} points={pts} fill="none" stroke="rgba(255, 226, 160, .22)" strokeWidth="1.6" />
      ))}
      {/* soft halo of every light, blurred together */}
      <g filter="url(#xmas-soft)">
        {bulbs.map((b) =>
          b.born > 0 ? (
            <circle key={`h${b.seed}`} cx={b.x} cy={b.y} r={(9 + 9 * b.depth) * b.born} fill={b.color} opacity={(0.22 + 0.5 * b.depth) * b.twinkle} />
          ) : null
        )}
      </g>
      {bulbs.map((b) =>
        b.born > 0 ? (
          <g key={b.seed} opacity={(0.35 + 0.65 * b.depth) * (0.6 + 0.4 * b.twinkle)}>
            <circle cx={b.x} cy={b.y} r={(3.2 + 3.6 * b.depth) * backOut(b.born)} fill={b.color} />
            <circle cx={b.x} cy={b.y} r={(1.3 + 1.6 * b.depth) * b.born} fill="#fffaf0" />
          </g>
        ) : null
      )}
    </svg>
  );
};

/* ---------- star ---------- */
const starPath = (r1, r2) => {
  const pts = [];
  for (let k = 0; k < 10; k += 1) {
    const r = k % 2 ? r2 : r1;
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    pts.push(`${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`);
  }
  return `M${pts.join('L')}Z`;
};

const Star = ({ t }) => {
  const p = prog(t, STAR, STAR + 0.7);
  if (p <= 0) return null;
  const scale = backOut(p);
  const burst = prog(t, STAR, STAR + 1.1);
  const shimmer = 1 + 0.06 * Math.sin(t * 3.1);
  return (
    <svg className="xmas__star" viewBox="-200 -200 400 400" width="400" height="400" style={{ left: CX - 200, top: TOP - 238 }}>
      <defs>
        <radialGradient id="xmas-star-glow">
          <stop offset="0" stopColor="#ffe9a6" stopOpacity="0.9" />
          <stop offset="0.35" stopColor="#ffc94d" stopOpacity="0.28" />
          <stop offset="1" stopColor="#ffc94d" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="xmas-star-fill" x1="0" y1="-1" x2="0" y2="1">
          <stop offset="0" stopColor="#fff6cf" />
          <stop offset="0.55" stopColor="#ffd45e" />
          <stop offset="1" stopColor="#e6a019" />
        </linearGradient>
      </defs>
      <circle r={190 * scale * shimmer} fill="url(#xmas-star-glow)" />
      {/* rays of light that flash out once */}
      {Array.from({ length: 12 }, (_, k) => {
        const a = (k * Math.PI) / 6 + 0.26;
        const len = 60 + 110 * easeOut(burst);
        return (
          <line key={k} x1={Math.cos(a) * 52} y1={Math.sin(a) * 52} x2={Math.cos(a) * len} y2={Math.sin(a) * len}
            stroke="#fff1c2" strokeWidth="3" strokeLinecap="round" opacity={(1 - burst) * 0.9} />
        );
      })}
      <g transform={`scale(${scale}) rotate(${(1 - p) * -40})`}>
        <path d={starPath(54, 23)} fill="url(#xmas-star-fill)" stroke="#fff4d0" strokeWidth="2" strokeLinejoin="round" />
        <path d={starPath(22, 9)} fill="#fffdf4" opacity="0.8" />
      </g>
    </svg>
  );
};

/* ---------- snow ---------- */
const FLAKES = Array.from({ length: 170 }, (_, i) => ({
  x: rnd(i, 2) * 1080,
  y0: rnd(i, 3) * 2000,
  speed: 40 + rnd(i, 4) * 90,
  size: 1.6 + rnd(i, 5) ** 2 * 6,
  sway: 10 + rnd(i, 6) * 26,
  phase: rnd(i, 7) * 6.28,
}));

const Snow = ({ t }) => (
  <svg className="xmas__snow" viewBox="0 0 1080 1920" width="1080" height="1920">
    {FLAKES.map((f, i) => {
      const y = ((f.y0 + f.speed * t) % 2000) - 40;
      const x = f.x + Math.sin(t * 0.9 + f.phase) * f.sway;
      return <circle key={i} cx={x} cy={y} r={f.size} fill="#fff" opacity={0.25 + (f.size / 7.6) * 0.6} />;
    })}
  </svg>
);

/* ---------- story ---------- */
const Words = ({ t, text, start }) =>
  text.split(' ').map((word, k) => {
    const p = easeOut(prog(t - start - k * 0.14, 0, 0.55));
    return (
      <span key={k} style={{ opacity: p, transform: `translateY(${(1 - p) * 40}px)`, filter: `blur(${(1 - p) * 8}px)` }}>
        {word}
      </span>
    );
  });

export const XMAS_SFX = [
  // a little glockenspiel run as the lights climb the tree
  ...[0, 2, 4, 7, 9, 12, 14, 16, 19, 21].map((semi, k) => ({
    t: DRAW[0] + 0.1 + k * ((DRAW[1] - DRAW[0] - 0.2) / 10),
    kind: 'glock',
    pitch: 2 ** (semi / 12) * 0.75,
    gain: 0.55 + k * 0.03,
  })),
  { t: STAR - 0.05, kind: 'bell', pitch: 1.33 },
  { t: STAR, kind: 'jingle' },
  { t: TITLE - 0.1, kind: 'chime', pitch: 1, gain: 0.5 },
  { t: SIGN + 0.1, kind: 'jingle', gain: 0.55 },
];

export const xmasImages = () => [LOGO_URL];

export default function XmasStory({ t }) {
  const bg = easeOut(prog(t, 0, 0.8));
  const wish = easeOut(prog(t, WISH, WISH + 0.8));
  const sign = easeOut(prog(t, SIGN, SIGN + 0.7));
  const glow = 0.55 + 0.45 * easeOut(prog(t, DRAW[0], STAR + 0.4));
  return (
    <div className="xmas">
      <div className="xmas__bg" style={{ opacity: bg }} />
      <div className="xmas__aura" style={{ opacity: glow }} />
      <Snow t={t} />
      <Tree t={t} />
      <Star t={t} />
      <div className="xmas__drift" />
      <div className="xmas__text">
        <h1 className="xmas__title">
          <span className="xmas__line"><Words t={t} text="Καλά" start={TITLE} /></span>
          <span className="xmas__line xmas__gold"><Words t={t} text="Χριστούγεννα!" start={TITLE + 0.2} /></span>
        </h1>
        <p className="xmas__wish" style={{ opacity: wish, transform: `translateY(${(1 - wish) * 24}px)` }}>
          Σας ευχόμαστε υγεία, αγάπη<br />και ένα δημιουργικό 2027!
        </p>
        <div className="xmas__sign" style={{ opacity: sign, transform: `translateY(${(1 - sign) * 18}px)` }}>
          <span className="xmas__rule" />
          <span>με αγάπη, η ομάδα της UBD</span>
          <span className="xmas__rule" />
        </div>
        <img src={LOGO_URL} alt="" className="xmas__logo" style={{ opacity: sign }} />
      </div>
    </div>
  );
}
