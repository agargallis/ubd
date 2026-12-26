import React from 'react';
import { LOGO_URL } from './Reel2026';

// Reel 1080×1920: two ways to make the same Instagram post with AI.
// ✗ the quick way (one prompt, copy, publish in a minute)  vs  ✓ the right way
// (ask well, read, edit, add your own touch, then publish). Generic business, no real names.
// Pure function of `t` (seconds).

export const AI_FPS = 30;
export const AI_DURATION = 29.5;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const easeOut = (x) => 1 - (1 - x) ** 3;
const easeInOut = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const backOut = (x) => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;
const typed = (text, p) => text.slice(0, Math.round(text.length * clamp(p)));
const fade = (t, a, b, d = 0.5) => Math.min(easeOut(prog(t, a, a + d)), 1 - easeOut(prog(t, b - d, b)));

/* ---------- timeline ---------- */
const HOOK = [0, 3.6];
const WRONG = [3.6, 11.6];
const RIGHT = [11.6, 25.2];
const OUTRO = [25.2, 29.5];

// wrong
const W_TYPE = [4.2, 5.6];
const W_REPLY = 6.0;
const W_COPY = 7.2;
const W_POST = 7.8;
const W_PUBLISH = 8.9;
const W_STAMP = 9.6;

// right: four steps then publish
const STEP_LEN = 2.8;
const S0 = 12.0;
const stepAt = (k) => S0 + k * STEP_LEN;
const R_PUBLISH = stepAt(4) + 0.15;

const PROMPT_BAD = 'γράψε μου ένα post για την επιχείρησή μου';
const REPLY_BAD = '🚀✨ Ανακαλύψτε τη ΜΟΝΑΔΙΚΗ εμπειρία που αλλάζει τα πάντα!!! 🔥💯 Μην το χάσετε! #best #amazing #viral';
const PROMPT_GOOD = 'Γράψε ένα post για την επιχείρησή μου.\nΚοινό: οι πελάτες της γειτονιάς.\nΎφος: ζεστό, απλό, χωρίς υπερβολές.';
const DRAFT = [
  { s: 'Ανακαλύψτε τη ' },
  { c: 'μοναδική εμπειρία', r: 'φροντίδα' },
  { s: ' που βάζουμε κάθε μέρα σε ό,τι κάνουμε! ' },
  { c: '✨🔥🚀', r: '' },
  { s: ' Ελάτε να ' },
  { c: 'ζήσετε τη μαγεία', r: 'μας γνωρίσετε' },
  { s: '!' },
];
const TOUCH = 'Σας περιμένουμε, όπως πάντα, με ένα χαμόγελο.';
const STEPS = ['Ρωτάω σωστά', 'Διαβάζω & αναλύω', 'Επεξεργάζομαι', 'Βάζω τη σταλιά μου'];

/* ---------- pieces ---------- */
const Caret = ({ t }) => <span className="ai__caret" style={{ opacity: Math.floor(t * 2.5) % 2 ? 0 : 1 }} />;

const Hook = ({ t }) => {
  const k = fade(t, HOOK[0], HOOK[1] + 0.05, 0.45);
  const l1 = typed('Όλοι χρησιμοποιούν AI.', prog(t, 0.2, 1.4));
  const l2 = easeOut(prog(t, 1.8, 2.5));
  return (
    <div className="ai__center" style={{ opacity: k }}>
      <h1 className="ai__hook">{l1}{t < 1.6 ? <Caret t={t} /> : null}</h1>
      <h1 className="ai__hook ai__hook--accent" style={{ opacity: l2, transform: `translateY(${(1 - l2) * 30}px) scale(${0.94 + 0.06 * l2})` }}>
        Λίγοι το χρησιμοποιούν σωστά.
      </h1>
    </div>
  );
};

const Label = ({ ok, k }) => (
  <div className={`ai__label ${ok ? 'ai__label--ok' : 'ai__label--bad'}`} style={{ opacity: k, transform: `translateY(${(1 - k) * -20}px)` }}>
    <span className="ai__label-mark">{ok ? '✓' : '✕'}</span>
    {ok ? 'Ο σωστός τρόπος' : 'Ο γρήγορος τρόπος'}
  </div>
);

