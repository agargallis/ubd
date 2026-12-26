import React from 'react';
import { LOGO_URL } from './Reel2026';

// New Year story 1080×1920, same spirit as the Christmas one: a big «2027» of
// marquee bulbs that a spark writes out, a flash, falling streamers, the wish.
// Pure function of `t` (seconds).

export const MQ_FPS = 30;
export const MQ_DURATION = 10;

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
const WRITE = [0.6, 3.0];
const FLASH = 3.15;
const TITLE = 3.7;
const WISH = 4.8;
const SIGN = 5.6;

/* ---------- digits as polylines (box 170×290) ---------- */
const arc = (cx, cy, rx, ry, a0, a1, n = 28) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  });
const GLYPHS = {
  2: [...arc(85, 85, 70, 70, 165, 360 + 30), [18, 275], [162, 275]],
  0: arc(85, 145, 72, 130, -90, 270, 48),
  7: [[12, 15], [160, 15], [62, 280]],
};
const DIGIT_W = 170;
const DIGIT_GAP = 44;
const SCALE = 1.12;
const ORIGIN_X = (1080 - (4 * DIGIT_W + 3 * DIGIT_GAP) * SCALE) / 2;
const ORIGIN_Y = 470;

// walk each digit's polyline and drop a bulb every STEP px
const STEP = 25;
const BULBS = [];
const WIRES = [];
let total = 0;
'2027'.split('').forEach((d, di) => {
  const pts = GLYPHS[d].map(([x, y]) => [ORIGIN_X + (di * (DIGIT_W + DIGIT_GAP) + x) * SCALE, ORIGIN_Y + y * SCALE]);
  const segs = [];
  let len = 0;
  for (let i = 1; i < pts.length; i += 1) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    segs.push({ a: pts[i - 1], b: pts[i], l, at: len });
    len += l;
  }
  WIRES.push({ pts, start: total, len });
  for (let s = 0; s <= len; s += STEP) {
    const seg = segs.find((g) => s <= g.at + g.l) || segs[segs.length - 1];
    const k = (s - seg.at) / seg.l;
    BULBS.push({ x: seg.a[0] + (seg.b[0] - seg.a[0]) * k, y: seg.a[1] + (seg.b[1] - seg.a[1]) * k, at: total + s, i: BULBS.length });
  }
  total += len;
});
const TOTAL = total;

