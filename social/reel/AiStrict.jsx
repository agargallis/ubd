import React from 'react';
import { LOGO_URL } from './Reel2026';
import POSTER_SUMMER from '../assets/ai-posters/summer.jpg';
import POSTER_FOUNDER from '../assets/ai-posters/founder.jpg';
import POSTER_STOP from '../assets/ai-posters/stop.jpg';

// Reel 1080×1920: one hard sentence per screen, each with its own small animated object
// (prompt box, enter key, upload, stopwatch, bulb, glitch, switch, checklist…), varied
// backgrounds and entrances. Message: AI without judgement is laziness; you are in control.
// Pure function of `t`.

export const AS_FPS = 30;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const easeOut = (x) => 1 - (1 - x) ** 3;
const easeInOut = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const backOut = (x) => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;
const typed = (s, p) => s.slice(0, Math.round(s.length * clamp(p)));

// bg: dark | light | red | gold ; enter: up | zoom | left | drop ; vis: visual key ; top: visual above text
const SCREENS = [
  { text: 'Χρησιμοποιείς AI στην επιχείρησή σου;', d: 2.2, vis: 'ask', top: true, enter: 'zoom', pal: 'violet' },
  { text: 'Τότε δες αυτό μέχρι το τέλος.', d: 1.9, vis: 'eyes', top: true, enter: 'up', bg: 'light', pal: 'light' },
  { text: 'Έγραψες ένα prompt.', d: 1.9, vis: 'prompt', top: true, enter: 'up', pal: 'teal' },
  { text: 'Πάτησες enter.', d: 1.5, vis: 'enter', top: true, enter: 'zoom', pal: 'blue' },
  { text: 'Το ανέβασες.', d: 2.0, vis: 'upload', top: true, enter: 'left', pal: 'indigo' },
  { text: 'Σε ένα λεπτό.', d: 1.8, vis: 'watch', top: true, enter: 'up', pal: 'maroon' },
  { text: 'Αυτό δεν είναι έξυπνο.', d: 1.8, vis: 'bulb', top: true, enter: 'drop', bg: 'light', pal: 'light' },
  { text: 'Είναι τεμπελιά.', d: 2.5, vis: 'glitch', enter: 'zoom', big: true, pal: 'red' },
  { text: 'Το AI δεν σκέφτεται για σένα.', d: 2.4, vis: 'think', top: true, enter: 'up', pal: 'purple' },
  { text: 'Δεν ξέρει την επιχείρησή σου, ούτε τους πελάτες σου.', d: 2.4, vis: 'people', top: true, enter: 'left', pal: 'slate' },
  { text: 'Εσύ τους ξέρεις.', d: 2.0, vis: 'peopleGold', top: true, enter: 'zoom', bg: 'light', pal: 'light' },
  { text: 'Αν δεν ξέρεις να το ελέγξεις, μην το χρησιμοποιείς καθόλου.', d: 2.8, vis: 'switchOff', top: true, enter: 'up', pal: 'green' },
  { head: 'Αν ξέρεις:', list: ['Ρώτα.', 'Διάβασε.', 'Διόρθωσε.', 'Βάλε τη σταλιά σου.'], d: 3.6, enter: 'up', pal: 'deep' },
  { text: 'Η μοίρα της επιχείρησής σου είναι στα χέρια σου.', d: 2.6, vis: 'control', top: true, enter: 'up', bg: 'gold', pal: 'gold' },
  { text: 'Όχι στα χέρια ενός prompt.', d: 2.1, vis: 'promptFall', top: true, enter: 'drop', bg: 'gold', pal: 'gold' },
  { text: 'Αποθήκευσέ το.', sub: 'Για την επόμενη φορά που θα πας να πατήσεις enter.', d: 3.4, vis: 'save', top: true, enter: 'zoom', bg: 'gold', pal: 'gold', logo: true },
];
let acc = 0.25;
SCREENS.forEach((s) => {
  s.at = acc;
  acc += s.d;
});
export const AS_DURATION = Math.ceil((acc + 0.2) * 10) / 10;
const WORD_GAP = 0.1;
const LIST_GAP = 0.7;