const Wrong = ({ t }) => {
  if (t < WRONG[0] - 0.1 || t > WRONG[1] + 0.1) return null;
  const k = fade(t, WRONG[0], WRONG[1], 0.3);
  const shake = t > W_STAMP && t < W_STAMP + 0.3 ? Math.sin(t * 90) * 10 * (1 - prog(t, W_STAMP, W_STAMP + 0.3)) : 0;
  const secs = Math.min(60, Math.round(60 * easeInOut(prog(t, W_TYPE[0], W_PUBLISH))));
  const reply = easeOut(prog(t, W_REPLY, W_REPLY + 0.4));
  const copy = fade(t, W_COPY, W_COPY + 0.8, 0.15);
  const post = backOut(prog(t, W_POST, W_POST + 0.7));
  const press = t > W_PUBLISH && t < W_PUBLISH + 0.25 ? 0.93 : 1;
  const stamp = prog(t, W_STAMP, W_STAMP + 0.28);
  return (
    <div className="ai__scene ai__scene--bad" style={{ opacity: k, transform: `translateX(${shake}px)` }}>
      <Label ok={false} k={easeOut(prog(t, WRONG[0], WRONG[0] + 0.4))} />
      <div className="ai__timer">⏱ {secs >= 60 ? '01:00' : `00:${String(secs).padStart(2, '0')}`}</div>
      <div className="ai__chat" style={{ opacity: 1 - 0.55 * post, transform: `scale(${1 - 0.06 * post})` }}>
        <div className="ai__bubble ai__bubble--me">{typed(PROMPT_BAD, prog(t, ...W_TYPE))}{t < W_TYPE[1] + 0.2 ? <Caret t={t} /> : null}</div>
        <div className="ai__bubble ai__bubble--ai" style={{ opacity: reply, transform: `translateY(${(1 - reply) * 24}px)` }}>
          {REPLY_BAD}
          <span className="ai__copy" style={{ opacity: 0.5 + copy * 0.5, background: copy > 0.1 ? 'rgba(255,255,255,.22)' : 'transparent' }}>
            {copy > 0.5 ? 'Αντιγράφηκε ✓' : 'Αντιγραφή'}
          </span>
        </div>
      </div>
      {t > W_POST ? (
        <div className="ai__post ai__post--bad" style={{ transform: `translate(-50%, ${(1 - post) * 500}px) rotate(${(1 - post) * 6}deg)` }}>
          <div className="ai__post-head"><span className="ai__avatar" />η_επιχείρησή_μου</div>
          <div className="ai__post-img ai__post-img--bad" />
          <p className="ai__post-text">{REPLY_BAD}</p>
          <div className="ai__publish" style={{ transform: `scale(${press})` }}>Δημοσίευση</div>
        </div>
      ) : null}
      {stamp > 0 ? (
        <div className="ai__stamp" style={{ opacity: Math.min(1, stamp * 2), transform: `translate(-50%, -50%) rotate(-12deg) scale(${2.2 - 1.2 * easeOut(stamp)})` }}>
          ΛΑΘΟΣ
        </div>
      ) : null}
    </div>
  );
};

const Draft = ({ t }) => {
  const mark = (i) => easeOut(prog(t, stepAt(1) + 0.5 + i * 0.5, stepAt(1) + 1.0 + i * 0.5));
  const edit = (i) => prog(t, stepAt(2) + 0.3 + i * 0.65, stepAt(2) + 1.2 + i * 0.65);
  let ci = -1;
  return (
    <p className="ai__draft">
      {DRAFT.map((seg, i) => {
        if (seg.s) return <span key={i}>{seg.s}</span>;
        ci += 1;
        const m = mark(ci);
        const e = edit(ci);
        const gone = e > 0.5;
        return (
          <span key={i} className="ai__seg">
            {!gone ? (
              <span className="ai__cliche" style={{ textDecorationColor: e > 0 ? `rgba(255, 107, 107, ${Math.min(1, e * 3)})` : 'transparent', opacity: 1 - Math.max(0, e - 0.3) * 4 }}>
                {seg.c}
                <span className="ai__ring" style={{ opacity: m * (1 - clamp(e * 3)), transform: `scale(${1.25 - 0.25 * m})` }} />
              </span>
            ) : null}
            {gone && seg.r ? <span className="ai__fix">{typed(seg.r, (e - 0.5) * 2)}</span> : null}
          </span>
        );
      })}
    </p>
  );
};

