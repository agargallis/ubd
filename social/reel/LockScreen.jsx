import React from 'react';
import { LOGO_URL } from './Reel2026';
import WALL from '../assets/lockscreen-clean.jpg';

// New Year story 1080×1920 on the owner's own iPhone lock screen (clock removed from
// the screenshot). A glass clock goes 23:59 → 00:00 while it snows, then the wish.
// Pure function of `t` (seconds).

export const LS_FPS = 30;
export const LS_DURATION = 9;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const easeOut = (x) => 1 - (1 - x) ** 3;
const easeInOut = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const rnd = (i, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/* ---------- timeline ---------- */
const MIDNIGHT = 2.0;
const TITLE = 3.1;
const LINE = 3.9;
const SIGN = 4.6;

/* ---------- screenshot placement (924×2000 → fits the story height) ---------- */
const SW = 924;
const SH = 2000;
const S = 1920 / SH;
const SX = (1080 - SW * S) / 2;

/* ---------- iOS-style tall glass digits (stroke paths in a 150×825 box) ---------- */
const DIGITS = {
  0: 'M25,75 A50,50 0 0 1 125,75 L125,750 A50,50 0 0 1 25,750 Z',
  2: 'M25,300 L25,75 A50,50 0 0 1 125,75 L125,330 L25,800 L125,800',
  3: 'M25,120 L25,75 A50,50 0 0 1 125,75 L125,340 A50,50 0 0 1 75,390 L58,390 M75,390 A50,50 0 0 1 125,440 L125,750 A50,50 0 0 1 25,750 L25,705',
  5: 'M125,25 L25,25 L25,440 A50,50 0 0 1 125,440 L125,750 A50,50 0 0 1 25,750 L25,695',
  9: 'M125,75 A50,50 0 0 0 25,75 L25,360 A50,50 0 0 0 125,360 M125,75 L125,750 A50,50 0 0 1 25,750 L25,695',
};
const DW = 150;
const DH = 825;
const GAP = 22;
const COLON = 70;
// clock box on the screenshot: same place and height as the original 9:26
const CLOCK_TOP = 295;
const CLOCK_W = DW * 4 + COLON + GAP * 4;
const CLOCK_LEFT = (SW - CLOCK_W) / 2;

const Glass = ({ d, opacity = 1, blur = 0, dy = 0 }) => (
  <g opacity={opacity} transform={`translate(0 ${dy})`} filter={blur > 0.2 ? `url(#ls-blur-${Math.round(blur)})` : undefined}>
    <path d={d} fill="none" stroke="rgba(52, 66, 88, .5)" strokeWidth="54" strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke="url(#ls-glass)" strokeWidth="50" strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke="url(#ls-sheen)" strokeWidth="50" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

const Clock = ({ t }) => {
  const from = '2359';
  const to = '0000';
  const slots = [0, 1, 'colon', 2, 3];
  let x = 0;
  return (
    <svg className="ls__clock" viewBox={`0 0 ${CLOCK_W} ${DH}`} width={CLOCK_W} height={DH} style={{ left: CLOCK_LEFT, top: CLOCK_TOP }} overflow="visible">
      <defs>
        <linearGradient id="ls-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#dbe7f6" stopOpacity="0.95" />
          <stop offset="0.5" stopColor="#bccbe0" stopOpacity="0.9" />
          <stop offset="1" stopColor="#a5b6cd" stopOpacity="0.92" />
        </linearGradient>
        <linearGradient id="ls-sheen" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.8" stopColor="#3c4d66" stopOpacity="0.08" />
          <stop offset="1" stopColor="#3c4d66" stopOpacity="0.16" />
        </linearGradient>
        {[1, 2, 3, 4, 5, 6, 7, 8].map((b) => (
          <filter key={b} id={`ls-blur-${b}`} x="-30%" y="-10%" width="160%" height="120%"><feGaussianBlur stdDeviation={`${b * 0.6} ${b * 2}`} /></filter>
        ))}
        <filter id="ls-shadow" x="-10%" y="-5%" width="120%" height="110%">
          <feDropShadow dx="0" dy="6" stdDeviation="8" floodColor="#1d2738" floodOpacity="0.28" />
        </filter>
      </defs>
      <g filter="url(#ls-shadow)">
        {slots.map((slot, k) => {
          if (slot === 'colon') {
            const cx = x + COLON / 2 - GAP / 2;
            x += COLON + GAP;
            return (
              <g key="colon">
                {[245, 585].map((cy) => (
                  <g key={cy}>
                    <circle cx={cx} cy={cy} r="29" fill="rgba(52, 66, 88, .5)" />
                    <circle cx={cx} cy={cy} r="27" fill="#c6d4e7" />
                  </g>
                ))}
              </g>
            );
          }
          const left = x;
          x += DW + GAP;
          const changes = from[slot] !== to[slot];
          // right-most digit turns first, the others follow a beat later
          const start = MIDNIGHT + (3 - slot) * 0.09;
          const p = changes ? easeInOut(prog(t, start, start + 0.6)) : 0;
          return (
            <g key={k} transform={`translate(${left} 0)`}>
              {p < 1 ? <Glass d={DIGITS[from[slot]]} opacity={1 - p} blur={Math.sin(p * Math.PI) * 8} dy={p * 60} /> : null}
              {p > 0 ? <Glass d={DIGITS[to[slot]]} opacity={p} blur={Math.sin(p * Math.PI) * 8} dy={(1 - p) * -60} /> : null}
            </g>
          );
        })}
      </g>
    </svg>
  );
};

/* ---------- snow ---------- */
const FLAKES = Array.from({ length: 150 }, (_, i) => ({
  x: rnd(i, 1) * 1080,
  y0: rnd(i, 2) * 2000 - 60,
  speed: 55 + rnd(i, 3) * 85,
  r: 2 + rnd(i, 4) ** 2 * 7,
  sway: 10 + rnd(i, 5) * 30,
  ph: rnd(i, 6) * 6.28,
}));

const Snow = ({ t }) => (
  <svg className="ls__snow" viewBox="0 0 1080 1920" width="1080" height="1920">
    <defs>
      <radialGradient id="ls-flake">
        <stop offset="0" stopColor="#fff" stopOpacity="1" />
        <stop offset="0.6" stopColor="#fff" stopOpacity="0.7" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
    </defs>
    {FLAKES.map((f, i) => {
      const y = ((f.y0 + f.speed * t) % 2000) - 40;
      const x = f.x + Math.sin(t * 0.8 + f.ph) * f.sway;
      return <circle key={i} cx={x} cy={y} r={f.r} fill="url(#ls-flake)" opacity={0.45 + (f.r / 9) * 0.5} />;
    })}
  </svg>
);

export const LS_SFX = [
  { t: MIDNIGHT + 0.05, kind: 'tick', pitch: 1.2, gain: 0.5 },
  { t: MIDNIGHT + 0.25, kind: 'chime', pitch: 1, gain: 0.5 },
  { t: TITLE + 0.05, kind: 'jingle', gain: 0.4 },
  { t: SIGN, kind: 'bell', pitch: 1.2, gain: 0.3 },
];

export const lsImages = () => [LOGO_URL, WALL];

export default function LockScreen({ t }) {
  const title = (k) => easeOut(prog(t, TITLE + k * 0.06, TITLE + 0.9 + k * 0.06));
  const line = easeOut(prog(t, LINE, LINE + 0.8));
  const sign = easeOut(prog(t, SIGN, SIGN + 0.8));
  return (
    <div className="ls">
      {/* soft fill on the narrow sides */}
      <div className="ls__side" style={{ backgroundImage: `url(${WALL})` }} />
      <div className="ls__screen" style={{ left: SX, width: SW, height: SH, transform: `scale(${S})` }}>
        <img src={WALL} alt="" className="ls__wall" />
        <Clock t={t} />
      </div>
      <Snow t={t} />
      <div className="ls__wish">
        <h1>
          {'Καλή Χρονιά!'.split('').map((ch, k) => (
            <span key={k} style={{ opacity: title(k), transform: `translateY(${(1 - title(k)) * 20}px)`, filter: `blur(${(1 - title(k)) * 6}px)` }}>
              {ch === ' ' ? '\u00a0' : ch}
            </span>
          ))}
        </h1>
        <p style={{ opacity: line, transform: `translateY(${(1 - line) * 14}px)` }}>Ευτυχισμένο &amp; δημιουργικό 2027!</p>
        <img src={LOGO_URL} alt="UBD" style={{ opacity: sign }} />
      </div>
    </div>
  );
}
