import React from 'react';
import { Flashlight, Camera } from 'lucide-react';
import { LOGO_URL } from './Reel2026';

// New Year story 1080×1920: a phone lock screen. 23:59 turns to 00:00, the date
// becomes 1 January, and a notification from UBD drops in. Pure function of `t`.

export const LS_FPS = 30;
export const LS_DURATION = 10;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const easeOut = (x) => 1 - (1 - x) ** 3;
const easeInOut = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const backOut = (x) => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;
const rnd = (i, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/* ---------- timeline ---------- */
const MIDNIGHT = 2.3; // digits roll over
const NOTE = 3.4; // notification drops in
const TITLE = 4.7;
const YEAR = 5.5;

const OLD = '23:59';
const NEW = '00:00';

/* ---------- wallpaper lights ---------- */
const ORBS = Array.from({ length: 16 }, (_, i) => ({
  x: rnd(i, 1) * 1080,
  y: 200 + rnd(i, 2) * 1600,
  r: 60 + rnd(i, 3) * 150,
  hue: ['255, 200, 120', '255, 140, 170', '170, 150, 255', '255, 220, 160'][i % 4],
  drift: 8 + rnd(i, 4) * 16,
  ph: rnd(i, 5) * 6.28,
}));
const SPARKS = Array.from({ length: 40 }, (_, i) => ({
  a: rnd(i, 11) * Math.PI * 2,
  d: 140 + rnd(i, 12) * 380,
  s: 3 + rnd(i, 13) * 5,
}));

const Clock = ({ t }) => {
  return (
    <div className="ls__clock">
      {OLD.split('').map((ch, k) => {
        if (ch === ':') return <span key={k} className="ls__colon">:</span>;
        const changes = ch !== NEW[k];
        // right-most digits roll first, like a counter
        const p = changes ? easeInOut(prog(t, MIDNIGHT + (4 - k) * 0.06, MIDNIGHT + 0.5 + (4 - k) * 0.06)) : 0;
        return (
          <span key={k} className="ls__digit">
            <span style={{ transform: `translateY(${-p * 100}%)`, opacity: 1 - p, filter: `blur(${Math.sin(p * Math.PI) * 4}px)` }}>{ch}</span>
            {changes ? (
              <span style={{ transform: `translateY(${(1 - p) * 100}%)`, opacity: p, filter: `blur(${Math.sin(p * Math.PI) * 4}px)` }}>{NEW[k]}</span>
            ) : null}
          </span>
        );
      })}
    </div>
  );
};

export const LS_SFX = [
  { t: MIDNIGHT, kind: 'tick', pitch: 1.1, gain: 0.6 },
  { t: MIDNIGHT + 0.12, kind: 'tick', pitch: 1.25, gain: 0.6 },
  { t: MIDNIGHT + 0.3, kind: 'chime', pitch: 1, gain: 0.45 },
  { t: NOTE + 0.05, kind: 'notify' },
  { t: TITLE + 0.1, kind: 'jingle', gain: 0.45 },
  { t: YEAR, kind: 'bell', pitch: 1.2, gain: 0.35 },
];

export const lsImages = () => [LOGO_URL];

export default function LockScreen({ t }) {
  const on = easeOut(prog(t, 0, 0.9));
  const dateSwap = easeInOut(prog(t, MIDNIGHT + 0.2, MIDNIGHT + 0.7));
  const bloom = prog(t, MIDNIGHT + 0.25, MIDNIGHT + 2.2);
  const note = prog(t, NOTE, NOTE + 0.6);
  const noteIn = backOut(note);
  const title = (k) => easeOut(prog(t, TITLE + k * 0.07, TITLE + 0.9 + k * 0.07));
  const year = easeOut(prog(t, YEAR, YEAR + 0.9));
  const warm = easeOut(prog(t, MIDNIGHT, MIDNIGHT + 1.5));
  return (
    <div className="ls">
      <div className="ls__wall" style={{ opacity: on }} />
      <div className="ls__warm" style={{ opacity: warm }} />
      {ORBS.map((o, i) => (
        <span key={i} className="ls__orb" style={{
          left: o.x + Math.sin(t * 0.4 + o.ph) * o.drift, top: o.y + Math.cos(t * 0.3 + o.ph) * o.drift,
          width: o.r * 2, height: o.r * 2, opacity: on * (0.35 + 0.25 * Math.sin(t * 0.8 + o.ph)),
          background: `radial-gradient(closest-side, rgba(${o.hue}, .55), rgba(${o.hue}, 0))`,
        }} />
      ))}
      {bloom > 0 && bloom < 1
        ? SPARKS.map((s, i) => {
          const d = s.d * easeOut(bloom);
          return <span key={i} className="ls__spark" style={{ left: 540 + Math.cos(s.a) * d, top: 470 + Math.sin(s.a) * d * 0.7, width: s.s, height: s.s, opacity: (1 - bloom) * 0.9 }} />;
        })
        : null}

      <div className="ls__top" style={{ opacity: on }}>
        <div className="ls__date">
          <span style={{ opacity: 1 - dateSwap, transform: `translateY(${-dateSwap * 20}px)` }}>Πέμπτη 31 Δεκεμβρίου</span>
          <span style={{ opacity: dateSwap, transform: `translateY(${(1 - dateSwap) * 20}px)` }}>Παρασκευή 1 Ιανουαρίου</span>
        </div>
        <Clock t={t} />
      </div>

      {note > 0 ? (
        <div className="ls__note" style={{ opacity: clamp(note * 2.5), transform: `translateY(${(1 - noteIn) * -60}px) scale(${0.9 + 0.1 * noteIn})` }}>
          <div className="ls__icon"><img src={LOGO_URL} alt="" /></div>
          <div className="ls__note-body">
            <div className="ls__note-head"><b>UBD</b><span>τώρα</span></div>
            <p>Καλή Χρονιά! ✨ Σας ευχόμαστε ένα 2027 γεμάτο υγεία, χαρά και δημιουργία!</p>
          </div>
        </div>
      ) : null}

      <div className="ls__wish">
        <h1>
          {'Καλή Χρονιά!'.split('').map((ch, k) => (
            <span key={k} style={{ opacity: title(k), transform: `translateY(${(1 - title(k)) * 24}px)`, filter: `blur(${(1 - title(k)) * 6}px)` }}>
              {ch === ' ' ? '\u00a0' : ch}
            </span>
          ))}
        </h1>
        <p style={{ opacity: year, letterSpacing: `${0.6 - 0.25 * year}em` }}>2027</p>
      </div>

      <div className="ls__bottom" style={{ opacity: on }}>
        <span className="ls__btn"><Flashlight size={46} strokeWidth={1.8} /></span>
        <span className="ls__btn"><Camera size={46} strokeWidth={1.8} /></span>
      </div>
      <div className="ls__home" style={{ opacity: on }} />
    </div>
  );
}