/* ---------- small visuals (all centred in a 900×520 box) ---------- */
const PromptBox = ({ l, text = 'γράψε μου ένα post για την επιχείρησή μου', fall = 0 }) => {
  const p = typed(text, prog(l, 0.25, 1.35));
  const send = l > 1.45 ? 1 : 0;
  return (
    <div className="as__prompt" style={fall ? { transform: `scale(${1 - 0.25 * clamp((fall - 0.4) / 0.6)}) rotate(${-4 * clamp((fall - 0.4) / 0.6)}deg)`, opacity: 1 - clamp((fall - 0.5) / 0.5) * 0.85, filter: `grayscale(1) blur(${clamp((fall - 0.6) / 0.4) * 6}px)` } : null}>
      <span className="as__prompt-text">{fall ? text : p}{!fall && l < 1.45 ? <i className="as__caret" style={{ opacity: Math.floor(l * 3) % 2 ? 0 : 1 }} /> : null}</span>
      <span className={`as__send ${send ? 'is-on' : ''}`}>↑</span>
      {fall ? <span className="as__strike" style={{ transform: `scaleX(${easeOut(clamp(fall * 4))})` }} /> : null}
    </div>
  );
};

const EnterKey = ({ l }) => {
  const down = l > 0.45 && l < 0.75 ? 1 : 0;
  const ring = prog(l, 0.5, 1.2);
  return (
    <div className="as__keywrap">
      <span className="as__ring" style={{ opacity: (1 - ring) * (ring > 0 ? 1 : 0), transform: `scale(${0.8 + ring * 0.9})` }} />
      <div className="as__key" style={{ transform: `translateY(${down * 18}px)`, boxShadow: down ? '0 4px 0 #2a2a2a' : '0 22px 0 #2a2a2a, 0 30px 40px rgba(0,0,0,.5)' }}>
        enter <b>↵</b>
      </div>
    </div>
  );
};

const Upload = ({ l }) => {
  const p = easeInOut(prog(l, 0.3, 1.1));
  const done = l > 1.15;
  return (
    <div className="as__upload">
      <div className="as__up-card" style={{ transform: `rotate(${-3 + Math.sin(l * 2) * 1.5}deg) scale(${0.9 + 0.1 * easeOut(prog(l, 0, 0.4))})` }}>
        <img src={POSTER_SUMMER} alt="" />
        {done ? <span className="as__up-done" style={{ transform: `scale(${backOut(prog(l, 1.15, 1.45))})` }}>✓</span> : null}
      </div>
      <div className="as__bar-track"><span className="as__bar-fill" style={{ transform: `scaleX(${p})` }} /></div>
      <div className="as__up-label">{done ? 'Δημοσιεύτηκε' : `Ανέβασμα… ${Math.round(p * 100)}%`}</div>
    </div>
  );
};

const Watch = ({ l }) => {
  const p = easeInOut(prog(l, 0.2, 1.2));
  const R = 190;
  const C = 2 * Math.PI * R;
  return (
    <div className="as__watch">
      <svg width="460" height="460" viewBox="0 0 460 460">
        <circle cx="230" cy="230" r={R} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="22" />
        <circle cx="230" cy="230" r={R} fill="none" stroke="#fff" strokeWidth="22" strokeLinecap="round" strokeDasharray={`${C * p} ${C}`} transform="rotate(-90 230 230)" />
      </svg>
      <span className="as__watch-n">{Math.round(p * 60)}″</span>
    </div>
  );
};