const pointAt = (dist) => {
  const w = WIRES.find((x) => dist <= x.start + x.len) || WIRES[WIRES.length - 1];
  let s = dist - w.start;
  for (let i = 1; i < w.pts.length; i += 1) {
    const [a, b] = [w.pts[i - 1], w.pts[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (s <= l) return [a[0] + ((b[0] - a[0]) * s) / l, a[1] + ((b[1] - a[1]) * s) / l];
    s -= l;
  }
  return w.pts[w.pts.length - 1];
};

const Sign = ({ t }) => {
  const head = TOTAL * easeInOut(prog(t, WRITE[0], WRITE[1]));
  const flash = Math.max(0, 1 - Math.abs(t - FLASH) / 0.35);
  const after = t > FLASH + 0.4;
  const spark = t > WRITE[0] && t < WRITE[1] + 0.1 ? pointAt(Math.min(head, TOTAL - 0.1)) : null;
  return (
    <svg className="mq__svg" viewBox="0 0 1080 1920" width="1080" height="1920">
      <defs>
        <filter id="mq-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9" /></filter>
        <radialGradient id="mq-spark">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.3" stopColor="#ffe9b8" stopOpacity="0.8" />
          <stop offset="1" stopColor="#ffd27a" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* the wire */}
      {WIRES.map((w, k) => {
        const drawn = clamp((head - w.start) / w.len);
        if (drawn <= 0) return null;
        const n = Math.max(2, Math.ceil(w.pts.length * drawn));
        const pts = w.pts.slice(0, n);
        return <polyline key={k} points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="rgba(243, 217, 164, .28)" strokeWidth="2.5" strokeLinejoin="round" />;
      })}
      {/* glow of the lit bulbs */}
      <g filter="url(#mq-glow)">
        {BULBS.map((b) => {
          const on = clamp((head - b.at) / 40);
          if (on <= 0) return null;
          const chase = after ? 0.55 + 0.45 * (Math.floor(t * 6 - b.i / 3) % 3 === 0 ? 1 : 0.35) : 1;
          return <circle key={b.i} cx={b.x} cy={b.y} r={15} fill="#ffcf7d" opacity={(0.55 * chase + flash * 0.45) * on} />;
        })}
      </g>
      {BULBS.map((b) => {
        const on = clamp((head - b.at) / 40);
        const chase = after ? (Math.floor(t * 6 - b.i / 3) % 3 === 0 ? 1 : 0.7) : 1;
        return (
          <g key={`b${b.i}`}>
            <circle cx={b.x} cy={b.y} r="8.5" fill="#3a3550" stroke="rgba(243, 217, 164, .35)" strokeWidth="1.5" />
            {on > 0 ? (
              <>
                <circle cx={b.x} cy={b.y} r={8.5 * backOut(on)} fill="#ffe0a0" opacity={chase} />
                <circle cx={b.x - 2} cy={b.y - 2.5} r={3.2 * on} fill="#fffaf0" opacity={chase} />
              </>
            ) : null}
          </g>
        );
      })}
      {spark ? (
        <g>
          <circle cx={spark[0]} cy={spark[1]} r="46" fill="url(#mq-spark)" />
          {Array.from({ length: 8 }, (_, k) => {
            const a = k * 0.785 + t * 9;
            const l = 18 + 10 * Math.sin(t * 40 + k);
            return <line key={k} x1={spark[0]} y1={spark[1]} x2={spark[0] + Math.cos(a) * l} y2={spark[1] + Math.sin(a) * l} stroke="#fff3d0" strokeWidth="2.5" strokeLinecap="round" />;
          })}
        </g>
      ) : null}
    </svg>
  );
};

/* ---------- snow behind the sign ---------- */
const FLAKES = Array.from({ length: 140 }, (_, i) => ({
  x: rnd(i, 1) * 1080,
  y0: rnd(i, 2) * 2000 - 60,
  speed: 45 + rnd(i, 3) * 75,
  r: 1.6 + rnd(i, 4) ** 2 * 5.5,
  sway: 10 + rnd(i, 5) * 26,
  ph: rnd(i, 6) * 6.28,
}));

const Snow = ({ t, k }) => (
  <svg className="mq__svg" viewBox="0 0 1080 1920" width="1080" height="1920">
    {FLAKES.map((f, i) => {
      const y = ((f.y0 + f.speed * t) % 2000) - 40;
      const x = f.x + Math.sin(t * 0.8 + f.ph) * f.sway;
      return <circle key={i} cx={x} cy={y} r={f.r} fill="#f4f7ff" opacity={k * (0.35 + (f.r / 7) * 0.55)} />;
    })}
  </svg>
);

/* ---------- stars ---------- */
const STARS = Array.from({ length: 110 }, (_, i) => ({ x: rnd(i, 21) * 1080, y: rnd(i, 22) * 1920, r: 0.8 + rnd(i, 23) * 1.8, ph: rnd(i, 24) * 6.28 }));

export const MQ_SFX = [
  { t: 0, kind: 'wind', gain: 0.4 }, // a soft winter air under everything
  // little filament clicks as the bulbs come on
  ...Array.from({ length: 18 }, (_, k) => ({ t: WRITE[0] + 0.1 + (k * (WRITE[1] - WRITE[0] - 0.2)) / 18, kind: 'filament', pitch: 0.9 + (k % 5) * 0.06, gain: 0.35 })),
  { t: FLASH - 0.15, kind: 'pad', gain: 0.9 }, // warm chord as the sign lights up
  { t: FLASH, kind: 'shimmer', gain: 1.6 },
  { t: TITLE, kind: 'harp', gain: 1.5 }, // a harp run under «Καλή Χρονιά!»
  { t: SIGN + 0.1, kind: 'harp', pitch: 0.75, gain: 0.9 },
];

export const mqImages = () => [LOGO_URL];

export default function Marquee2027({ t }) {
  const bg = easeOut(prog(t, 0, 0.8));
  const flash = Math.max(0, 1 - Math.abs(t - FLASH) / 0.4);
  const glow = easeOut(prog(t, WRITE[0], FLASH + 0.5));
  const title = (k) => easeOut(prog(t, TITLE + k * 0.055, TITLE + 0.8 + k * 0.055));
  const wish = easeOut(prog(t, WISH, WISH + 0.8));
  const sign = easeOut(prog(t, SIGN, SIGN + 0.7));
  return (
    <div className="mq">
      <div className="mq__bg" style={{ opacity: bg }} />
      <div className="mq__beam mq__beam--l" style={{ opacity: bg * 0.8, transform: `rotate(${-14 + Math.sin(t * 0.5) * 6}deg)` }} />
      <div className="mq__beam mq__beam--r" style={{ opacity: bg * 0.8, transform: `rotate(${14 - Math.sin(t * 0.5 + 1) * 6}deg)` }} />
      <svg className="mq__svg" viewBox="0 0 1080 1920" width="1080" height="1920">
        {STARS.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={bg * (0.18 + 0.32 * (0.5 + 0.5 * Math.sin(t * 1.5 + s.ph)))} />
        ))}
      </svg>
      <Snow t={t} k={bg} />
      <div className="mq__aura" style={{ opacity: 0.4 + 0.6 * glow + flash * 0.5 }} />
      <Sign t={t} />
      <div className="mq__text">
        <h1 className="mq__title">
          {'Καλή Χρονιά!'.split('').map((ch, k) => (
            <span key={k} style={{ opacity: title(k), transform: `translateY(${(1 - title(k)) * 30}px)`, filter: `blur(${(1 - title(k)) * 8}px)` }}>
              {ch === ' ' ? '\u00a0' : ch}
            </span>
          ))}
        </h1>
        <p className="mq__wish" style={{ opacity: wish, transform: `translateY(${(1 - wish) * 22}px)` }}>
          Υγεία, αγάπη και όμορφες<br />στιγμές για όλους μας!
        </p>
        <div className="mq__sign" style={{ opacity: sign, transform: `translateY(${(1 - sign) * 16}px)` }}>
          <span className="mq__rule" />
          <span>με αγάπη, η ομάδα της UBD</span>
          <span className="mq__rule" />
        </div>
        <img src={LOGO_URL} alt="" className="mq__logo" style={{ opacity: sign }} />
      </div>
      <div className="mq__flash" style={{ opacity: flash * 0.06 }} />
    </div>
  );
}