const Right = ({ t }) => {
  if (t < RIGHT[0] - 0.1 || t > RIGHT[1] + 0.1) return null;
  const k = fade(t, RIGHT[0], RIGHT[1], 0.35);
  const step = clamp(Math.floor((t - S0) / STEP_LEN), -1, 3);
  const prompt = typed(PROMPT_GOOD, prog(t, stepAt(0) + 0.3, stepAt(0) + 2.4));
  const draftIn = easeOut(prog(t, stepAt(1), stepAt(1) + 0.5));
  const touch = typed(TOUCH, prog(t, stepAt(3) + 0.4, stepAt(3) + 2.3));
  const pub = easeOut(prog(t, R_PUBLISH - 0.3, R_PUBLISH + 0.2));
  const press = t > R_PUBLISH + 0.35 && t < R_PUBLISH + 0.6 ? 0.93 : 1;
  const done = backOut(prog(t, R_PUBLISH + 0.6, R_PUBLISH + 1.1));
  const title = step >= 0 ? `${step + 1}. ${STEPS[step]}` : '';
  const titleK = step >= 0 ? easeOut(prog(t, stepAt(step), stepAt(step) + 0.5)) : 0;
  return (
    <div className="ai__scene ai__scene--ok" style={{ opacity: k }}>
      <Label ok k={easeOut(prog(t, RIGHT[0], RIGHT[0] + 0.4))} />
      <div className="ai__steps">
        {STEPS.map((s, i) => {
          const on = t >= stepAt(i);
          const active = i === step && t < R_PUBLISH - 0.2;
          return (
            <div key={s} className={`ai__step ${on ? 'is-on' : ''} ${active ? 'is-active' : ''}`}>
              <span className="ai__step-n">{on && (i < step || t >= R_PUBLISH - 0.2) ? '✓' : i + 1}</span>
              <span className="ai__step-l">{s}</span>
            </div>
          );
        })}
      </div>
      <div className="ai__step-title" style={{ opacity: titleK * (1 - pub), transform: `translateY(${(1 - titleK) * 16}px)` }}>{title}</div>
      <div className="ai__card">
        {step <= 0 ? (
          <div className="ai__bubble ai__bubble--me ai__bubble--good">{prompt}{step === 0 && prompt.length < PROMPT_GOOD.length ? <Caret t={t} /> : null}</div>
        ) : (
          <div style={{ opacity: draftIn, transform: `translateY(${(1 - draftIn) * 20}px)` }}>
            <div className="ai__post-head ai__post-head--ok"><span className="ai__avatar ai__avatar--ok" />η_επιχείρησή_μου</div>
            <Draft t={t} />
            {t > stepAt(3) ? <p className="ai__touch">{touch}{touch.length < TOUCH.length ? <Caret t={t} /> : null}</p> : null}
          </div>
        )}
        {pub > 0 ? (
          <div className="ai__publish ai__publish--ok" style={{ opacity: pub, transform: `scale(${press})` }}>
            {done > 0 ? <span className="ai__check" style={{ transform: `scale(${done})` }}>✓</span> : null}
            {done > 0.3 ? 'Δημοσιεύτηκε' : 'Δημοσίευση'}
          </div>
        ) : null}
      </div>
    </div>
  );
};

