import React from 'react';
import ReactDOM from 'react-dom/client';
import '@/index.css';
import '@/styles/luxury.css';
import './social.css';
import { flushSync } from 'react-dom';
import { POSTS } from './posts';
import Reel2026, { reelImages, ReelCover, REEL_DURATION, REEL_SFX } from './reel/Reel2026';
import { REEL_2026 } from './content/reel-2026';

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
  // ?reel=2026[&t=12.5] — export-reel.mjs drives it frame by frame through __setFrame.
  window.__SOCIAL_SIZE = [1080, 1920];
  window.__REEL = { fps: REEL_2026.fps, duration: REEL_DURATION, sfx: REEL_SFX };
  const show = (t) => flushSync(() => appRoot.render(params.has('cover') ? <ReelCover /> : <Reel2026 t={t} />));
  window.__setFrame = (frame) =>
    new Promise((resolve) => {
      show(frame / REEL_2026.fps);
      // Text that shows up for the first time may still be fetching its font.
      const images = [...document.images].map((img) => (img.complete ? Promise.resolve() : img.decode().catch(() => {})));
      Promise.all([document.fonts.ready, ...images]).then(() => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
  // Warm every image up front so no frame catches one half-loaded.
  window.__REEL_IMAGES = Promise.all(
    reelImages().map((src) => new Promise((resolve) => {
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