const Bulb = ({ l }) => {
  // on, flickers, dies
  const flick = l < 0.3 ? 1 : l < 1.1 ? (Math.sin(l * 70) > 0.2 ? 1 : 0.15) * (1 - prog(l, 0.6, 1.1) * 0.5) : 0;
  return (
    <svg width="360" height="480" viewBox="0 0 360 480" className="as__bulb">
      <defs>
        <radialGradient id="as-bulb"><stop offset="0" stopColor="#fff6c2" /><stop offset="1" stopColor="#ffcc33" stopOpacity="0" /></radialGradient>
      </defs>
      <circle cx="180" cy="180" r="170" fill="url(#as-bulb)" opacity={flick * 0.9} />
      <path d="M180 40 C100 40 50 100 50 170 C50 230 95 265 115 300 L120 340 L240 340 L245 300 C265 265 310 230 310 170 C310 100 260 40 180 40 Z" fill={flick > 0.5 ? '#ffe680' : '#d7d7d2'} stroke="#151515" strokeWidth="12" />
      <path d="M150 340 L150 260 L180 230 L210 260 L210 340" fill="none" stroke="#151515" strokeWidth="9" opacity=".6" />
      <rect x="120" y="350" width="120" height="26" rx="8" fill="#151515" />
      <rect x="128" y="384" width="104" height="26" rx="8" fill="#151515" />
      <rect x="148" y="418" width="64" height="24" rx="10" fill="#151515" />
    </svg>
  );
};

const Think = ({ l }) => {
  const q = backOut(prog(l, 0.9, 1.25));
  return (
    <div className="as__think">
      <div className="as__poster as__poster--stop" style={{ transform: `rotate(${3 - easeOut(prog(l, 0, 0.5)) * 1}deg) scale(${0.85 + 0.15 * easeOut(prog(l, 0, 0.5))})` }}>
        <img src={POSTER_STOP} alt="" />
      </div>
      <span className="as__qbubble as__qbubble--think" style={{ transform: `scale(${q})` }}>?</span>
    </div>
  );
};

const Cross = ({ l, at = 0.5 }) => {
  const p = prog(l, at, at + 0.35);
  const q = prog(l, at + 0.25, at + 0.6);
  return (
    <svg className="as__cross" width="420" height="420" viewBox="0 0 420 420">
      <line x1="60" y1="60" x2={60 + 300 * p} y2={60 + 300 * p} stroke="#ff3b30" strokeWidth="30" strokeLinecap="round" opacity={p > 0 ? 1 : 0} />
      <line x1="360" y1="60" x2={360 - 300 * q} y2={60 + 300 * q} stroke="#ff3b30" strokeWidth="30" strokeLinecap="round" opacity={q > 0 ? 1 : 0} />
    </svg>
  );
};

