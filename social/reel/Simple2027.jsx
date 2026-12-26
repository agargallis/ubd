import React from 'react';
import { LOGO_URL } from './Reel2026';

// Simple New Year story 1080×1920: «2026» → the 6 slides out, a gold 7 slides in,
// a little gold confetti, «Καλή Χρονιά!». Pure function of `t` (seconds).

export const S27_FPS = 30;
export const S27_DURATION = 9;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const easeOut = (x) => 1 - (1 - x) ** 3;
const easeInOut = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const rnd = (i, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const IN = [0.2, 1.1];
const SWAP = [1.7, 2.5];
const TITLE = 2.9;
const WISH = 3.6;
const SIGN = 4.3;

const CONFETTI = Array.from({ length: 70 }, (_, i) => ({
  a: -Math.PI / 2 + (rnd(i, 1) - 0.5) * 2.6,
  v: 500 + rnd(i, 2) * 700,
  spin: (rnd(i, 3) - 0.5) * 900,
  w: 8 + rnd(i, 4) * 10,
  h: rnd(i, 5) > 0.4 ? 18 + rnd(i, 6) * 14 : 8 + rnd(i, 4) * 10,
  round: rnd(i, 5) <= 0.4,
  color: ['#d9a441', '#f1cf7a', '#b9862e', '#e8bf5c'][i % 4],
  sway: 20 + rnd(i, 7) * 40,
}));

const Confetti = ({ t }) => {
  const a = t - SWAP[1] + 0.25;
  if (a <= 0) return null;
  return CONFETTI.map((c, i) => {
    const drag = (1 - Math.exp(-2.2 * a)) / 2.2;
    const x = 760 + Math.cos(c.a) * c.v * drag + Math.sin(a * 2 + i) * c.sway * Math.min(1, a);
    const y = 750 + Math.sin(c.a) * c.v * drag + 160 * a * a * 0.6;
    if (y > 2000) return null;
    return (
      <span key={i} className="s27__bit" style={{
        left: x, top: y, width: c.w, height: c.h, background: c.color, borderRadius: c.round ? '50%' : 2,
        transform: `translate(-50%, -50%) rotate(${c.spin * a}deg) scaleX(${Math.cos(a * 6 + i)})`,
        opacity: Math.min(1, a * 6) * (1 - prog(a, 4.5, 6)),
      }} />
    );
  });
};

export const S27_SFX = [
  { t: IN[0] + 0.1, kind: 'pop', pitch: 0.8, gain: 0.6 },
  { t: SWAP[0], kind: 'whoosh' },
  { t: SWAP[1] - 0.2, kind: 'chime', gain: 0.6 },
  { t: SWAP[1] - 0.15, kind: 'jingle', gain: 0.5 },
  { t: TITLE + 0.1, kind: 'pop', pitch: 1.2, gain: 0.5 },
  { t: SIGN, kind: 'bell', pitch: 1.2, gain: 0.35 },
];

export const s27Images = () => [LOGO_URL];

export default function Simple2027({ t }) {
  const year = easeOut(prog(t, IN[0], IN[1]));
  const swap = easeInOut(prog(t, SWAP[0], SWAP[1]));
  const title = easeOut(prog(t, TITLE, TITLE + 0.8));
  const wish = easeOut(prog(t, WISH, WISH + 0.8));
  const sign = easeOut(prog(t, SIGN, SIGN + 0.8));
  return (
    <div className="s27">
      <div className="s27__year" style={{ opacity: year, transform: `translateY(${(1 - year) * 40}px)`, letterSpacing: `${(1 - year) * 0.08}em` }}>
        <span>202</span>
        <span className="s27__slot">
          <span style={{ transform: `translateY(${-swap * 110}%)`, opacity: 1 - swap }}>6</span>
          <span className="s27__gold" style={{ transform: `translateY(${(1 - swap) * 110}%)`, opacity: swap }}>7</span>
        </span>
      </div>
      <Confetti t={t} />
      <h1 className="s27__title" style={{ opacity: title, transform: `translateY(${(1 - title) * 30}px)` }}>Καλή Χρονιά!</h1>
      <p className="s27__wish" style={{ opacity: wish, transform: `translateY(${(1 - wish) * 20}px)` }}>
        Σας ευχόμαστε υγεία, χαρά<br />και δημιουργία!
      </p>
      <img src={LOGO_URL} alt="" className="s27__logo" style={{ opacity: sign }} />
    </div>
  );
}
