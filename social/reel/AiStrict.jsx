import React from 'react';
import { LOGO_URL } from './Reel2026';

// Reel 1080×1920: kinetic typography, one hard sentence per screen, black background.
// Message: using AI without thinking is laziness; you are in control. Pure function of `t`.

export const AS_FPS = 30;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const easeOut = (x) => 1 - (1 - x) ** 3;

// tone: plain | red | strong | gold
const SCREENS = [
  { text: 'Έγραψες ένα prompt.', d: 1.6 },
  { text: 'Πάτησες enter.', d: 1.4 },
  { text: 'Το ανέβασες.', d: 1.4 },
  { text: 'Σε ένα λεπτό.', d: 2.1, quiet: true },
  { text: 'Αυτό δεν είναι έξυπνο.', d: 1.8 },
  { text: 'Είναι τεμπελιά.', d: 2.4, tone: 'red' },
  { text: 'Το AI δεν σκέφτεται για σένα.', d: 2.0 },
  { text: 'Δεν ξέρει την επιχείρησή σου.', d: 1.8 },
  { text: 'Δεν ξέρει τους πελάτες σου.', d: 1.8 },
  { text: 'Εσύ τους ξέρεις.', d: 2.1, tone: 'strong' },
  { text: 'Αν δεν ξέρεις να το ελέγξεις,', d: 1.9 },
  { text: 'μην το χρησιμοποιείς καθόλου.', d: 2.3, tone: 'strong' },
  { text: 'Αν ξέρεις:', d: 1.3 },
  { list: ['Ρώτα.', 'Διάβασε.', 'Διόρθωσε.', 'Βάλε τη σταλιά σου.'], d: 3.9 },
  { text: 'Η μοίρα της επιχείρησής σου είναι στα χέρια σου.', d: 3.0, tone: 'gold' },
  { text: 'Όχι στα χέρια ενός prompt.', d: 2.4, tone: 'gold' },
  { logo: true, d: 2.4, tone: 'gold' },
];
let acc = 0.3;
SCREENS.forEach((s) => {
  s.at = acc;
  acc += s.d;
});
export const AS_DURATION = Math.ceil((acc + 0.2) * 10) / 10;
const GOLD_AT = SCREENS.find((s) => s.tone === 'gold').at;
const WORD_GAP = 0.11;
const LIST_GAP = 0.75;

const Words = ({ text, t0, t }) =>
  text.split(' ').map((w, i) => {
    const k = easeOut(prog(t, t0 + i * WORD_GAP, t0 + i * WORD_GAP + 0.35));
    return (
      <span key={i} className="as__w" style={{ opacity: k, transform: `translateY(${(1 - k) * 26}px)`, filter: `blur(${(1 - k) * 10}px)` }}>
        {w}
      </span>
    );
  });

const Screen = ({ s, t }) => {
  const local = t - s.at;
  const out = 1 - easeOut(prog(t, s.at + s.d - 0.14, s.at + s.d));
  if (s.logo) {
    const k = easeOut(prog(local, 0.1, 0.8));
    return (
      <div className="as__screen" style={{ opacity: out }}>
        <img src={LOGO_URL} alt="" className="as__logo" style={{ opacity: k, transform: `scale(${0.92 + 0.08 * k})` }} />
        <p className="as__url" style={{ opacity: easeOut(prog(local, 0.6, 1.2)) }}>ubd.gr</p>
      </div>
    );
  }
  if (s.list) {
    return (
      <div className="as__screen" style={{ opacity: out }}>
        <div className="as__list">
          {s.list.map((w, i) => {
            const k = easeOut(prog(local, 0.1 + i * LIST_GAP, 0.45 + i * LIST_GAP));
            const last = i === s.list.length - 1;
            return (
              <div key={w} className={`as__item ${last ? 'as__item--last' : ''}`} style={{ opacity: k, transform: `translateX(${(1 - k) * -60}px)` }}>
                {w}
              </div>
            );
          })}
        </div>
      </div>
    );
  }
  const shake = s.tone === 'red' && local < 0.35 ? Math.sin(local * 80) * 14 * (1 - local / 0.35) : 0;
  const punch = s.tone === 'red' ? 1 + 0.12 * (1 - easeOut(prog(local, 0, 0.3))) : 1;
  return (
    <div className="as__screen" style={{ opacity: out, transform: `translateX(${shake}px) scale(${punch})` }}>
      <h1 className={`as__text as__text--${s.tone || 'plain'} ${s.quiet ? 'as__text--quiet' : ''}`}>
        <Words text={s.text} t0={s.at + 0.05} t={t} />
      </h1>
      {s.tone === 'strong' ? (
        <span className="as__bar" style={{ transform: `scaleX(${easeOut(prog(local, 0.45, 0.9))})` }} />
      ) : null}
    </div>
  );
};

export const AS_SFX = [
  ...SCREENS.flatMap((s) => {
    if (s.logo) return [{ t: s.at, kind: 'chime', pitch: 1, gain: 0.45 }];
    if (s.list) return s.list.map((_, i) => ({ t: s.at + 0.1 + i * LIST_GAP, kind: 'thud', pitch: 1 + i * 0.12, gain: 0.75 }));
    if (s.tone === 'red') return [{ t: s.at, kind: 'thud', pitch: 0.7, gain: 1 }, { t: s.at + 0.02, kind: 'buzz' }];
    if (s.tone === 'gold') return [{ t: s.at, kind: 'thud', pitch: 1.1, gain: 0.7 }];
    if (s.quiet) return [{ t: s.at, kind: 'thud', pitch: 0.85, gain: 0.55 }];
    return [{ t: s.at, kind: 'thud', pitch: s.tone === 'strong' ? 0.85 : 1, gain: s.tone === 'strong' ? 0.95 : 0.8 }];
  }),
  { t: GOLD_AT - 0.1, kind: 'pad', gain: 0.8 },
];

export const asImages = () => [LOGO_URL];

export default function AiStrict({ t }) {
  const gold = easeOut(prog(t, GOLD_AT - 0.3, GOLD_AT + 0.8));
  const current = SCREENS.find((s) => t >= s.at && t < s.at + s.d);
  const redFlash = SCREENS.filter((s) => s.tone === 'red').reduce((m, s) => (t >= s.at ? Math.max(m, 1 - prog(t, s.at, s.at + 0.5)) : m), 0);
  return (
    <div className="as">
      <div className="as__bg" />
      <div className="as__bg as__bg--gold" style={{ opacity: gold }} />
      <div className="as__red" style={{ opacity: redFlash * 0.35 }} />
      <div className="as__grain" />
      {current ? <Screen s={current} t={t} /> : null}
    </div>
  );
}