const Shop = ({ l }) => (
  <div className="as__iconbox">
    <svg width="380" height="360" viewBox="0 0 380 360">
      <path d="M30 120 L60 40 L320 40 L350 120 Z" fill="#f5f5f2" />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M${30 + i * 64} 120 a32 32 0 0 0 64 0`} fill={i % 2 ? '#f5f5f2' : '#bdbdb6'} />
      ))}
      <rect x="50" y="160" width="280" height="180" rx="10" fill="none" stroke="#f5f5f2" strokeWidth="16" />
      <rect x="90" y="220" width="80" height="120" fill="#f5f5f2" />
      <rect x="205" y="210" width="90" height="70" rx="6" fill="#f5f5f2" opacity=".6" />
    </svg>
    <Cross l={l} />
  </div>
);

const Person = ({ c = '#f5f5f2', s = 1, style }) => (
  <svg width={150 * s} height={190 * s} viewBox="0 0 150 190" style={style}>
    <circle cx="75" cy="50" r="40" fill={c} />
    <path d="M10 185 C10 120 40 100 75 100 C110 100 140 120 140 185 Z" fill={c} />
  </svg>
);

const People = ({ l, gold }) => (
  <div className="as__iconbox">
    <div className="as__people">
      {[0, 1, 2].map((i) => {
        const k = backOut(prog(l, 0.15 + i * 0.22, 0.5 + i * 0.22));
        const lit = gold && l > 0.7 + i * 0.25;
        return (
          <div key={i} className="as__person" style={{ transform: `scale(${k})` }}>
            {lit ? <span className="as__heart" style={{ transform: `translateY(${-prog(l, 0.7 + i * 0.25, 1.1 + i * 0.25) * 30}px)` }}>✓</span> : null}
            <Person c={gold ? (lit ? '#c9953f' : '#1a1a1a') : '#f5f5f2'} s={i === 1 ? 1.25 : 1} />
          </div>
        );
      })}
    </div>
    {gold ? null : <Cross l={l} at={0.8} />}
  </div>
);

const Switch = ({ l, mode }) => {
  // mode: on | off | gold
  let on = 1;
  if (mode === 'off') on = 1 - easeInOut(prog(l, 1.2, 1.55));
  if (mode === 'gold') on = easeInOut(prog(l, 0.2, 0.55));
  const col = mode === 'gold' ? '#f2cf7c' : '#34c759';
  return (
    <div className="as__switch-wrap">
      <span className="as__switch-label">AI</span>
      <div className="as__switch" style={{ background: on > 0.5 ? col : '#3a3a3a' }}>
        <span className="as__knob" style={{ transform: `translateX(${on * 200}px)` }} />
      </div>
      <span className="as__switch-state" style={{ color: on > 0.5 ? col : '#8a8a8a' }}>{on > 0.5 ? 'ON' : 'OFF'}</span>
    </div>
  );
};

const Control = ({ l }) => {
  const p = easeInOut(prog(l, 0.5, 1.8));
  return (
    <div className="as__control">
      <div className="as__control-head"><span>Έλεγχος</span><b>{Math.round(p * 100)}%</b></div>
      <div className="as__ctrack">
        <span className="as__cfill" style={{ transform: `scaleX(${p})` }} />
        <span className="as__chand" style={{ left: `${p * 100}%` }}>✋</span>
      </div>
    </div>
  );
};

const Ask = ({ l }) => (
  <div className="as__ask">
    <span className="as__spark as__spark--big" style={{ transform: `scale(${backOut(prog(l, 0.05, 0.5))}) rotate(${l * 40}deg)` }}>✦</span>
    <span className="as__qbubble" style={{ transform: `scale(${backOut(prog(l, 0.5, 0.85))})` }}>?</span>
  </div>
);

const Eyes = ({ l }) => {
  const look = Math.sin(l * 3) * 18;
  return (
    <div className="as__eyes" style={{ transform: `scale(${backOut(prog(l, 0.05, 0.45))})` }}>
      {[0, 1].map((i) => (
        <span key={i} className="as__eye">
          <i style={{ transform: `translate(${look}px, 8px) scaleY(${l > 1.2 && l < 1.35 ? 0.1 : 1})` }} />
        </span>
      ))}
    </div>
  );
};

const Save = ({ l }) => {
  const tap = l > 0.55 && l < 0.75 ? 0.85 : 1;
  const fill = l > 0.65;
  const burst = prog(l, 0.65, 1.2);
  return (
    <div className="as__save">
      <span className="as__burst" style={{ opacity: (1 - burst) * (burst > 0 ? 1 : 0), transform: `scale(${0.6 + burst})` }} />
      <svg width="240" height="300" viewBox="0 0 240 300" style={{ transform: `scale(${tap * backOut(prog(l, 0.05, 0.45))})` }}>
        <path d="M30 20 H210 V280 L120 205 L30 280 Z" fill={fill ? '#f2cf7c' : 'none'} stroke="#f2cf7c" strokeWidth="18" strokeLinejoin="round" />
      </svg>
      <span className="as__finger" style={{ opacity: l > 0.2 && l < 1.1 ? 1 : 0, transform: `translate(${(1 - easeOut(prog(l, 0.2, 0.55))) * 120}px, ${(1 - easeOut(prog(l, 0.2, 0.55))) * 120}px)` }}>👆</span>
    </div>
  );
};

const VIS = {
  ask: (l) => <Ask l={l} />,
  eyes: (l) => <Eyes l={l} />,
  save: (l) => <Save l={l} />,
  logo: (l) => <img src={LOGO_URL} alt="" className="as__logo as__logo--small" style={{ opacity: easeOut(prog(l, 0.05, 0.5)), transform: `scale(${0.9 + 0.1 * easeOut(prog(l, 0.05, 0.5))})` }} />,
  prompt: (l) => <PromptBox l={l} />,
  enter: (l) => <EnterKey l={l} />,
  upload: (l) => <Upload l={l} />,
  watch: (l) => <Watch l={l} />,
  bulb: (l) => <Bulb l={l} />,
  think: (l) => <Think l={l} />,
  shop: (l) => <Shop l={l} />,
  people: (l) => <People l={l} />,
  peopleGold: (l) => <People l={l} gold />,
  switchOn: (l) => <Switch l={l} mode="on" />,
  switchOff: (l) => <Switch l={l} mode="off" />,
  switchGold: (l) => <Switch l={l} mode="gold" />,
  control: (l) => <Control l={l} />,
  promptFall: (l) => <PromptBox l={9} text="γράψε μου ένα post…" fall={easeInOut(prog(l, 0.7, 1.6))} />,
};

/* ---------- text ---------- */
const Words = ({ text, t0, t }) =>
  text.split(' ').map((w, i) => {
    const k = easeOut(prog(t, t0 + i * WORD_GAP, t0 + i * WORD_GAP + 0.35));
    return (
      <span key={i} className="as__w" style={{ opacity: k, transform: `translateY(${(1 - k) * 26}px)`, filter: `blur(${(1 - k) * 10}px)` }}>
        {w}
      </span>
    );
  });

const enterStyle = (kind, k) => {
  if (kind === 'zoom') return { transform: `scale(${1.25 - 0.25 * k})`, opacity: k };
  if (kind === 'left') return { transform: `translateX(${(1 - k) * 260}px)`, opacity: k };
  if (kind === 'drop') return { transform: `translateY(${(1 - k) * -220}px)`, opacity: k };
  return { transform: `translateY(${(1 - k) * 200}px)`, opacity: k };
};

const Glitch = ({ s, t, l }) => {
  const j = l < 0.9 ? 1 : 0.15;
  const off = (k) => Math.round(Math.sin(t * 53 + k) * 16 * j);
  return (
    <h1 className="as__text as__text--red as__glitch">
      <span className="as__gl as__gl--c" style={{ transform: `translate(${off(1)}px, ${off(2) / 3}px)` }}>{s.text}</span>
      <span className="as__gl as__gl--r" style={{ transform: `translate(${-off(3)}px, ${off(4) / 3}px)` }}>{s.text}</span>
      <span className="as__gl as__gl--m" style={{ clipPath: j > 0.5 ? `inset(${40 + off(5) * 2}% 0 ${30 - off(6)}% 0)` : 'none', transform: `translateX(${off(7) * 2}px)` }}>{s.text}</span>
      <span className="as__gl-base">{s.text}</span>
    </h1>
  );
};

const Screen = ({ s, t }) => {
  const l = t - s.at;
  const out = 1 - easeOut(prog(t, s.at + s.d - 0.16, s.at + s.d));
  const k = easeOut(prog(l, 0, 0.45));
  const wrap = { opacity: out };
  if (s.logo && !s.text) {
    const a = easeOut(prog(l, 0.1, 0.8));
    return (
      <div className="as__screen" style={wrap}>
        <img src={LOGO_URL} alt="" className="as__logo" style={{ opacity: a, transform: `scale(${0.92 + 0.08 * a})` }} />
        <p className="as__url" style={{ opacity: easeOut(prog(l, 0.6, 1.2)) }}>ubd.gr</p>
      </div>
    );
  }
  if (s.list) {
    return (
      <div className="as__screen" style={wrap}>
        <div className="as__list">
          {s.head ? <div className="as__head" style={{ opacity: easeOut(prog(l, 0, 0.35)) }}>{s.head}</div> : null}
          {s.list.map((w, i) => {
            const a = easeOut(prog(l, 0.35 + i * LIST_GAP, 0.7 + i * LIST_GAP));
            const tick = prog(l, 0.6 + i * LIST_GAP, 0.9 + i * LIST_GAP);
            const last = i === s.list.length - 1;
            return (
              <div key={w} className={`as__item ${last ? 'as__item--last' : ''}`} style={{ opacity: a, transform: `translateX(${(1 - a) * -60}px)` }}>
                <svg className="as__box" width="96" height="96" viewBox="0 0 96 96">
                  <rect x="6" y="6" width="84" height="84" rx="20" fill={tick > 0 ? (last ? '#f2cf7c' : '#f5f5f2') : 'none'} stroke={last ? '#f2cf7c' : '#f5f5f2'} strokeWidth="8" />
                  <path d="M26 50 L42 64 L70 32" fill="none" stroke="#0b0b0b" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="70" strokeDashoffset={70 * (1 - tick)} />
                </svg>
                {w}
              </div>
            );
          })}
        </div>
      </div>
    );
  }
  const vis = s.vis && s.vis !== 'glitch' ? VIS[s.vis](l) : null;
  const text = s.vis === 'glitch' ? (
    <Glitch s={s} t={t} l={l} />
  ) : (
    <h1 className={`as__text ${s.bg === 'gold' ? 'as__text--gold' : ''} ${s.bg === 'light' ? 'as__text--dark' : ''}`}>
      <Words text={s.text} t0={s.at + 0.12} t={t} />
    </h1>
  );
  const sub = s.sub ? (
    <p className="as__sub" style={{ opacity: easeOut(prog(l, 0.9, 1.5)), transform: `translateY(${(1 - easeOut(prog(l, 0.9, 1.5))) * 20}px)` }}>{s.sub}</p>
  ) : null;
  const shake = s.big && l < 0.4 ? Math.sin(l * 80) * 16 * (1 - l / 0.4) : 0;
  return (
    <div className="as__screen" style={{ ...wrap, transform: `translateX(${shake}px)` }}>
      {s.vis === 'glitch' ? (
        <div className="as__wall">
          {[[POSTER_SUMMER, -330, -360, -9], [POSTER_FOUNDER, 320, 330, 8]].map(([src, x, y, r], i) => {
            const a = easeOut(prog(l, 0.05 + i * 0.12, 0.45 + i * 0.12));
            const st = backOut(prog(l, 0.55 + i * 0.2, 0.8 + i * 0.2));
            return (
              <div key={i} className="as__poster as__poster--wall" style={{ transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y + (1 - a) * (i ? 400 : -400)}px)) rotate(${r}deg)`, opacity: a }}>
                <img src={src} alt="" />
                <span className="as__aistamp" style={{ opacity: st > 0 ? 1 : 0, transform: `translate(-50%, -50%) rotate(-14deg) scale(${2 - st})` }}>AI</span>
              </div>
            );
          })}
        </div>
      ) : null}
      <div className="as__stack" style={enterStyle(s.enter, k)}>
        {s.top ? <div className="as__vis">{vis}</div> : null}
        {text}
        {sub}
        {s.logo ? <img src={LOGO_URL} alt="" className="as__logo as__logo--end" style={{ opacity: easeOut(prog(l, 1.5, 2.1)), transform: `translateY(${(1 - easeOut(prog(l, 1.5, 2.1))) * 20}px)` }} /> : null}
        {!s.top && vis ? <div className="as__vis">{vis}</div> : null}
      </div>
    </div>
  );
};