const Outro = ({ t }) => {
  if (t < OUTRO[0] - 0.1) return null;
  const a = easeOut(prog(t, OUTRO[0] + 0.2, OUTRO[0] + 1.0));
  const b = easeOut(prog(t, OUTRO[0] + 1.2, OUTRO[0] + 2.0));
  const c = easeOut(prog(t, OUTRO[0] + 2.2, OUTRO[0] + 3.0));
  return (
    <div className="ai__center">
      <h1 className="ai__hook" style={{ opacity: a, transform: `translateY(${(1 - a) * 30}px)` }}>Το AI είναι εργαλείο.</h1>
      <h1 className="ai__hook ai__hook--accent" style={{ opacity: b, transform: `translateY(${(1 - b) * 30}px) scale(${0.94 + 0.06 * b})` }}>Η διαφορά είσαι εσύ.</h1>
      <img src={LOGO_URL} alt="" className="ai__logo" style={{ opacity: c, transform: `translateY(${(1 - c) * 20}px)` }} />
    </div>
  );
};

export const AI_SFX = [
  // hook: typing, then a soft hit on the second line
  ...Array.from({ length: 12 }, (_, i) => ({ t: 0.22 + i * 0.1, kind: 'key', pitch: 0.9 + (i % 3) * 0.1, gain: 0.8 })),
  { t: 1.75, kind: 'whoosh', gain: 0.45 },
  { t: 1.85, kind: 'pop', pitch: 0.8, gain: 0.45 },
  // the quick way: hurried typing, instant reply, copy, publish, buzzer
  { t: WRONG[0], kind: 'whoosh', gain: 0.35 },
  ...Array.from({ length: 20 }, (_, i) => ({ t: W_TYPE[0] + i * 0.068, kind: 'key', pitch: 1 + (i % 4) * 0.08, gain: 0.8 })),
  { t: W_REPLY, kind: 'pop', pitch: 1.3, gain: 0.4 },
  { t: W_COPY + 0.05, kind: 'click' },
  { t: W_POST, kind: 'whoosh', gain: 0.4 },
  { t: W_PUBLISH + 0.02, kind: 'click' },
  { t: W_STAMP, kind: 'buzz' },
  // the right way: a calm note per step, typing, a clean ding at the end
  { t: RIGHT[0], kind: 'whoosh', gain: 0.35 },
  ...[0, 1, 2, 3].map((k) => ({ t: stepAt(k), kind: 'glock', pitch: [1, 1.12, 1.26, 1.5][k], gain: 0.4 })),
  ...Array.from({ length: 21 }, (_, i) => ({ t: stepAt(0) + 0.32 + i * 0.1, kind: 'key', pitch: 0.85 + (i % 3) * 0.06, gain: 0.45 })),
  ...[0, 1, 2].map((i) => ({ t: stepAt(1) + 0.5 + i * 0.5, kind: 'tick', pitch: 1.2, gain: 0.35 })),
  ...[0, 1, 2].map((i) => ({ t: stepAt(2) + 0.75 + i * 0.65, kind: 'click', gain: 0.6 })),
  ...Array.from({ length: 19 }, (_, i) => ({ t: stepAt(3) + 0.42 + i * 0.1, kind: 'key', pitch: 0.9 + (i % 3) * 0.06, gain: 0.4 })),
  { t: R_PUBLISH + 0.37, kind: 'click' },
  { t: R_PUBLISH + 0.6, kind: 'ding' },
  // outro
  { t: OUTRO[0], kind: 'whoosh', gain: 0.35 },
  { t: OUTRO[0] + 1.2, kind: 'chime', pitch: 1.0, gain: 0.45 },
  { t: OUTRO[0] + 2.2, kind: 'pop', pitch: 1.1, gain: 0.35 },
];

export const aiImages = () => [LOGO_URL];

export default function AiRight({ t }) {
  const warm = easeInOut(prog(t, RIGHT[0] - 0.4, RIGHT[0] + 0.8));
  const cold = t >= WRONG[0] - 0.2 && t < RIGHT[0] ? easeOut(prog(t, WRONG[0] - 0.3, WRONG[0] + 0.5)) : 0;
  return (
    <div className="ai">
      <div className="ai__bg" />
      <div className="ai__bg ai__bg--cold" style={{ opacity: cold }} />
      <div className="ai__bg ai__bg--warm" style={{ opacity: warm }} />
      <Hook t={t} />
      <Wrong t={t} />
      <Right t={t} />
      <Outro t={t} />
    </div>
  );
}
