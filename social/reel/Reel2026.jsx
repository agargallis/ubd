import React from 'react';
import { PROJECTS } from '@/components/About';
import { CLIENTS_EXCLUDE } from '../content/clients-wall';
import { REEL_2026 } from '../content/reel-2026';
import koulisCalendar from '../assets/projects/koulis-calendar.jpg';
import leaderMobile from '../content/leader/mobile.jpg';

// Everything here is a pure function of the time `t` (seconds), so every frame can be
// rendered on its own and stitched into a video.

export const LOGO_URL = 'https://i.imgur.com/I7mGxrV.png';
const SCREENS = { koulis: koulisCalendar, leader: leaderMobile };

export const REEL_CLIENTS = PROJECTS.filter((p) => p.image && !CLIENTS_EXCLUDE.includes(p.title));
const byTitle = (title) => PROJECTS.find((p) => p.title === title);

export const reelImages = () => [LOGO_URL, koulisCalendar, leaderMobile, ...REEL_CLIENTS.map((c) => c.image)];

/* ---------- time helpers ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const easeOut = (x) => 1 - (1 - x) ** 3;
const easeInOut = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const backOut = (x) => {
  const c = 1.7;
  return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2;
};
const lerp = (a, b, x) => a + (b - a) * x;
// Visible between a and b with soft edges.
const windowed = (t, a, b, fade = 0.4) => Math.min(prog(t, a, a + fade), 1 - prog(t, b - fade, b));

/* ---------- subtitles: words appear one by one, the current one lights up ---------- */
const Subtitle = ({ t, cue }) => {
  const words = cue.text.split(' ');
  const span = Math.min(cue.end - cue.start - 0.6, words.length * 0.32);
  const per = span / words.length;
  const out = 1 - prog(t, cue.end - 0.3, cue.end);
  return (
    <div className="reel-sub" style={{ opacity: out }}>
      {words.map((w, i) => {
        const at = cue.start + i * per;
        const p = easeOut(prog(t, at, at + 0.22));
        const lit = cue.accent?.includes(w);
        const speaking = t >= at && t < at + per + 0.15;
        return (
          <span
            key={i}
            className={`reel-sub__w${lit ? ' is-accent' : ''}${speaking ? ' is-now' : ''}`}
            style={{ opacity: p, transform: `translateY(${(1 - p) * 28}px) scale(${lerp(0.9, 1, p)})` }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

/* ---------- scene 1: 2025 → 2026, scene 7 reuses it for 2027 ---------- */
const Year = ({ t, from, to, at, size = 330 }) => {
  const p = easeInOut(prog(t, at, at + 0.7));
  return (
    <div className="reel-year" style={{ fontSize: size }}>
      <span>{String(from).slice(0, 3)}</span>
      <span className="reel-year__roll">
        <span className="reel-year__ghost">{String(to).slice(3)}</span>
        <span style={{ opacity: 1 - p, transform: `translateY(${-p * 45}%)`, filter: `blur(${p * 6}px)` }}>{String(from).slice(3)}</span>
        <span className="is-accent" style={{ opacity: p, transform: `translateY(${(1 - p) * 45}%)`, filter: `blur(${(1 - p) * 6}px)` }}>
          {String(to).slice(3)}
        </span>
      </span>
    </div>
  );
};

const SceneIdea = ({ t }) => {
  const o = windowed(t, 0, 4.2);
  const s = lerp(0.92, 1, easeOut(prog(t, 0, 1)));
  return (
    <div className="reel-scene" style={{ opacity: o, transform: `scale(${s})` }}>
      <img src={LOGO_URL} alt="" className="reel-logo" style={{ opacity: easeOut(prog(t, 0.1, 0.8)) }} />
      <Year t={t} from={2025} to={2026} at={1.4} />
    </div>
  );
};

/* ---------- scene 2: a growth line drawing itself ---------- */
const GROWTH = 'M80 620 C 220 600, 300 560, 380 520 S 520 470, 590 380 S 720 240, 820 170 S 920 90, 960 60';
const SceneGrowth = ({ t }) => {
  const o = windowed(t, 3.9, 7.0, 0.35);
  const p = easeInOut(prog(t, 4.1, 6.4));
  return (
    <div className="reel-scene" style={{ opacity: o }}>
      <div className="reel-chip">2026</div>
      <svg viewBox="0 0 1040 700" className="reel-growth">
        <defs>
          <linearGradient id="reel-g" x1="0" x2="1">
            <stop offset="0" stopColor="#22d3ee" stopOpacity="0.2" />
            <stop offset="1" stopColor="#53f2ff" />
          </linearGradient>
        </defs>
        {[150, 300, 450, 600].map((y) => (
          <line key={y} x1="40" x2="1000" y1={y} y2={y} className="reel-growth__grid" />
        ))}
        <path d={GROWTH} pathLength="1" className="reel-growth__line" style={{ strokeDasharray: 1, strokeDashoffset: 1 - p }} />
        <circle
          r="18"
          className="reel-growth__dot"
          style={{ offsetPath: `path('${GROWTH}')`, offsetDistance: `${p * 100}%`, opacity: p > 0.02 ? 1 : 0 }}
        />
      </svg>
    </div>
  );
};

/* ---------- scene 3: the clients wall builds up ---------- */
const SceneWall = ({ t }) => {
  const o = windowed(t, 7.0, 14.85, 0.35);
  const start = 7.6;
  const step = Math.min(0.42, 5.2 / REEL_CLIENTS.length);
  const shown = REEL_CLIENTS.filter((_, i) => t >= start + i * step).length;
  return (
    <div className="reel-scene reel-wall" style={{ opacity: o }}>
      <div className="reel-count" style={{ opacity: easeOut(prog(t, start - 0.1, start + 0.3)) }}>
        <strong>{Math.max(shown, 1)}</strong>
        <span>επιχειρήσεις μαζί μας</span>
      </div>
      <div className="reel-wall__grid">
        {REEL_CLIENTS.map((c, i) => {
          const p = prog(t, start + i * step, start + i * step + 0.45);
          const drift = Math.sin(t * 1.3 + i) * 6;
          return (
            <div
              key={c.title}
              className="reel-wall__item"
              style={{ opacity: clamp(p * 2), transform: `translateY(${drift}px) scale(${p ? backOut(p) : 0})` }}
            >
              <span className="reel-wall__logo">
                <img src={c.image} alt="" />
              </span>
              <small>{c.title}</small>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ---------- scene 4: real screens in a phone ---------- */
const Phone = ({ src, scroll }) => (
  <div className="reel-phone">
    <div className="reel-phone__screen">
      <img src={src} alt="" style={{ transform: `translateY(${-scroll}%)` }} />
    </div>
  </div>
);

const SceneShowcase = ({ t }) => {
  const o = windowed(t, 14.85, 19.1, 0.35);
  return (
    <div className="reel-scene" style={{ opacity: o }}>
      {REEL_2026.showcase.map((s, i) => {
        const end = REEL_2026.showcase[i + 1]?.at ?? 19.2;
        const local = windowed(t, s.at - (i ? 0.15 : 0.4), end + (REEL_2026.showcase[i + 1] ? 0.15 : 0.4), 0.3);
        if (local <= 0) return null;
        const enter = easeOut(prog(t, s.at - 0.3, s.at + 0.5));
        const project = byTitle(s.project);
        return (
          <div key={s.project} className="reel-show" style={{ opacity: local }}>
            <div className="reel-tag" style={{ transform: `translateY(${(1 - enter) * -30}px)` }}>
              {project?.image ? <img src={project.image} alt="" /> : null}
              <span>
                <strong>{s.project}</strong>
                <small>{s.label}</small>
              </span>
            </div>
            <div style={{ transform: `translateY(${(1 - enter) * 160}px) rotate(${(1 - enter) * -6}deg)` }}>
              <Phone src={SCREENS[s.screen]} scroll={easeInOut(prog(t, s.at + 0.3, end)) * 28} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ---------- scene 5: the jersey ---------- */
const JERSEY =
  'M300 40 C 330 40, 350 80, 400 80 S 470 40, 500 40 L 560 60 C 560 140, 600 190, 660 210 L 660 760 C 660 790, 640 800, 620 800 L 180 800 C 160 800, 140 790, 140 760 L 140 210 C 200 190, 240 140, 240 60 Z';
const SceneSponsor = ({ t }) => {
  const o = windowed(t, 19.05, 23.0, 0.35);
  const drop = backOut(prog(t, 19.2, 20.1));
  const sway = Math.sin(t * 2.2) * 2.2 * (1 - prog(t, 21, 23));
  const noobs = byTitle(REEL_2026.sponsor.project);
  const badge = easeOut(prog(t, 20.2, 20.8));
  return (
    <div className="reel-scene" style={{ opacity: o }}>
      <div className="reel-jersey" style={{ transform: `translateY(${(1 - drop) * -700}px) rotate(${sway}deg)` }}>
        <svg viewBox="0 0 800 840">
          <defs>
            <linearGradient id="reel-j" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#12324f" />
              <stop offset="1" stopColor="#071a2c" />
            </linearGradient>
          </defs>
          <path d={JERSEY} fill="url(#reel-j)" stroke="#53f2ff" strokeWidth="10" />
          <path d="M240 60 C 250 150, 300 190, 400 190 S 550 150, 560 60" fill="none" stroke="#53f2ff" strokeWidth="10" />
          <path d="M140 760 L660 760" stroke="#53f2ff" strokeWidth="6" opacity="0.5" />
          <text x="400" y="640" textAnchor="middle" className="reel-jersey__num">26</text>
        </svg>
        <img src={LOGO_URL} alt="" className="reel-jersey__logo" />
      </div>
      <div className="reel-tag reel-tag--sponsor" style={{ opacity: badge, transform: `scale(${lerp(0.8, 1, badge)})` }}>
        {noobs?.image ? <img src={noobs.image} alt="" /> : null}
        <span>
          <strong>{REEL_2026.sponsor.project}</strong>
          <small>{REEL_2026.sponsor.label}</small>
        </span>
      </div>
    </div>
  );
};

/* ---------- scene 6: every client in a slow ring ---------- */
const SceneThanks = ({ t }) => {
  const o = windowed(t, 23.0, 26.0, 0.35);
  const spin = t * 9;
  const open = easeOut(prog(t, 23.1, 24.1));
  return (
    <div className="reel-scene" style={{ opacity: o }}>
      <div className="reel-ring">
        {REEL_CLIENTS.map((c, i) => {
          const a = ((i / REEL_CLIENTS.length) * 360 + spin) * (Math.PI / 180);
          const r = 330 * open;
          return (
            <span key={c.title} className="reel-ring__logo" style={{ opacity: open, transform: `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r}px) scale(${lerp(0.4, 1, open)})` }}>
              <img src={c.image} alt="" />
            </span>
          );
        })}
        <span className="reel-ring__heart" style={{ transform: `scale(${1 + Math.sin(t * 6) * 0.06})` }}>
          ♥
        </span>
      </div>
    </div>
  );
};

/* ---------- scene 7: 2026 → 2027, logo, site ---------- */
const SceneOutro = ({ t }) => {
  const o = prog(t, 25.95, 26.35);
  const logo = backOut(prog(t, 27.6, 28.3));
  const site = easeOut(prog(t, 28.2, 28.8));
  return (
    <div className="reel-scene" style={{ opacity: o }}>
      <Year t={t} from={2026} to={2027} at={26.6} size={300} />
      <img src={LOGO_URL} alt="" className="reel-logo reel-logo--big" style={{ opacity: clamp(logo), transform: `scale(${logo})` }} />
      <div className="reel-site" style={{ opacity: site, transform: `translateY(${(1 - site) * 20}px)` }}>
        {REEL_2026.site}
      </div>
    </div>
  );
};

/* ---------- the whole reel ---------- */
const Reel2026 = ({ t }) => {
  const cue = REEL_2026.cues.find((c) => t >= c.start && t < c.end);
  const glowX = 50 + Math.sin(t * 0.35) * 20;
  const glowY = 30 + Math.cos(t * 0.28) * 12;
  return (
    <div className="reel" style={{ '--gx': `${glowX}%`, '--gy': `${glowY}%` }}>
      <div className="reel__bg" />
      <div className="reel__dots" style={{ backgroundPosition: `0 ${-t * 14}px` }} />
      <SceneIdea t={t} />
      <SceneGrowth t={t} />
      <SceneWall t={t} />
      <SceneShowcase t={t} />
      <SceneSponsor t={t} />
      <SceneThanks t={t} />
      <SceneOutro t={t} />
      {cue ? <Subtitle t={t} cue={cue} /> : null}
    </div>
  );
};

export default Reel2026;
