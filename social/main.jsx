import React from 'react';
import ReactDOM from 'react-dom/client';
import '@/index.css';
import '@/styles/luxury.css';
import './social.css';
import { flushSync } from 'react-dom';
import { POSTS } from './posts';
import Reel2026, { reelImages, ReelCover, REEL_DURATION, REEL_SFX } from './reel/Reel2026';
import { REEL_2026 } from './content/reel-2026';
import AiStrict, { AS_FPS, AS_DURATION, AS_SFX, asImages } from './reel/AiStrict';
import AiRight, { AI_FPS, AI_DURATION, AI_SFX, aiImages } from './reel/AiRight';
import Marquee2027, { MQ_FPS, MQ_DURATION, MQ_SFX, mqImages } from './reel/Marquee2027';
import LockScreen, { LS_FPS, LS_DURATION, LS_SFX, lsImages } from './reel/LockScreen';
import Simple2027, { S27_FPS, S27_DURATION, S27_SFX, s27Images } from './reel/Simple2027';
import Vasilopita, { VP_FPS, VP_DURATION, VP_SFX, vpImages } from './reel/Vasilopita';
import Lanterns2027, { LAN_FPS, LAN_DURATION, LAN_SFX, lanImages } from './reel/Lanterns';
import NewYear, { NY_FPS, NY_DURATION, NY_SFX, NY_COVER_T, nyImages } from './reel/NewYear';
import XmasStory, { XMAS_FPS, XMAS_DURATION, XMAS_SFX, xmasImages } from './reel/XmasStory';

const params = new URLSearchParams(window.location.search);
const post = POSTS.find((item) => item.id === params.get('post'));
const theme = params.get('theme') || post?.theme || 'dark';

window.__SOCIAL_SIZE = post?.size || [1080, 1440];

const root = document.documentElement;
root.classList.add(theme);
root.setAttribute('data-theme', theme);

const Index = () => (
  <div className="social-index">
    <h1 className="text-3xl font-bold mb-6">UBD · Social posts</h1>
    <ul className="space-y-2 text-xl">
      {POSTS.map((item) => (
        <li key={item.id}>
          <a className="text-primary" href={`?post=${item.id}`}>{item.id}</a>
        </li>
      ))}
    </ul>
  </div>
);

const reelId = params.get('reel');
const appRoot = ReactDOM.createRoot(document.getElementById('root'));

if (reelId) {
  // ?reel=2026|xmas[&t=12.5] — export-reel.mjs drives it frame by frame through __setFrame.
  const REELS = {
    2026: { fps: REEL_2026.fps, duration: REEL_DURATION, sfx: REEL_SFX, images: reelImages,
      render: (t) => (params.has('cover') ? <ReelCover /> : <Reel2026 t={t} />) },
    aistrict: { fps: AS_FPS, duration: AS_DURATION, sfx: AS_SFX, images: asImages, render: (t) => <AiStrict t={t} /> },
    ai: { fps: AI_FPS, duration: AI_DURATION, sfx: AI_SFX, images: aiImages, render: (t) => <AiRight t={t} /> },
    marquee: { fps: MQ_FPS, duration: MQ_DURATION, sfx: MQ_SFX, images: mqImages, render: (t) => <Marquee2027 t={t} /> },
    lockscreen: { fps: LS_FPS, duration: LS_DURATION, sfx: LS_SFX, images: lsImages, render: (t) => <LockScreen t={t} /> },
    simple2027: { fps: S27_FPS, duration: S27_DURATION, sfx: S27_SFX, images: s27Images, render: (t) => <Simple2027 t={t} /> },
    vasilopita: { fps: VP_FPS, duration: VP_DURATION, sfx: VP_SFX, images: vpImages, render: (t) => <Vasilopita t={t} /> },
    lanterns: { fps: LAN_FPS, duration: LAN_DURATION, sfx: LAN_SFX, images: lanImages, render: (t) => <Lanterns2027 t={t} /> },
    newyear: { fps: NY_FPS, duration: NY_DURATION, sfx: NY_SFX, images: nyImages,
      render: (t) => <NewYear t={params.has('cover') ? NY_COVER_T : t} /> },
    xmas: { fps: XMAS_FPS, duration: XMAS_DURATION, sfx: XMAS_SFX, images: xmasImages, render: (t) => <XmasStory t={t} /> },
  };
  const reel = REELS[reelId];
  window.__SOCIAL_SIZE = [1080, 1920];
  window.__REEL = { fps: reel.fps, duration: reel.duration, sfx: reel.sfx };
  const show = (t) => flushSync(() => appRoot.render(reel.render(t)));
  window.__setFrame = (frame) =>
    new Promise((resolve) => {
      show(frame / reel.fps);
      // Text that shows up for the first time may still be fetching its font.
      const images = [...document.images].map((img) => (img.complete ? Promise.resolve() : img.decode().catch(() => {})));
      Promise.all([document.fonts.ready, ...images]).then(() => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
  // Warm every image up front so no frame catches one half-loaded.
  window.__REEL_IMAGES = Promise.all(
    reel.images().map((src) => new Promise((resolve) => {
      const img = new Image();
      img.onload = img.onerror = resolve;
      img.src = src;
    }))
  );
  show(Number(params.get('t')) || 0);
} else {
  appRoot.render(post ? post.render(theme) : <Index />);
}

// The export script waits for this flag: fonts loaded, images settled,
// entrance animations finished.
const waitForImages = () =>
  Promise.all(
    [...document.images].map((img) =>
      img.complete ? Promise.resolve() : new Promise((resolve) => {
        img.addEventListener('load', resolve, { once: true });
        img.addEventListener('error', resolve, { once: true });
      })
    )
  );

window.setTimeout(async () => {
  await document.fonts.ready;
  await waitForImages();
  window.setTimeout(() => {
    window.__SOCIAL_READY = true;
  }, 2200);
}, 50);
