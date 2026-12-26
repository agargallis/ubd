import React from 'react';
import { LOGO_URL } from './Reel2026';

// New Year story 1080×1920: a vasilopita seen from above, cut slice by slice in the
// traditional order; the last slice («Για σένα!») holds the coin with the UBD logo.
// Pure function of `t` (seconds).

export const VP_FPS = 30;
export const VP_DURATION = 15;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const easeOut = (x) => 1 - (1 - x) ** 3;
const easeInOut = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const backOut = (x) => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;
const rnd = (i, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const rad = (deg) => (deg * Math.PI) / 180;

/* ---------- timeline ---------- */
const CUT = [1.1, 3.5]; // six cuts
const SLICES = ['Του Χριστού', 'Του σπιτιού', 'Της ομάδας μας', 'Των πελατών μας', 'Των συνεργατών μας', 'Για σένα!'];
const SLICE_AT = (k) => 3.7 + k * 0.95;
const COIN = SLICE_AT(5) + 0.45;
const MOVE = [COIN + 0.6, COIN + 1.7]; // cake slides down, coin takes the stage
const TITLE = MOVE[1] - 0.1;
const WISH = TITLE + 0.8;
const SIGN = WISH + 0.8;

/* ---------- cake geometry ---------- */
const R = 330;
const N = 6;
const sliceAngle = (k) => -90 - 30 + k * 60; // start edge; slice 0 centred at the top
const sectorPath = (k, r = R + 4) => {
  const a0 = rad(sliceAngle(k));
  const a1 = rad(sliceAngle(k) + 60);
  return `M0,0 L${r * Math.cos(a0)},${r * Math.sin(a0)} A${r},${r} 0 0 1 ${r * Math.cos(a1)},${r * Math.sin(a1)} Z`;
};

const ALMONDS = Array.from({ length: 22 }, (_, i) => {
  const a = (i / 22) * Math.PI * 2;
  return { x: Math.cos(a) * (R - 40), y: Math.sin(a) * (R - 40), rot: (a * 180) / Math.PI + 90 };
});
const SPECKS = Array.from({ length: 90 }, (_, i) => {
  const a = rnd(i, 1) * Math.PI * 2;
  const r = Math.sqrt(rnd(i, 2)) * (R - 18);
  return { x: Math.cos(a) * r, y: Math.sin(a) * r, s: 1 + rnd(i, 3) * 2.4, o: 0.3 + rnd(i, 4) * 0.5 };
});

const CakeTop = () => (
  <g>
    <circle r={R} fill="url(#vp-crust)" />
    <circle r={R - 14} fill="url(#vp-top)" />
    <circle r={R - 30} fill="url(#vp-sugar)" />
    {SPECKS.map((s, i) => (
      <circle key={i} cx={s.x} cy={s.y} r={s.s} fill="#fffaf0" opacity={s.o} />
    ))}
    {ALMONDS.map((a, i) => (
      <ellipse key={i} cx={a.x} cy={a.y} rx="9" ry="17" transform={`rotate(${a.rot} ${a.x} ${a.y})`} fill="url(#vp-almond)" stroke="#a5672f" strokeWidth="1" />
    ))}
    <text y="64" x="5" textAnchor="middle" fontSize="168" fontWeight="700" fill="#7a3f12" opacity="0.35" style={{ fontFamily: 'Whiz Bang, sans-serif' }}>2027</text>
    <text y="58" textAnchor="middle" fontSize="168" fontWeight="700" fill="#fffdf6" opacity="0.95" filter="url(#vp-powder)"
      style={{ fontFamily: 'Whiz Bang, sans-serif' }}>
      2027
    </text>
  </g>
);

const Knife = ({ angle, reach, alpha }) => (
  <g transform={`rotate(${angle})`} opacity={alpha}>
    {/* blade lies along the cut; its tip is where the cut has reached */}
    <g transform={`translate(${R + 40 + reach} ${-6 * Math.sin(reach * 0.2)}) scale(-1 1)`}>
      <path d="M0,-18 L355,-3 Q367,0 355,4 L0,10 Z" fill="url(#vp-blade)" stroke="#9aa3ad" strokeWidth="1.2" />
      <path d="M0,-18 L355,-3 L355,0 L0,-6 Z" fill="#fff" opacity="0.5" />
      <rect x="-200" y="-21" width="200" height="34" rx="14" fill="url(#vp-handle)" />
      <circle cx="-150" cy="-4" r="4" fill="#d9d2c4" />
      <circle cx="-60" cy="-4" r="4" fill="#d9d2c4" />
    </g>
  </g>
);

const Defs = () => (
  <defs>
    <radialGradient id="vp-crust">
      <stop offset="0.85" stopColor="#b86e2c" />
      <stop offset="1" stopColor="#7d4419" />
    </radialGradient>
    <radialGradient id="vp-top" cx="45%" cy="40%">
      <stop offset="0" stopColor="#f2c879" />
      <stop offset="0.7" stopColor="#d99a48" />
      <stop offset="1" stopColor="#b8732f" />
    </radialGradient>
    <radialGradient id="vp-sugar" cx="48%" cy="45%">
      <stop offset="0" stopColor="#fffaf0" stopOpacity="0.32" />
      <stop offset="0.75" stopColor="#fff6e6" stopOpacity="0.18" />
      <stop offset="1" stopColor="#fff6e6" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="vp-almond" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#f7dcae" />
      <stop offset="1" stopColor="#d6a462" />
    </linearGradient>
    <linearGradient id="vp-blade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#f4f6f8" />
      <stop offset="0.5" stopColor="#c4cbd3" />
      <stop offset="1" stopColor="#8f98a3" />
    </linearGradient>
    <linearGradient id="vp-handle" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#5a3420" />
      <stop offset="1" stopColor="#2f1a10" />
    </linearGradient>
    <radialGradient id="vp-plate">
      <stop offset="0.8" stopColor="#fbf8f2" />
      <stop offset="0.9" stopColor="#ece6da" />
      <stop offset="0.95" stopColor="#fdfbf7" />
      <stop offset="1" stopColor="#d8d0c2" />
    </radialGradient>
    <filter id="vp-powder" x="-10%" y="-20%" width="120%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="5" result="d" />
      <feGaussianBlur in="d" stdDeviation="0.8" />
    </filter>
    <filter id="vp-shadow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="14" />
    </filter>
    {Array.from({ length: N }, (_, k) => (
      <clipPath key={k} id={`vp-slice-${k}`}><path d={sectorPath(k)} /></clipPath>
    ))}
  </defs>
);

const Cake = ({ t }) => {
  const drop = easeOut(prog(t, 0.15, 0.9));
  const move = easeInOut(prog(t, MOVE[0], MOVE[1]));
  const cy = 780 + 260 * move;
  const scale = (1.08 - 0.08 * drop) * (1 - 0.3 * move);
  const perCut = (CUT[1] - CUT[0]) / N;
  const cutIndex = Math.floor((t - CUT[0]) / perCut);
  const cutP = ((t - CUT[0]) % perCut) / perCut;
  const cutting = t >= CUT[0] && t < CUT[1] + 0.25;
  return (
    <svg className="vp__svg" viewBox="0 0 1080 1920" width="1080" height="1920" style={{ opacity: drop * (1 - move) }}>
      <Defs />
      <g transform={`translate(540 ${cy}) scale(${scale})`}>
        <ellipse cx="14" cy="34" rx={R + 80} ry={R + 74} fill="#000" opacity="0.45" filter="url(#vp-shadow)" />
        <circle r={R + 70} fill="url(#vp-plate)" />
        {Array.from({ length: N }, (_, k) => {
          const last = k === N - 1;
          const out = last ? easeOut(prog(t, SLICE_AT(k), SLICE_AT(k) + 0.45)) : easeInOut(prog(t, SLICE_AT(k) + 0.1, SLICE_AT(k) + 0.85));
          const mid = rad(sliceAngle(k) + 30);
          const settled = easeOut(prog(t, CUT[1], CUT[1] + 0.3)) * 5;
          const d = settled + (last ? out * 26 : out * 700);
          const gone = last ? 0 : prog(t, SLICE_AT(k) + 0.45, SLICE_AT(k) + 0.85);
          const cut = t > CUT[0] + (k + 1) * perCut; // fully separated
          return (
            <g key={k} opacity={1 - gone} transform={`translate(${Math.cos(mid) * d} ${Math.sin(mid) * d}) rotate(${last ? 0 : out * 18})`}>
              <path d={sectorPath(k, R)} transform="translate(8 14)" fill="#3a1d08" opacity="0.28" filter="url(#vp-shadow)" />
              <g clipPath={`url(#vp-slice-${k})`}>
                <CakeTop />
              </g>
              {/* the cut edges show the cake's inside */}
              {cut || out > 0 ? <path d={sectorPath(k, R)} fill="none" stroke="#8b4f1f" strokeWidth="3" opacity={0.7} /> : null}
            </g>
          );
        })}
        {/* cut lines being made */}
        {Array.from({ length: N }, (_, k) => {
          const p = k < cutIndex ? 1 : k === cutIndex ? easeInOut(cutP) : 0;
          if (p <= 0 || t > SLICE_AT(0)) return null;
          const a = rad(sliceAngle(k));
          return <line key={k} x1="0" y1="0" x2={Math.cos(a) * R * p} y2={Math.sin(a) * R * p} stroke="#6e3a14" strokeWidth="4" strokeLinecap="round" />;
        })}
        {cutting ? (
          <Knife
            angle={sliceAngle(Math.min(cutIndex, N - 1))}
            reach={cutIndex >= N ? 30 : (1 - easeInOut(cutP)) * 26}
            alpha={prog(t, CUT[0] - 0.2, CUT[0]) * (1 - prog(t, CUT[1], CUT[1] + 0.25))}
          />
        ) : null}
      </g>
    </svg>
  );
};

/* ---------- the coin ---------- */
const Coin = ({ t }) => {
  const p = prog(t, COIN, COIN + 0.5);
  if (p <= 0) return null;
  const slice = rad(sliceAngle(N - 1) + 30);
  // starts in the last slice, hops up and spins, then settles at the top
  const fly = easeInOut(prog(t, COIN + 0.2, MOVE[1]));
  const sx = 540 + Math.cos(slice) * 230;
  const sy = 780 + Math.sin(slice) * 230;
  const x = sx + (540 - sx) * fly;
  const y = sy + (740 - sy) * fly - Math.sin(fly * Math.PI) * 160;
  const size = 70 + 230 * easeOut(fly);
  const spin = Math.cos(prog(t, COIN + 0.2, MOVE[1] + 0.3) * Math.PI * 4);
  const pop = backOut(p);
  const shine = (t * 0.35) % 1;
  return (
    <>
      <div className="vp__glow" style={{ left: x, top: y, width: size * 3.2, height: size * 3.2, opacity: 0.6 + 0.4 * fly }} />
      <div className="vp__coin" style={{ left: x, top: y, width: size, height: size, transform: `translate(-50%, -50%) scale(${pop}) scaleX(${0.12 + 0.88 * Math.abs(spin)})` }}>
        <div className="vp__coin-face">
          <img src={LOGO_URL} alt="" />
          <span className="vp__coin-year">2027</span>
        </div>
        <span className="vp__coin-shine" style={{ transform: `translateX(${-150 + shine * 300}%) rotate(25deg)` }} />
      </div>
      {Array.from({ length: 14 }, (_, k) => {
        const age = prog(t, COIN + 0.05 + (k % 3) * 0.08, COIN + 1.1 + (k % 3) * 0.08);
        if (age <= 0 || age >= 1) return null;
        const a = (k / 14) * Math.PI * 2;
        const d = 40 + age * 190;
        return <span key={k} className="vp__spark" style={{ left: sx + Math.cos(a) * d, top: sy + Math.sin(a) * d, opacity: 1 - age, transform: `translate(-50%, -50%) rotate(45deg) scale(${1 - age * 0.6})` }} />;
      })}
    </>
  );
};

/* ---------- sound ---------- */
export const VP_SFX = [
  { t: 0.3, kind: 'musicbox', pitch: 1, gain: 0.5 },
  ...Array.from({ length: N }, (_, k) => ({ t: CUT[0] + k * ((CUT[1] - CUT[0]) / N) + 0.04, kind: 'cut' })),
  ...SLICES.map((_, k) => ({ t: SLICE_AT(k), kind: 'musicbox', pitch: 2 ** ([0, 4, 7, 9, 12, 16][k] / 12), gain: 0.7 })),
  { t: COIN, kind: 'coin' },
  { t: COIN + 0.1, kind: 'jingle', gain: 0.7 },
  { t: TITLE, kind: 'chime', gain: 0.6 },
  { t: SIGN, kind: 'bell', pitch: 1.2, gain: 0.45 },
];

export const vpImages = () => [LOGO_URL];

const Words = ({ t, text, start }) =>
  text.split(' ').map((word, k) => {
    const p = easeOut(prog(t - start - k * 0.16, 0, 0.6));
    return (
      <span key={k} style={{ opacity: p, transform: `translateY(${(1 - p) * 40}px)`, filter: `blur(${(1 - p) * 8}px)` }}>
        {word}
      </span>
    );
  });

const Caption = ({ t }) => {
  const k = SLICES.findLastIndex((_, i) => t >= SLICE_AT(i));
  const hide = prog(t, MOVE[0] - 0.1, MOVE[0] + 0.3);
  const intro = easeOut(prog(t, 0.6, 1.2)) * (1 - easeOut(prog(t, SLICE_AT(0) - 0.4, SLICE_AT(0) - 0.1)));
  return (
    <div className="vp__caption" style={{ opacity: 1 - hide }}>
      {k < 0 ? (
        <p className="vp__intro" style={{ opacity: intro }}>Κόβουμε τη βασιλόπιτα…</p>
      ) : (
        <div key={k} className={`vp__tag${k === N - 1 ? ' vp__tag--you' : ''}`} style={{ opacity: easeOut(prog(t, SLICE_AT(k), SLICE_AT(k) + 0.3)), transform: `scale(${0.85 + 0.15 * backOut(prog(t, SLICE_AT(k), SLICE_AT(k) + 0.4))})` }}>
          <span className="vp__tag-n">{k + 1}ο κομμάτι</span>
          <span className="vp__tag-text">{SLICES[k]}</span>
        </div>
      )}
    </div>
  );
};

export default function Vasilopita({ t }) {
  const wish = easeOut(prog(t, WISH, WISH + 0.8));
  const sign = easeOut(prog(t, SIGN, SIGN + 0.7));
  return (
    <div className="vp">
      <div className="vp__wood" />
      <div className="vp__light" />
      <Cake t={t} />
      <Caption t={t} />
      <Coin t={t} />
      <div className="vp__text">
        <h1 className="vp__title"><Words t={t} text="Καλή Χρονιά!" start={TITLE} /></h1>
        <p className="vp__wish" style={{ opacity: wish, transform: `translateY(${(1 - wish) * 22}px)` }}>
          Το φλουρί φέτος είναι για σένα!
        </p>
        <div className="vp__sign" style={{ opacity: sign, transform: `translateY(${(1 - sign) * 16}px)` }}>
          <span className="vp__rule" />
          <span>η ομάδα της UBD</span>
          <span className="vp__rule" />
        </div>
      </div>
    </div>
  );
}