export const AS_SFX = [
  ...SCREENS.flatMap((s) => {
    const at = s.at;
    if (s.logo) return [{ t: at, kind: 'chime', pitch: 1, gain: 0.45 }];
    if (s.list) return s.list.flatMap((_, i) => [
      { t: at + 0.35 + i * LIST_GAP, kind: 'thud', pitch: 1 + i * 0.1, gain: 0.6 },
      { t: at + 0.62 + i * LIST_GAP, kind: 'glock', pitch: [1, 1.12, 1.26, 1.5][i], gain: 0.4 },
    ]);
    const base = [{ t: at, kind: 'whoosh', gain: 0.28 }];
    switch (s.vis) {
      case 'prompt': return [...base, ...Array.from({ length: 11 }, (_, i) => ({ t: at + 0.27 + i * 0.1, kind: 'key', pitch: 0.95 + (i % 3) * 0.07, gain: 0.7 }))];
      case 'enter': return [...base, { t: at + 0.45, kind: 'thud', pitch: 1.3, gain: 0.8 }, { t: at + 0.46, kind: 'click' }];
      case 'upload': return [...base, { t: at + 1.15, kind: 'pop', pitch: 1.2, gain: 0.45 }];
      case 'watch': return [...base, ...Array.from({ length: 8 }, (_, i) => ({ t: at + 0.25 + i * 0.12, kind: 'tick', pitch: 1.3, gain: 0.45 })), { t: at + 1.25, kind: 'thud', pitch: 0.9, gain: 0.6 }];
      case 'bulb': return [{ t: at, kind: 'click' }, { t: at + 0.4, kind: 'filament', pitch: 1.1 }, { t: at + 0.7, kind: 'filament', pitch: 0.9 }, { t: at + 1.1, kind: 'thud', pitch: 0.8, gain: 0.55 }];
      case 'glitch': return [{ t: at, kind: 'thud', pitch: 0.65, gain: 1 }, { t: at + 0.02, kind: 'buzz' }, { t: at + 0.6, kind: 'thud', pitch: 1.2, gain: 0.6 }, { t: at + 0.8, kind: 'thud', pitch: 1.3, gain: 0.6 }];
      case 'think': return [...base, { t: at + 0.9, kind: 'pop', pitch: 0.7, gain: 0.5 }];
      case 'shop': return [...base, { t: at + 0.5, kind: 'cut', gain: 0.5 }, { t: at + 0.75, kind: 'cut', gain: 0.5 }];
      case 'people': return [...base, ...[0, 1, 2].map((i) => ({ t: at + 0.15 + i * 0.22, kind: 'pop', pitch: 1 + i * 0.1, gain: 0.3 })), { t: at + 0.8, kind: 'cut', gain: 0.5 }, { t: at + 1.05, kind: 'cut', gain: 0.5 }];
      case 'peopleGold': return [{ t: at, kind: 'thud', pitch: 0.85, gain: 0.8 }, ...[0, 1, 2].map((i) => ({ t: at + 0.7 + i * 0.25, kind: 'glock', pitch: [1.26, 1.5, 2][i], gain: 0.4 }))];
      case 'switchOn': return [...base];
      case 'switchOff': return [{ t: at, kind: 'whoosh', gain: 0.28 }, { t: at + 1.2, kind: 'click' }, { t: at + 1.25, kind: 'thud', pitch: 0.8, gain: 0.85 }];
      case 'switchGold': return [...base, { t: at + 0.2, kind: 'click' }, { t: at + 0.4, kind: 'glock', pitch: 1.5, gain: 0.35 }];
      case 'control': return [{ t: at - 0.1, kind: 'pad', gain: 0.8 }, { t: at, kind: 'thud', pitch: 1.1, gain: 0.6 }];
      case 'ask': return [{ t: at, kind: 'thud', pitch: 1, gain: 0.8 }, { t: at + 0.5, kind: 'pop', pitch: 1.2, gain: 0.5 }];
      case 'eyes': return [...base, { t: at + 0.1, kind: 'pop', pitch: 0.9, gain: 0.45 }, { t: at + 1.2, kind: 'tick', pitch: 1.6, gain: 0.35 }];
      case 'save': return [{ t: at, kind: 'thud', pitch: 1.1, gain: 0.6 }, { t: at + 0.6, kind: 'click' }, { t: at + 0.65, kind: 'chime', pitch: 1.2, gain: 0.45 }];
      case 'logo': return [...base, { t: at + 0.1, kind: 'bell', pitch: 1.2, gain: 0.4 }];
      case 'promptFall': return [{ t: at, kind: 'thud', pitch: 1, gain: 0.6 }, { t: at + 0.7, kind: 'whoosh', gain: 0.4 }];
      default: return base;
    }
  }),
];

