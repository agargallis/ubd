import React from 'react';
import { LOGO_URL } from './Reel2026';
import PHOTO from '../assets/vasilopita.jpg';

// New Year story 1080×1920 built on a real photo of a vasilopita: a slow camera push,
// twinkling lights, falling icing sugar, «2027» dusted in cinnamon on top, and the coin
// with the UBD logo glinting in the cut. Pure function of `t` (seconds).

export const VP_FPS = 30;
export const VP_DURATION = 14;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const easeOut = (x) => 1 - (1 - x) ** 3;
const easeInOut = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const rnd = (i, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/* ---------- timeline ---------- */
const DUST = [0.6, 4.2];
const YEAR = [1.4, 3.4];
const COIN = 3.9;
const TITLE = 6.4;
const WISH = 7.3;
const SIGN = 8.1;

// Photo is 1024×1536; it covers the story at 1.25× (cropping 100px a side).
const IW = 1024;
const IH = 1536;
const BASE = 1920 / IH;
const FOCUS = [392, 992]; // camera pushes towards the coin in the cut

/* ---------- lights on the tree (photo px) ---------- */
const BOKEH = [
  [18, 118, 22], [205, 236, 20], [28, 326, 21], [160, 368, 14], [25, 457, 18], [172, 545, 14],
  [348, 545, 16], [118, 636, 18], [395, 610, 13], [300, 470, 10], [90, 250, 10], [250, 640, 11],
];

/* ---------- icing sugar falling through the frame ---------- */
const GRAINS = Array.from({ length: 220 }, (_, i) => ({
  x: 120 + rnd(i, 1) * 860,
  y0: rnd(i, 2) * 900 - 200,
  speed: 110 + rnd(i, 3) * 140,
  r: 0.8 + rnd(i, 4) ** 2 * 2.6,
  sway: rnd(i, 5) * 12,
  ph: rnd(i, 6) * 6.28,
}));

const Sugar = ({ t }) => {
  const k = prog(t, DUST[0], DUST[0] + 0.6) * (1 - prog(t, DUST[1] - 0.8, DUST[1]));
  if (k <= 0) return null;
  return (
    <svg className="vp__layer" viewBox={`0 0 ${IW} ${IH}`} width={IW} height={IH}>
      {GRAINS.map((g, i) => {
        const y = g.y0 + g.speed * (t - DUST[0]);
        // grains settle on the cake top (≈ y 660–950) or the plate
        if (y < 0 || y > 980) return null;
        return <circle key={i} cx={g.x + Math.sin(t * 2 + g.ph) * g.sway} cy={y} r={g.r} fill="#fff" opacity={k * (0.45 + 0.4 * (g.r / 3.4))} />;
      })}
    </svg>
  );
};

/* ---------- «2027» dusted in cinnamon on the sugar ---------- */
const Year = ({ t }) => {
  const p = easeInOut(prog(t, YEAR[0], YEAR[1]));
  if (p <= 0) return null;
  return (
    <svg className="vp__layer vp__year" viewBox={`0 0 ${IW} ${IH}`} width={IW} height={IH}>
      <defs>
        <filter id="vp-cinnamon" x="-10%" y="-30%" width="120%" height="160%">
          <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="3" result="grain" />
          <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.6 1.75" result="holes" />
          <feComposite in="SourceGraphic" in2="holes" operator="in" result="speckled" />
          <feGaussianBlur in="speckled" stdDeviation="0.6" />
        </filter>
        <linearGradient id="vp-wipe" x1="0" x2="1">
          <stop offset={Math.max(0, p - 0.12)} stopColor="#fff" />
          <stop offset={p} stopColor="#000" />
        </linearGradient>
        <mask id="vp-year-mask"><rect x="420" y="640" width="500" height="160" fill="url(#vp-wipe)" /></mask>
      </defs>
      {/* lies on the cake top: squashed by the camera angle */}
      <g mask="url(#vp-year-mask)">
        <g transform="translate(668 742) rotate(-1.5) scale(1 0.3)">
          <text textAnchor="middle" y="62" fontSize="200" fontWeight="700" fill="#7a3a10" filter="url(#vp-cinnamon)"
            style={{ fontFamily: 'Whiz Bang, sans-serif', letterSpacing: '6px' }}>
            2027
          </text>
        </g>
      </g>
    </svg>
  );
};

/* ---------- the coin in the cut ---------- */
const Coin = ({ t }) => {
  const p = easeOut(prog(t, COIN, COIN + 0.6));
  if (p <= 0) return null;
  const sweep = prog(t, COIN + 0.3, COIN + 1.2);
  const twinkle = prog(t, COIN + 0.5, COIN + 1.4);
  const later = (t - COIN - 2) % 3.2;
  const again = t > COIN + 2 ? prog(later, 0, 0.9) : 0;
  return (
    <>
      <div className="vp__coin-wrap" style={{ opacity: p }}>
        <div className="vp__coin">
          <img src={LOGO_URL} alt="" />
          <span className="vp__coin-shine" style={{ transform: `translateX(${-160 + (again || sweep) * 320}%) rotate(20deg)` }} />
        </div>
      </div>
      {/* crumbs in front: the coin sits half-buried in the cake */}
      <div className="vp__crumb" style={{ backgroundImage: `url(${PHOTO})` }} />
      {[twinkle, again].map((tw, k) =>
        tw > 0 && tw < 1 ? (
          <span key={k} className="vp__twinkle" style={{ opacity: Math.sin(tw * Math.PI), transform: `translate(-50%, -50%) scale(${0.4 + Math.sin(tw * Math.PI)}) rotate(${tw * 90}deg)` }} />
        ) : null
      )}
    </>
  );
};

/* ---------- sound ---------- */
const TUNE = [7, 12, 11, 12, 14, 12, 9, 7, 4, 7, 9, 7, 12, null, 7, 12, 16, 14, 12, 11, 12];
export const VP_SFX = [
  ...TUNE.flatMap((semi, k) => (semi === null ? [] : [{ t: 0.4 + k * 0.55, kind: 'musicbox', pitch: 2 ** (semi / 12), gain: 0.55 }])),
  ...[0, 8, 16].map((k) => ({ t: 0.4 + k * 0.55, kind: 'musicbox', pitch: 0.5, gain: 0.35 })),
  { t: COIN + 0.35, kind: 'coin' },
  { t: COIN + 0.45, kind: 'jingle', gain: 0.5 },
  { t: TITLE, kind: 'chime', gain: 0.45 },
];

export const vpImages = () => [LOGO_URL, PHOTO];

const Words = ({ t, text, start }) =>
  text.split(' ').map((word, k) => {
    const p = easeOut(prog(t - start - k * 0.16, 0, 0.7));
    return (
      <span key={k} style={{ opacity: p, transform: `translateY(${(1 - p) * 36}px)`, filter: `blur(${(1 - p) * 8}px)` }}>
        {word}
      </span>
    );
  });

export default function Vasilopita({ t }) {
  const fade = easeOut(prog(t, 0, 1.0));
  // slow push, a closer look at the coin, then back out for the wishes
  const zoom = 1 + 0.06 * easeInOut(prog(t, 0, 3.7)) + 0.5 * easeInOut(prog(t, 3.6, 4.9))
    - 0.5 * easeInOut(prog(t, 5.6, 6.8)) + 0.05 * easeInOut(prog(t, 6.8, VP_DURATION));
  const wish = easeOut(prog(t, WISH, WISH + 0.8));
  const sign = easeOut(prog(t, SIGN, SIGN + 0.7));
  const shade = easeOut(prog(t, TITLE - 0.6, TITLE + 0.4));
  return (
    <div className="vp">
      <div
        className="vp__photo"
        style={{
          width: IW,
          height: IH,
          transformOrigin: '0 0',
          transform: `translate(${(1080 - IW * BASE) / 2}px, 0) scale(${BASE}) translate(${FOCUS[0]}px, ${FOCUS[1]}px) scale(${zoom}) translate(${-FOCUS[0]}px, ${-FOCUS[1]}px)`,
          opacity: fade,
        }}
      >
        <img src={PHOTO} alt="" className="vp__img" />
        {BOKEH.map(([x, y, r], i) => (
          <span key={i} className="vp__bokeh" style={{ left: x, top: y, width: r * 3.4, height: r * 3.4, opacity: 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * (1.3 + rnd(i, 8)) + i * 1.7)) }} />
        ))}
        <Year t={t} />
        <Coin t={t} />
        <Sugar t={t} />
      </div>
      <div className="vp__grade" />
      <div className="vp__shade" style={{ opacity: shade }} />
      <div className="vp__text">
        <h1 className="vp__title"><Words t={t} text="Καλή Χρονιά!" start={TITLE} /></h1>
        <p className="vp__wish" style={{ opacity: wish, transform: `translateY(${(1 - wish) * 20}px)` }}>
          Το φλουρί φέτος είναι για σένα!
        </p>
        <div className="vp__sign" style={{ opacity: sign, transform: `translateY(${(1 - sign) * 14}px)` }}>
          <span className="vp__rule" />
          <span>η ομάδα της</span>
          <img src={LOGO_URL} alt="UBD" className="vp__logo" />
          <span className="vp__rule" />
        </div>
      </div>
    </div>
  );
}