export const asImages = () => [LOGO_URL, POSTER_SUMMER, POSTER_FOUNDER, POSTER_STOP];

const PAL = {
  violet: ['#120926', '#6d28d9', '#c026d3', '#4338ca'],
  teal: ['#03201f', '#0d9488', '#0891b2', '#065f46'],
  blue: ['#061230', '#2563eb', '#0ea5e9', '#1e3a8a'],
  indigo: ['#0d0a2a', '#4f46e5', '#7c3aed', '#0ea5e9'],
  maroon: ['#1c0507', '#b91c1c', '#f97316', '#7f1d1d'],
  red: ['#120202', '#dc2626', '#7f1d1d', '#f43f5e'],
  purple: ['#150922', '#9333ea', '#db2777', '#4c1d95'],
  slate: ['#0a1120', '#475569', '#0f766e', '#1e293b'],
  green: ['#03140a', '#16a34a', '#0d9488', '#14532d'],
  deep: ['#06132a', '#1d4ed8', '#f59e0b', '#0369a1'],
  light: ['#f5f1e9', '#fde68a', '#bae6fd', '#fbcfe8'],
  gold: ['#120c05', '#b45309', '#f59e0b', '#78350f'],
};

const Mesh = ({ pal, t, k = 1, seed = 0 }) => {
  const [base, ...cols] = PAL[pal] || PAL.violet;
  const light = pal === 'light';
  return (
    <div className="as__mesh" style={{ background: base, opacity: k }}>
      {cols.map((c, i) => {
        const x = 50 + Math.sin(t * 0.5 + i * 2.1 + seed) * 32;
        const y = 50 + Math.cos(t * 0.42 + i * 1.7 + seed) * 30;
        return <span key={i} className="as__blob" style={{ left: `${x}%`, top: `${y}%`, background: c, opacity: light ? 0.55 : 0.6 }} />;
      })}
    </div>
  );
};

export default function AiStrict({ t }) {
  const idx = SCREENS.findIndex((s) => t >= s.at && t < s.at + s.d);
  const current = idx >= 0 ? SCREENS[idx] : SCREENS[SCREENS.length - 1];
  const prev = idx > 0 ? SCREENS[idx - 1] : null;
  const fadeIn = prev ? easeOut(prog(t, current.at, current.at + 0.4)) : 1;
  const red = current.vis === 'glitch' ? 1 - prog(t, current.at, current.at + 0.6) : 0;
  return (
    <div className="as">
      {prev && fadeIn < 1 ? <Mesh pal={prev.pal} t={t} seed={idx - 1} /> : null}
      <Mesh pal={current.pal} t={t} k={fadeIn} seed={idx} />
      <div className="as__red" style={{ opacity: red * 0.45 }} />
      <div className="as__grain" />
      {idx >= 0 ? <Screen s={current} t={t} /> : null}
    </div>
  );
}
