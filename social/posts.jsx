import React from 'react';
import { Sparkles, ArrowUpRight, Quote, Star, Sun, Moon, Globe, Instagram, Search, Rocket, TrendingUp } from 'lucide-react';
import { SpotlightCard, SectionHeading, WordReveal } from '@/components/lux/Lux';
import { HERO_TRANSLATIONS } from '@/components/Hero';
import { SERVICES_TRANSLATIONS, SERVICE_META, ServiceCard } from '@/components/Services';
import { TESTIMONIALS_TRANSLATIONS, TESTIMONIAL_META } from '@/components/Testimonials';
import { PROJECTS } from '@/components/About';
import { SERVICES_VOL_1, SERVICES_VOL_2, PURPOSE } from './content/pinned-reels';
import { TOOL_CATEGORIES, TOOLS_COVER, BONUS_LABEL, LIMITED_NOTE, OUTRO } from './content/free-tools';
import { LOGOS } from './content/brand-logos';
import { GOOGLE_REVIEWS, REVIEW_SLIDES, REVIEW_HEADINGS, REVIEWS_COPY } from './content/google-reviews';
import { GOOGLE_G } from './content/google-logo';
import { BARBER_BOOKING } from './content/barber-booking';
import { CLIENTS_EXCLUDE, CLIENT_STEPS, CLIENTS_COPY } from './content/clients-wall';
import { NEW_BUSINESS } from './content/new-business';
import { SHUTTERS } from './content/shutters';
import { EXCUSES } from './content/excuses';
import { SITE_POSTS_GUIDE } from './content/site-posts-guide';
import { DEV_SETUP } from './content/dev-setup';
import { AI_MISTAKES } from './content/ai-mistakes';
import { KEEP_ALIVE } from './content/keep-alive';
import { LEVERAGING_AI } from './content/leveraging-ai';
import { REAL_CRON } from './content/real-cron';
import koulisBarbers from './assets/projects/koulis-barbers.jpg';
import koulisCalendar from './assets/projects/koulis-calendar.jpg';
import { Bookmark, Type, ArrowRight, UtensilsCrossed, UserRound, Scissors, CalendarCheck, MessageCircle, PhoneOff, Clock, Languages, Palette, SlidersHorizontal, Zap, LayoutDashboard, AppWindow, Handshake, Wrench, Layers, Send, Smartphone, MapPin, Mail, QrCode, Store, ChevronLeft, Check, Play, Component, Frame as FrameIcon, FileCode, MonitorPlay, Download, SunMoon, Bot, Repeat, BadgeCheck, ScrollText, Laptop as LaptopIcon, Wallet, Brain, GitGraph, ShieldAlert, KeyRound, Database, ShieldCheck, GitBranch, MessageSquareWarning, TriangleAlert, CircleCheck, HeartPulse, Activity, CircleX, CirclePause, RefreshCw } from 'lucide-react';

// Official logo files dropped in social/assets/logos/<slug>.<ext> win over the bundled marks.
const AVATAR_FILES = Object.fromEntries(
  Object.entries(import.meta.glob('./assets/avatars/*.{svg,png,webp,jpg}', { eager: true, import: 'default' }))
    .map(([file, url]) => [file.split('/').pop().replace(/\.[^.]+$/, ''), url])
);
const LOGO_FILES = Object.fromEntries(
  Object.entries(import.meta.glob('./assets/logos/*.{svg,png,webp,jpg}', { eager: true, import: 'default' }))
    .map(([file, url]) => [file.split('/').pop().replace(/\.[^.]+$/, ''), url])
);
import leaderDesktop from './content/leader/desktop.jpg';
import leaderMobile from './content/leader/mobile.jpg';
import leaderDesktopDark from './content/leader/desktop-dark.jpg';

const LANG = 'el';
const LOGO_URL = 'https://i.imgur.com/I7mGxrV.png';
const LOGO_FILTER = {
  dark: 'brightness(0) invert(1) drop-shadow(0 0 10px rgba(91, 234, 255, 0.36))',
  light: 'brightness(0)',
};

/* ---------- Shared frame ---------- */

const Frame = ({ theme, children, footer, corner, variant, story = false, className = '' }) => (
  <div className={`social-frame${variant ? ` social-frame--${variant}` : ''}${story ? ' social-frame--story' : ''} ${className}`}>
    <div className="social-frame__bg" aria-hidden="true">
      <div className="lux-hero__grid" />
      <div className="lux-aurora">
        <span className="lux-aurora__band lux-aurora__band--one" />
        <span className="lux-aurora__band lux-aurora__band--two" />
        <span className="lux-aurora__band lux-aurora__band--three" />
      </div>
      <div className="lux-hero__rings">
        <span className="lux-ring lux-ring--one" />
        <span className="lux-ring lux-ring--two" />
        <span className="lux-ring lux-ring--three" />
      </div>
    </div>
    <div className="lux-grain" aria-hidden="true" />

    <header className="social-frame__top">
      <img src={LOGO_URL} alt="UBD" className="social-frame__logo" style={{ filter: LOGO_FILTER[theme] }} />
      {corner}
    </header>

    <main className="social-frame__body">{children}</main>

    <footer className="social-frame__bottom">
      {footer ?? (
        <>
          <span>ubd.gr</span>
          <span className="lux-divider social-frame__rule" />
          <span>@ubd.gr</span>
        </>
      )}
    </footer>
  </div>
);

const Progress = ({ current, total }) => {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    <div className="social-progress">
      <span className="social-progress__count">
        <span className="lux-gold-text">{pad(current)}</span> / {pad(total)}
      </span>
      <span className="lux-rail-progress social-progress__track">
        <span className="lux-rail-progress__fill" style={{ transform: `scaleX(${current / total})` }} />
      </span>
    </div>
  );
};

const ThemePill = ({ theme }) => (
  <span className="social-theme-pill">
    {theme === 'dark' ? <Moon className="h-7 w-7" /> : <Sun className="h-7 w-7" />}
  </span>
);

/* ---------- Services carousel ---------- */

const ServiceSlide = ({ theme, index }) => {
  const t = SERVICES_TRANSLATIONS[LANG];
  const service = { ...t.items[index], ...SERVICE_META[index] };
  const total = t.items.length;

  return (
    <Frame theme={theme} footer={<Progress current={index + 1} total={total} />}>
      <SectionHeading prefix={t.titlePrefix} accent={t.titleAccent} suffix={t.titleSuffix} className="mb-12" />
      {/* The site's own ServiceCard, scaled up for a 1080px canvas. */}
      <div className="social-zoom" style={{ zoom: 1.55 }}>
        <div className="w-[560px]">
          <ServiceCard service={service} ctaLabel={t.learnMore} index={index} />
        </div>
      </div>
    </Frame>
  );
};

/* ---------- Hero ---------- */

const HeroPost = ({ theme, showThemePill = false }) => {
  const t = HERO_TRANSLATIONS[LANG];

  return (
    <Frame theme={theme} corner={showThemePill ? <ThemePill theme={theme} /> : null}>
      <div className="flex flex-col items-center text-center">
        <div className="hero-badge relative mb-14 inline-flex items-center overflow-hidden rounded-full border border-white/15 px-9 py-5 text-[1.7rem] shadow-xl">
          <span className="hero-badge-glow" />
          <span className="relative z-10 inline-flex items-center text-white">
            <Sparkles className="mr-4 h-9 w-9 text-yellow-400 drop-shadow-[0_0_14px_rgba(250,204,21,0.75)]" />
            <span className="leading-tight">
              Upgrading Business Digitally -{' '}
              <span className="font-semibold text-amber-300">Established in 2025</span>
            </span>
          </span>
        </div>

        <h1 className="lux-hero__title text-[5.6rem] font-bold text-white luxury-heading leading-[1.1] mb-20">
          <WordReveal text={t.headingTop} inView={false} delay={0.1} stagger={0.05} />
          <br />
          <span className="relative inline-block mt-3">
            <WordReveal
              text={t.headingAccent}
              inView={false}
              delay={0.35}
              stagger={0.06}
              wordClassName="lux-gold-text lux-gold-text--hero"
            />
            <svg className="lux-hero__swash" viewBox="0 0 600 40" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="social-swash" x1="0" x2="1" y1="0" y2="0">
                  <stop offset="0%" stopColor="rgba(34,211,238,0)" />
                  <stop offset="25%" stopColor="#22d3ee" />
                  <stop offset="55%" stopColor="#f5d58a" />
                  <stop offset="85%" stopColor="#22d3ee" />
                  <stop offset="100%" stopColor="rgba(34,211,238,0)" />
                </linearGradient>
              </defs>
              <path d="M6 28 C 140 6, 300 6, 420 18 S 560 34, 594 14" fill="none" stroke="url(#social-swash)" strokeWidth="3.5" strokeLinecap="round" />
            </svg>
          </span>
        </h1>

        <span className="lux-btn lux-btn--primary social-cta">
          <span className="lux-btn__glow" aria-hidden="true" />
          <span className="relative z-10">{t.primaryCta}</span>
          <ArrowUpRight className="relative z-10 h-9 w-9" />
        </span>
      </div>
    </Frame>
  );
};

/* ---------- Testimonials ---------- */

const TestimonialPost = ({ theme, index }) => {
  const t = TESTIMONIALS_TRANSLATIONS[LANG];
  const item = { ...t.items[index], ...TESTIMONIAL_META[index] };

  return (
    <Frame theme={theme}>
      <SectionHeading prefix={t.titlePrefix} accent={t.titleAccent} suffix={t.titleSuffix} className="mb-14" />
      <SpotlightCard tilt={0} className="testimonial-card social-testimonial rounded-[2.5rem] p-16 text-left">
        <Quote className="lux-quote-mark social-testimonial__quote" aria-hidden="true" />
        <div className="relative z-10 flex items-center mb-10">
          <span className="lux-avatar mr-7">
            <img className="w-28 h-28 rounded-full object-cover" alt={item.alt} src={item.image} />
          </span>
          <div>
            <h4 className="text-[2.6rem] font-bold text-white leading-tight">{item.name}</h4>
            <div className="mt-2 flex gap-1.5 text-yellow-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-9 w-9 fill-current lux-star" />
              ))}
            </div>
          </div>
        </div>
        <p className="relative z-10 text-gray-300 italic leading-[1.5] social-testimonial__text">"{item.review}"</p>
      </SpotlightCard>
    </Frame>
  );
};

/* ---------- New project ---------- */

const TAGS = [
  { match: /website/i, label: 'Website', icon: Globe },
  { match: /instagram/i, label: 'Instagram', icon: Instagram },
  { match: /google/i, label: 'Google', icon: Search },
];

const NewProjectPost = ({ theme, project, mockup }) => {
  const tags = TAGS.filter((tag) => project.links.some((link) => tag.match.test(link.label)));
  const domain = (project.imageLink || '').replace(/^https?:\/\//, '').replace(/\/$/, '');

  return (
    <Frame theme={theme}>
      <div className="flex flex-col items-center text-center">
        <span className="social-badge mb-10">
          <Sparkles className="h-7 w-7" />
          Νέο project
        </span>

        <div className="mb-8 flex items-center gap-8">
          <span className="lux-logo-ring social-project__ring">
            <span className="lux-logo-ring__spin" aria-hidden="true" />
            <img src={project.image} alt={project.alt} className="lux-logo-ring__img social-project__logo" />
          </span>
          <h2 className="text-[4.4rem] font-bold leading-[1.05] text-white text-left max-w-[560px]">
            <span className="lux-gold-text">{project.title}</span>
          </h2>
        </div>

        <SpotlightCard tilt={0} className="social-mockup rounded-[2rem] mb-10">
          <div className="social-mockup__bar">
            <span className="social-mockup__dot bg-red-400" />
            <span className="social-mockup__dot bg-amber-300" />
            <span className="social-mockup__dot bg-emerald-400" />
            <span className="social-mockup__url">{domain || '[PLACEHOLDER]'}</span>
          </div>
          {mockup ? (
            <div className="social-mockup__screen social-mockup__screen--shot">
              <img src={mockup} alt={`Το site ${domain}`} />
            </div>
          ) : (
            <div className="social-mockup__screen">
              <span>[PLACEHOLDER] mockup</span>
            </div>
          )}
        </SpotlightCard>

        <div className="flex flex-wrap justify-center gap-5">
          {tags.map(({ label, icon: Icon }) => (
            <span key={label} className="lux-pill social-tag">
              <Icon className="mr-3 h-7 w-7 relative z-10" />
              <span className="relative z-10">{label}</span>
            </span>
          ))}
        </div>
      </div>
    </Frame>
  );
};

/* ---------- New project story (9:16) ---------- */

const NewProjectStory = ({ theme, project, screen, tagline }) => {
  const domain = (project.imageLink || '').replace(/^https?:\/\//, '').replace(/\/$/, '');

  return (
    <Frame theme={theme} story>
      <div className="flex flex-col items-center text-center">
        <span className="social-badge mb-10">
          <Sparkles className="h-7 w-7" />
          Νέο project
        </span>

        <div className="mb-6 flex items-center gap-8">
          <span className="lux-logo-ring social-project__ring">
            <span className="lux-logo-ring__spin" aria-hidden="true" />
            <img src={project.image} alt={project.alt} className="lux-logo-ring__img social-project__logo" />
          </span>
          <h2 className="text-[4.4rem] font-bold leading-[1.05] text-white text-left max-w-[560px]">
            <span className="lux-gold-text">{project.title}</span>
          </h2>
        </div>

        {tagline ? <p className="social-story__tagline text-gray-300 mb-12">{tagline}</p> : null}

        <SpotlightCard tilt={0} className="social-phone mb-12">
          <div className="social-phone__display">
            <StatusBar />
            <img src={screen} alt={`Το site ${domain} σε κινητό`} className="social-phone__screen" />
          </div>
        </SpotlightCard>

        <span className="lux-btn lux-btn--primary social-cta">
          <span className="lux-btn__glow" aria-hidden="true" />
          <span className="relative z-10">{domain}</span>
          <ArrowUpRight className="relative z-10 h-9 w-9" />
        </span>
      </div>
    </Frame>
  );
};

/* ---------- Reel cards (9:16): opening and closing frames ---------- */

const ReelCard = ({ theme, project, ending = false }) => {
  const domain = (project.imageLink || '').replace(/^https?:\/\//, '').replace(/\/$/, '');

  return (
    <Frame theme={theme} story className={theme === 'light' ? 'social-frame--sky' : ''}>
      <div className="flex flex-col items-center text-center">
        {ending ? null : (
          <span className="social-badge mb-14">
            <Sparkles className="h-7 w-7" />
            Νέο project
          </span>
        )}
        <span className="lux-logo-ring social-reel__ring mb-12">
          <span className="lux-logo-ring__spin" aria-hidden="true" />
          <img src={project.image} alt={project.alt} className="lux-logo-ring__img social-reel__logo" />
        </span>
        <h2 className="social-reel__title font-bold leading-[1.05] text-white mb-10">
          <span className="lux-gold-text">{project.title}</span>
        </h2>
        {ending ? (
          <span className="lux-btn lux-btn--primary social-cta">
            <span className="lux-btn__glow" aria-hidden="true" />
            <span className="relative z-10">{domain}</span>
            <ArrowUpRight className="relative z-10 h-9 w-9" />
          </span>
        ) : (
          <p className="social-story__tagline text-gray-300">{domain}</p>
        )}
      </div>
    </Frame>
  );
};

/* ---------- Project cover: laptop + phone (same idea as the older project posts) ---------- */

const Laptop = ({ src, alt }) => (
  <div className="social-laptop">
    <div className="social-laptop__lid">
      <span className="social-laptop__notch" aria-hidden="true" />
      <img src={src} alt={alt} className="social-laptop__screen" />
    </div>
    <div className="social-laptop__hinge" aria-hidden="true" />
    <div className="social-laptop__base" aria-hidden="true">
      <span className="social-laptop__thumb" />
    </div>
  </div>
);

// iPhone status bar: Dynamic Island, signal, Wi-Fi, battery (no clock). The site starts below it.
const StatusBar = () => (
  <div className="social-status" aria-hidden="true">
    <span />
    <span className="social-status__island" />
    <svg className="social-status__icons" viewBox="0 0 66 12">
      <rect x="0" y="8" width="3" height="4" rx="0.8" />
      <rect x="4.5" y="6" width="3" height="6" rx="0.8" />
      <rect x="9" y="3.5" width="3" height="8.5" rx="0.8" />
      <rect x="13.5" y="1" width="3" height="11" rx="0.8" />
      <path d="M28.5 11.2 l2.1-2.4 a3 3 0 0 0-4.2 0z" />
      <path d="M24.9 7.2 a5.3 5.3 0 0 1 7.2 0 l1.2-1.4 a7.2 7.2 0 0 0-9.6 0z" />
      <path d="M22.5 4.5 a8.8 8.8 0 0 1 12 0 l1.2-1.4 a10.7 10.7 0 0 0-14.4 0z" />
      <rect x="40.5" y="1" width="21" height="10" rx="3" fill="none" stroke="currentColor" strokeWidth="1.1" opacity="0.45" />
      <rect x="42.2" y="2.7" width="17.6" height="6.6" rx="1.8" />
      <path d="M63 4.2 v3.6 a1.6 1.6 0 0 0 0-3.6z" opacity="0.45" />
    </svg>
  </div>
);

const Phone = ({ src, alt, className = '' }) => (
  <div className={`social-device-phone ${className}`}>
    <div className="social-device-phone__display">
      <StatusBar />
      <img src={src} alt={alt} className="social-device-phone__screen" />
    </div>
  </div>
);

const ProjectCover = ({ theme, project, kind, desktop, mobile, story = false }) => {
  const domain = (project.imageLink || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
  const [accent, ...rest] = kind.split(' ');

  return (
    <Frame theme={theme} story={story} className={`social-frame--sky${story ? ' social-cover--story' : ''}`}>
      <div className="flex flex-col items-center text-center">
        <h2 className="social-cover__title font-bold leading-[1.05] text-white mb-8">
          <span className="lux-gold-text">{accent}</span> {rest.join(' ')}
        </h2>
        <span className="lux-logo-ring social-cover__ring mb-10">
          <span className="lux-logo-ring__spin" aria-hidden="true" />
          <img src={project.image} alt={project.alt} className="lux-logo-ring__img social-cover__logo" />
        </span>
        <div className="social-devices">
          <Laptop src={desktop} alt={`Το site ${domain} σε υπολογιστή`} />
          <Phone src={mobile} alt={`Το site ${domain} σε κινητό`} className="social-devices__phone" />
        </div>
        {story ? <p className="social-cover__domain font-bold mt-14">{domain}</p> : null}
      </div>
    </Frame>
  );
};

/* ---------- Reel stage: a phone whose screen the live site video is laid onto ---------- */
// The screen rectangle is fixed (see .social-stage__screen) so ffmpeg can overlay the capture.

const PhoneStage = ({ theme, project }) => {
  const domain = (project.imageLink || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
  return (
    <Frame theme={theme} story className="social-frame--sky social-stage">
      <div className="social-stage__head">
        <span className="lux-logo-ring social-stage__ring">
          <span className="lux-logo-ring__spin" aria-hidden="true" />
          <img src={project.image} alt={project.alt} className="lux-logo-ring__img social-stage__logo" />
        </span>
        <h2 className="social-stage__title font-bold text-white">
          <span className="lux-gold-text">{project.title}</span>
        </h2>
      </div>
      <div className="social-stage__phone" aria-hidden="true">
        <div className="social-stage__screen" />
      </div>
      <p className="social-stage__domain font-bold">{domain}</p>
    </Frame>
  );
};

/* ---------- Pinned reels, rebuilt in the site UI ---------- */

// Renders **keyword** as the site's gradient accent.
const Highlighted = ({ text }) =>
  text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean).map((part, index) =>
    part.startsWith('**') ? (
      <span key={index} className="lux-gold-text social-keyword">{part.slice(2, -2)}</span>
    ) : (
      <React.Fragment key={index}>{part}</React.Fragment>
    )
  );

const VolumePill = ({ children }) => <span className="social-volume">{children}</span>;

const ServicesListPost = ({ theme, items, volume }) => {
  const t = SERVICES_TRANSLATIONS[LANG];
  return (
    <Frame theme={theme} corner={<VolumePill>Vol. {volume}</VolumePill>}>
      <SectionHeading prefix={t.titlePrefix} accent={t.titleAccent} suffix={t.titleSuffix} className="mb-10" />
      <SpotlightCard tilt={0} className="social-list rounded-[2.5rem] px-14 py-12 w-full">
        <ul className="relative z-10 space-y-7 text-left">
          {items.map((item, index) => (
            <li key={index} className="flex items-start gap-6">
              <span className="lux-bullet social-list__bullet" />
              <span className="social-list__text text-gray-300"><Highlighted text={item} /></span>
            </li>
          ))}
        </ul>
      </SpotlightCard>
    </Frame>
  );
};

const PURPOSE_ICONS = [Rocket, TrendingUp];

const PurposePost = ({ theme }) => (
  <Frame theme={theme}>
    <SectionHeading prefix="Ο" accent="σκοπός" suffix="μας" className="mb-6" />
    <p className="social-purpose__intro text-white mb-7">{PURPOSE.intro}</p>
    <div className="social-purpose__steps w-full mb-7">
      {PURPOSE.categories.map((category, index) => {
        const Icon = PURPOSE_ICONS[index];
        return (
          <SpotlightCard key={category.label} tilt={0} className="social-purpose__step rounded-[2rem] text-left">
            <span className="lux-card__index social-purpose__index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            <span className="lux-icon-orb social-purpose__icon relative z-10">
              <span className="lux-icon-orb__ring" aria-hidden="true" />
              <Icon className="relative z-10 h-9 w-9 text-primary" />
            </span>
            <div className="relative z-10 min-w-0">
              <h3 className="social-purpose__label font-bold text-white">{category.label}</h3>
              <p className="social-purpose__text text-gray-300"><Highlighted text={category.text} /></p>
            </div>
          </SpotlightCard>
        );
      })}
    </div>
    <SpotlightCard tilt={0} className="rounded-[2rem] px-10 py-8 w-full text-left">
      <p className="relative z-10 social-purpose__text text-gray-300 mb-5">{PURPOSE.worldIntro}</p>
      <div className="relative z-10 flex flex-wrap gap-3 mb-5">
        {PURPOSE.world.map((item) => (
          <span key={item} className="lux-pill social-world-pill">
            <span className="relative z-10">{item}</span>
          </span>
        ))}
      </div>
      <p className="relative z-10 social-purpose__text text-gray-300"><Highlighted text={PURPOSE.outro} /></p>
    </SpotlightCard>
  </Frame>
);

/* ---------- Free tools (one post per category) ---------- */

// Static, bundled SVG bodies (simple-icons / Arcticons), never user input.
const BrandLogo = ({ slug, color, className = '' }) => {
  if (LOGO_FILES[slug]) return <img src={LOGO_FILES[slug]} alt="" className={`${className} object-contain`} />;
  const logo = LOGOS[slug];
  if (!logo) return <Type className={className} style={{ color: 'var(--lux-ink)' }} aria-hidden="true" />;
  return (
    <svg
      viewBox={logo.viewBox}
      className={`${className} ${logo.viewBox === '0 0 48 48' ? 'brand-logo--outline' : ''}`}
      style={{ color: color || 'var(--lux-ink)' }}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: logo.body }}
    />
  );
};

const TOOLS_TOTAL = TOOL_CATEGORIES.length + 1;

const PlanPill = ({ tool, className = '' }) => (
  <span className={`social-tool__plan social-tool__plan--free relative z-10 ${className}`}>Free{tool.limited ? '*' : ''}</span>
);

const ToolsCover = ({ theme }) => (
  <Frame theme={theme} footer={<Progress current={1} total={TOOLS_TOTAL} />}>
    <span className="social-badge mb-10">
      <Sparkles className="h-7 w-7" />
      {TOOLS_COVER.badge.split(/(\d+€)/).map((part, i) =>
        /^\d+€$/.test(part) ? <span key={i} className="social-price">{part}</span> : part
      )}
    </span>

    <h1 className="social-cover__title font-bold text-white luxury-heading text-center mb-8">
      {TOOLS_COVER.titleTop} <span className="lux-gold-text">{TOOLS_COVER.titleAccent}</span>
      <br />
      {TOOLS_COVER.titleBottom}
    </h1>
    <p className="social-cover__intro text-gray-300 text-center mb-12">{TOOLS_COVER.intro}</p>

    <div className="social-cover__list w-full mb-12">
      {TOOL_CATEGORIES.map((data, index) => (
        <SpotlightCard key={data.id} tilt={0} className="social-cover__item rounded-[2rem] text-left">
          <span className="social-tool__index relative z-10" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
          <div className="relative z-10 min-w-0 flex-1">
            <h3 className="social-cover__name font-bold text-white">{data.category}</h3>
            <p className="social-cover__count text-gray-300">
              {data.main.length} εργαλεία · +{data.bonus.length} έξτρα
            </p>
          </div>
          <div className="social-cover__stack relative z-10">
            {data.main.map((tool) => (
              <span key={tool.slug} className="social-cover__chip">
                <BrandLogo slug={tool.slug} color={tool.color} className="social-cover__mark" />
              </span>
            ))}
          </div>
        </SpotlightCard>
      ))}
    </div>

    <span className="lux-btn lux-btn--primary social-cta social-cover__swipe">
      <span className="lux-btn__glow" aria-hidden="true" />
      <span className="relative z-10">{TOOLS_COVER.swipe}</span>
      <ArrowRight className="relative z-10 h-9 w-9" />
    </span>
    <p className="social-tools__outro mt-8">
      <Bookmark className="h-7 w-7" />
      {OUTRO}
    </p>
  </Frame>
);

const FreeToolsPost = ({ theme, data, index }) => {
  const dense = data.main.length > 4;
  return (
    <Frame theme={theme} footer={<Progress current={index + 2} total={TOOLS_TOTAL} />}>
      <SectionHeading prefix={data.titlePrefix} accent={data.titleAccent} className={`social-category-heading ${dense ? 'mb-9' : 'mb-12'}`} />

      <div className={`social-grid w-full mb-6 ${dense ? 'social-grid--dense' : ''}`}>
        {data.main.map((tool, toolIndex) => (
          <SpotlightCard key={tool.slug} tilt={0} className="social-box rounded-[2rem] text-left">
            <span className="lux-card__index social-box__index" aria-hidden="true">{String(toolIndex + 1).padStart(2, '0')}</span>
            <div className="social-box__head relative z-10">
              <span className="social-box__logo" style={{ '--brand': tool.color || 'var(--lux-cyan)' }}>
                <BrandLogo slug={tool.slug} color={tool.color} className="social-box__mark" />
              </span>
              {dense && <PlanPill tool={tool} />}
            </div>
            <div className="relative z-10">
              <h3 className="social-box__name font-bold text-white">{tool.name}</h3>
              <p className="social-box__role text-gray-300">{tool.role}</p>
            </div>
            {!dense && <PlanPill tool={tool} className="social-box__plan" />}
          </SpotlightCard>
        ))}
      </div>

      {data.main.some((tool) => tool.limited) && <p className="social-tools__note w-full mb-6">{LIMITED_NOTE}</p>}

      <div className="social-bonus w-full">
        <span className="social-bonus__label">+ {BONUS_LABEL}</span>
        <span className="lux-divider social-bonus__rule" />
        <div className="flex gap-4">
          {data.bonus.map((tool) => (
            <span key={tool.slug} className="lux-pill social-bonus__pill">
              <BrandLogo slug={tool.slug} color={tool.color} className="social-bonus__mark relative z-10" />
              <span className="relative z-10">{tool.name}</span>
            </span>
          ))}
        </div>
      </div>
    </Frame>
  );
};

/* ---------- Google reviews ---------- */

const GoogleG = ({ className = '' }) => (
  <svg viewBox={GOOGLE_G.viewBox} className={className} aria-hidden="true" dangerouslySetInnerHTML={{ __html: GOOGLE_G.body }} />
);

const Stars = ({ className = '' }) => (
  <span className={`flex gap-1 text-yellow-400 ${className}`}>
    {[...Array(5)].map((_, i) => (
      <Star key={i} className="h-full w-auto aspect-square fill-current lux-star" />
    ))}
  </span>
);

const ReviewAvatar = ({ avatar, name }) => {
  const project = avatar.project && PROJECTS.find((item) => item.title === avatar.project);
  if (project) {
    return (
      <img
        src={project.image}
        alt={project.alt}
        className="social-review__avatar social-review__avatar--logo"
        style={{ background: avatar.fill || 'transparent' }}
      />
    );
  }
  if (avatar.image) {
    const src = AVATAR_FILES[avatar.image] || avatar.image;
    return <img src={src} alt={name} className="social-review__avatar object-cover" />;
  }
  return (
    <span className="social-review__avatar social-review__avatar--letter" style={{ background: avatar.color }}>
      {avatar.letter}
    </span>
  );
};

const ReviewCard = ({ review }) => (
  <SpotlightCard tilt={0} className="testimonial-card social-review rounded-[2rem] text-left">
    <Quote className="lux-quote-mark social-review__quote" aria-hidden="true" />
    <div className="relative z-10 flex items-center gap-5 mb-5">
      <ReviewAvatar avatar={review.avatar} name={review.name} />
      <div className="min-w-0 flex-1">
        <h4 className="social-review__name font-bold text-white">{review.name}</h4>
        <p className="social-review__category">
          <UtensilsCrossed className="h-[1.1em] w-[1.1em]" />
          {review.category}
        </p>
        <Stars className="social-review__stars" />
      </div>
      <GoogleG className="social-review__g" />
    </div>
    <p className="relative z-10 social-review__text text-gray-300">
      <Highlighted text={review.text} />
    </p>
  </SpotlightCard>
);

const ReviewsSlide = ({ theme, slide }) => {
  const t = TESTIMONIALS_TRANSLATIONS[LANG];
  const total = REVIEW_SLIDES.length;
  const last = slide === total - 1;
  const heading = REVIEW_HEADINGS[slide] || { prefix: t.titlePrefix, accent: t.titleAccent, suffix: t.titleSuffix };
  return (
    <Frame
      theme={theme}
      footer={<Progress current={slide + 1} total={total} />}
      corner={
        <span className="social-google-pill">
          <GoogleG className="social-google-pill__g" />
          <span>{REVIEWS_COPY.source}</span>
          <Stars className="social-google-pill__stars" />
        </span>
      }
    >
      <SectionHeading prefix={heading.prefix} accent={heading.accent} suffix={heading.suffix} className="mb-10" />
      <div className="social-reviews w-full">
        {REVIEW_SLIDES[slide].map((index) => (
          <ReviewCard key={index} review={GOOGLE_REVIEWS[index]} />
        ))}
      </div>
      {last ? (
        <span className="lux-btn lux-btn--primary social-cta social-reviews__cta mt-10">
          <span className="lux-btn__glow" aria-hidden="true" />
          <GoogleG className="relative z-10 social-reviews__cta-g" />
          <span className="relative z-10">{REVIEWS_COPY.cta}</span>
        </span>
      ) : (
        <p className="social-tools__outro mt-10">
          Σύρε για περισσότερες
          <ArrowRight className="h-7 w-7" />
        </p>
      )}
    </Frame>
  );
};

/* ---------- Barber booking pitch (Koulis 1980 as example) ---------- */

const BOOKING_ICONS = {
  user: UserRound,
  scissors: Scissors,
  calendar: CalendarCheck,
  message: MessageCircle,
  phoneOff: PhoneOff,
  clock: Clock,
  languages: Languages,
  palette: Palette,
  sparkles: Sparkles,
  sliders: SlidersHorizontal,
  zap: Zap,
  dashboard: LayoutDashboard,
};
const BOOKING_TOTAL = 4;
const bookingProject = () => PROJECTS.find((item) => item.title === BARBER_BOOKING.project);
const bookingDomain = () => (bookingProject()?.imageLink || '').replace(/^https?:\/\//, '').replace(/\/$/, '');

const PhoneMockup = ({ src, alt, className = '' }) => (
  <div className={`social-phone ${className}`}>
    <span className="social-phone__notch" aria-hidden="true" />
    <img src={src} alt={alt} className="social-phone__screen" />
  </div>
);

const BookingCover = ({ theme }) => {
  const c = BARBER_BOOKING.cover;
  const project = bookingProject();
  return (
    <Frame theme={theme} footer={<Progress current={1} total={BOOKING_TOTAL} />}>
      <div className="social-booking-cover w-full">
        <div className="social-booking-cover__copy">
          <span className="social-badge mb-9">
            <Scissors className="h-7 w-7" />
            {c.badge}
          </span>
          <h1 className="social-booking-cover__title font-bold text-white luxury-heading mb-7">
            {c.titleTop}
            <br />
            <span className="lux-gold-text">{c.titleAccent}</span> {c.titleBottom}
          </h1>
          <p className="social-booking-cover__intro text-gray-300 mb-10">{c.intro}</p>
          <span className="lux-pill social-booking-live">
            <img src={project.image} alt={project.alt} className="social-booking-live__logo relative z-10" />
            <span className="relative z-10">
              {c.example} <strong className="text-white">{bookingDomain()}</strong>
            </span>
          </span>
        </div>
        <PhoneMockup src={koulisBarbers} alt="Επιλογή κουρέα στο koulis80.gr" className="social-booking-cover__phone" />
      </div>
    </Frame>
  );
};

const BookingSteps = ({ theme }) => {
  const t = BARBER_BOOKING.steps;
  return (
    <Frame theme={theme} footer={<Progress current={2} total={BOOKING_TOTAL} />}>
      <SectionHeading prefix={t.titlePrefix} accent={t.titleAccent} suffix={t.titleSuffix} className="mb-10" />
      <div className="social-booking-steps w-full">
        <ol className="social-booking-steps__list">
          {t.items.map((item, index) => {
            const Icon = BOOKING_ICONS[item.icon];
            return (
              <li key={item.label}>
                <SpotlightCard tilt={0} className="social-booking-step rounded-[1.6rem] text-left">
                  <span className="social-booking-step__num relative z-10">{index + 1}</span>
                  <div className="relative z-10 min-w-0">
                    <h3 className="social-booking-step__label font-bold text-white">
                      <Icon className="h-[0.9em] w-[0.9em] text-primary" />
                      {item.label}
                    </h3>
                    <p className="social-booking-step__text text-gray-300">{item.text}</p>
                  </div>
                </SpotlightCard>
              </li>
            );
          })}
        </ol>
        <PhoneMockup src={koulisCalendar} alt="Ημερολόγιο κρατήσεων στο koulis80.gr" className="social-booking-steps__phone" />
      </div>
    </Frame>
  );
};

const BookingBenefits = ({ theme }) => {
  const t = BARBER_BOOKING.benefits;
  return (
    <Frame theme={theme} footer={<Progress current={3} total={BOOKING_TOTAL} />}>
      <SectionHeading prefix={t.titlePrefix} accent={t.titleAccent} suffix={t.titleSuffix} className="mb-10" />
      <div className={`social-grid w-full ${t.items.length > 4 ? 'social-grid--dense social-booking-benefits--dense' : ''}`}>
        {t.items.map((item, index) => {
          const Icon = BOOKING_ICONS[item.icon];
          return (
            <SpotlightCard key={item.label} tilt={0} className="social-box rounded-[2rem] text-left">
              <span className="lux-card__index social-box__index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <span className="lux-icon-orb social-booking-benefit__icon relative z-10">
                <span className="lux-icon-orb__ring" aria-hidden="true" />
                <Icon className="relative z-10 h-9 w-9 text-primary" />
              </span>
              <div className="relative z-10">
                <h3 className="social-box__name font-bold text-white">{item.label}</h3>
                <p className="social-box__role text-gray-300">{item.text}</p>
              </div>
            </SpotlightCard>
          );
        })}
      </div>
    </Frame>
  );
};

const BookingCta = ({ theme }) => {
  const t = BARBER_BOOKING.cta;
  const project = bookingProject();
  return (
    <Frame theme={theme} footer={<Progress current={4} total={BOOKING_TOTAL} />}>
      <div className="flex flex-col items-center text-center">
        <span className="lux-logo-ring social-project__ring mb-10">
          <span className="lux-logo-ring__spin" aria-hidden="true" />
          <img src={project.image} alt={project.alt} className="lux-logo-ring__img social-project__logo" />
        </span>
        <SectionHeading prefix={t.titlePrefix} accent={t.titleAccent} suffix={t.titleSuffix} className="mb-8" />
        <p className="social-booking-cta__text text-gray-300 mb-12">{t.text}</p>
        <span className="lux-btn lux-btn--primary social-cta mb-10">
          <span className="lux-btn__glow" aria-hidden="true" />
          <MessageCircle className="relative z-10 h-9 w-9" />
          <span className="relative z-10">{t.button}</span>
        </span>
        <p className="social-tools__outro">
          <Globe className="h-7 w-7" />
          Δες το live: {bookingDomain()}
        </p>
      </div>
    </Frame>
  );
};

/* ---------- Clients logo wall ---------- */

const CLIENT_ICONS = { globe: Globe, message: MessageCircle, sliders: SlidersHorizontal, rocket: Rocket };

const ClientsWallPost = ({ theme }) => {
  const c = CLIENTS_COPY;
  const clients = PROJECTS.filter((item) => item.image && !CLIENTS_EXCLUDE.includes(item.title)).slice().reverse();

  return (
    <Frame theme={theme}>
      <SectionHeading prefix={c.titlePrefix} accent={c.titleAccent} className="mb-12" />

      <div className="social-clients w-full mb-14">
        {clients.map((client) => (
          <div key={client.title} className="social-client">
            <span className="social-client__logo">
              <img src={client.image} alt={client.alt} />
            </span>
            <span className="social-client__name">{client.title}</span>
          </div>
        ))}
      </div>

      <div className="social-clients__services w-full mb-10">
        {CLIENT_STEPS.map(({ icon, label, text }, index) => {
          const Icon = CLIENT_ICONS[icon];
          return (
            <SpotlightCard key={label} tilt={0} className="social-service rounded-[1.6rem]">
              <span className="relative z-10 social-service__step">{String(index + 1).padStart(2, '0')}</span>
              <Icon className="relative z-10 social-service__icon text-primary" />
              <span className="relative z-10 social-service__title font-bold text-white">{label}</span>
              <span className="relative z-10 social-service__label text-gray-300">{text}</span>
              {index < CLIENT_STEPS.length - 1 && <ArrowRight className="social-service__arrow" aria-hidden="true" />}
            </SpotlightCard>
          );
        })}
      </div>
      <p className="social-clients__outro font-bold text-white luxury-heading">
        <span className="lux-gold-text">{c.outro}</span>
      </p>
    </Frame>
  );
};

/* ---------- New business guide (editorial layout: story bars, left-aligned) ---------- */

const NB_ICONS = { palette: Palette, map: MapPin, instagram: Instagram, globe: Globe, mail: Mail, qr: QrCode, zap: Zap };
const NbIcon = ({ icon, className = '' }) => {
  if (icon === 'google') {
    return (
      <svg viewBox={LOGOS.google.viewBox} className={`${className} text-primary`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: LOGOS.google.body }} />
    );
  }
  const Icon = NB_ICONS[icon];
  return <Icon className={`${className} text-primary`} />;
};
const NB_TOTAL = NEW_BUSINESS.stepSlides.length + 2;
const nbClients = () => PROJECTS.filter((item) => item.image && !CLIENTS_EXCLUDE.includes(item.title)).slice().reverse();

// Its own frame: Instagram-story progress bars on top, «Σύρε» bottom right.
const NbFrame = ({ theme, current, total = NB_TOTAL, children }) => (
  <div className="social-frame social-nbf">
    <div className="social-frame__bg" aria-hidden="true">
      <div className="lux-hero__grid" />
      <div className="lux-aurora">
        <span className="lux-aurora__band lux-aurora__band--one" />
        <span className="lux-aurora__band lux-aurora__band--two" />
        <span className="lux-aurora__band lux-aurora__band--three" />
      </div>
      <span className="social-nbf__orb" />
    </div>
    <div className="lux-grain" aria-hidden="true" />

    <div className="social-nbf__bars">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`social-nbf__bar ${i < current ? 'is-done' : ''}`} />
      ))}
    </div>

    <header className="social-nbf__top">
      <img src={LOGO_URL} alt="UBD" className="social-frame__logo" style={{ filter: LOGO_FILTER[theme] }} />
      <span className="social-nbf__count">
        <span className="lux-gold-text">{String(current).padStart(2, '0')}</span>
        <span className="social-nbf__count-total">/{String(total).padStart(2, '0')}</span>
      </span>
    </header>

    <main className="social-nbf__body">{children}</main>

    <footer className="social-nbf__bottom">
      <span>@ubd.gr</span>
      {current < total ? (
        <span className="social-nbf__swipe">
          Σύρε <ArrowRight className="h-7 w-7" />
        </span>
      ) : (
        <span>ubd.gr</span>
      )}
    </footer>
  </div>
);

const NbHeading = ({ kicker, prefix, accent, suffix }) => (
  <div className="social-nbf__heading">
    {kicker && <span className="social-nbf__kicker">{kicker}</span>}
    <h2 className="social-nbf__h2 font-bold text-white luxury-heading">
      {prefix} <span className="lux-gold-text">{accent}</span>{suffix ? ` ${suffix}` : ''}
    </h2>
  </div>
);

const NewBusinessCover = ({ theme }) => {
  const c = NEW_BUSINESS.cover;
  return (
    <NbFrame theme={theme} current={1}>
      <span className="social-nbf__tag">
        <Store className="h-7 w-7" />
        {c.badge}
      </span>
      <h1 className="social-nbf__h1 font-bold text-white luxury-heading">
        {c.titleTop} <span className="lux-gold-text">{c.titleAccent}</span> {c.titleBottom}
      </h1>
      <p className="social-nbf__lead text-gray-300">{c.intro}</p>
      <div className="social-nbf__bento w-full">
        {NEW_BUSINESS.steps.map((step, index) => (
          <SpotlightCard key={step.title} tilt={0} className="social-nbf__cell rounded-[1.6rem] text-left">
            <span className="social-nbf__cell-num relative z-10" aria-hidden="true">{index + 1}</span>
            <NbIcon icon={step.icon} className="relative z-10 social-nbf__cell-icon" />
            <span className="relative z-10 social-nbf__cell-label font-bold text-white">{step.title}</span>
          </SpotlightCard>
        ))}
      </div>
    </NbFrame>
  );
};

const NewBusinessSteps = ({ theme, slide }) => {
  const s = NEW_BUSINESS.stepSlides[slide];
  const first = s.items[0] + 1;
  const last = s.items[s.items.length - 1] + 1;
  return (
    <NbFrame theme={theme} current={slide + 2}>
      <NbHeading kicker={`Βήματα ${first}–${last}`} prefix={s.titlePrefix} accent={s.titleAccent} suffix={s.titleSuffix} />
      <ol className="social-nbf__list w-full">
        {s.items.map((index) => {
          const step = NEW_BUSINESS.steps[index];
          return (
            <li key={step.title} className="social-nbf__row">
              <span className="social-nbf__big-num" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <div className="social-nbf__row-body">
                <h3 className="social-nbf__row-title font-bold text-white">
                  <NbIcon icon={step.icon} className="social-nbf__row-icon" />
                  {step.title}
                </h3>
                <p className="social-nbf__row-text text-gray-300">{step.text}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </NbFrame>
  );
};

const NewBusinessCta = ({ theme }) => {
  const c = NEW_BUSINESS.cta;
  const clients = nbClients();
  return (
    <NbFrame theme={theme} current={NB_TOTAL}>
      <NbHeading kicker="Το επόμενο βήμα είναι δικό σου" prefix={c.titlePrefix} accent={c.titleAccent} />
      <p className="social-nbf__lead text-gray-300">{c.text}</p>
      <span className="lux-btn lux-btn--primary social-cta social-nbf__cta">
        <span className="lux-btn__glow" aria-hidden="true" />
        <MessageCircle className="relative z-10 h-9 w-9" />
        <span className="relative z-10">{c.button}</span>
      </span>
      <div className="social-nb__proof social-nbf__stack-proof">
        <div className="social-cover__stack social-nb__stack">
          {clients.map((client) => (
            <span key={client.title} className="social-cover__chip social-nb__proof-chip">
              <img src={client.image} alt={client.alt} />
            </span>
          ))}
        </div>
        <p className="social-nb__proof-text text-gray-300">
          <strong className="lux-gold-text">{clients.length}</strong> {c.proof}
        </p>
      </div>
    </NbFrame>
  );
};

/* ---------- «Κατεβασμένα ρολά» persuasion carousel ---------- */

const SH_TOTAL = 5;

const Shutter = ({ sign, open = false }) => (
  <div className={`social-sh__shop ${open ? 'is-open' : ''}`} aria-hidden="true">
    <div className="social-sh__awning" />
    <div className="social-sh__shutter">
      {open && <span className="social-sh__rolled" />}
      <span className="social-sh__sign">{sign}</span>
    </div>
  </div>
);

const ShuttersHook = ({ theme }) => {
  const h = SHUTTERS.hook;
  return (
    <NbFrame theme={theme} current={1} total={SH_TOTAL}>
      <span className="social-nbf__tag">
        <Store className="h-7 w-7" />
        {h.tag}
      </span>
      <h1 className="social-sh__mega font-bold text-white luxury-heading">
        {h.lines.map((line) => (
          <span key={line} className="block">{line}</span>
        ))}
        <span className="block lux-gold-text">{h.accent}</span>
      </h1>
      <div className="social-sh__hook-bottom w-full">
        <p className="social-sh__sub text-gray-300">{h.sub}</p>
        <Shutter sign={h.sign} />
      </div>
    </NbFrame>
  );
};

const ShuttersEra = ({ theme }) => {
  const e = SHUTTERS.era;
  const Column = ({ data, now }) => (
    <SpotlightCard tilt={0} className={`social-sh__col rounded-[2rem] text-left ${now ? 'social-sh__col--now' : ''}`}>
      <span className={`relative z-10 social-sh__col-label ${now ? 'lux-gold-text' : ''}`}>{data.label}</span>
      <ul className="relative z-10 social-sh__col-list">
        {data.items.map((item) => (
          <li key={item} className={now ? 'text-white' : 'social-sh__then-item'}>{item}</li>
        ))}
      </ul>
    </SpotlightCard>
  );
  return (
    <NbFrame theme={theme} current={2} total={SH_TOTAL}>
      <NbHeading kicker={e.kicker} prefix={e.titlePrefix} accent={e.titleAccent} />
      <div className="social-sh__cols w-full">
        <Column data={e.then} />
        <span className="social-sh__vs"><ArrowRight className="h-9 w-9" /></span>
        <Column data={e.now} now />
      </div>
    </NbFrame>
  );
};

const ShuttersWom = ({ theme }) => {
  const w = SHUTTERS.wom;
  return (
    <NbFrame theme={theme} current={3} total={SH_TOTAL}>
      <span className="social-nbf__kicker mb-6">{w.kicker}</span>
      <h2 className="social-sh__big font-bold text-white luxury-heading">
        {w.title} <span className="lux-gold-text">{w.accent}</span>
      </h2>
      <SpotlightCard tilt={0} className="social-sh__search rounded-[2rem] w-full">
        <div className="relative z-10 social-sh__search-bar">
          <Search className="h-8 w-8 text-primary" />
          <span className="social-sh__query">{w.query}</span>
          <span className="social-sh__caret" />
        </div>
        <div className="relative z-10 social-sh__empty">
          <span className="social-sh__empty-line" />
          <span className="social-sh__empty-line social-sh__empty-line--short" />
          <p className="social-sh__empty-text">{w.empty}</p>
        </div>
      </SpotlightCard>
      <p className="social-sh__punch font-bold">{w.punch}</p>
    </NbFrame>
  );
};

const ShuttersLift = ({ theme }) => {
  const l = SHUTTERS.lift;
  const clients = nbClients();
  return (
    <NbFrame theme={theme} current={4} total={SH_TOTAL}>
      <NbHeading kicker={l.kicker} prefix={l.titlePrefix} accent={l.titleAccent} />
      <p className="social-nbf__lead text-gray-300">{l.text}</p>
      <div className="social-sh__chips w-full">
        {l.items.map((item, index) => (
          <span key={item} className={`lux-pill social-sh__chip ${index === l.items.length - 1 ? 'social-sh__chip--more' : ''}`}>
            <span className="relative z-10">{item}</span>
          </span>
        ))}
      </div>
      <div className="social-nb__proof social-nbf__stack-proof">
        <div className="social-cover__stack social-nb__stack">
          {clients.map((client) => (
            <span key={client.title} className="social-cover__chip social-nb__proof-chip">
              <img src={client.image} alt={client.alt} />
            </span>
          ))}
        </div>
        <p className="social-nb__proof-text text-gray-300">
          <strong className="lux-gold-text">{clients.length}</strong> {l.proof}
        </p>
      </div>
    </NbFrame>
  );
};

const ShuttersCta = ({ theme }) => {
  const c = SHUTTERS.cta;
  return (
    <NbFrame theme={theme} current={5} total={SH_TOTAL}>
      <span className="social-nbf__kicker mb-6">{c.kicker}</span>
      <h2 className="social-sh__mega font-bold text-white luxury-heading">
        {c.titlePrefix} <span className="lux-gold-text">{c.titleAccent}</span>
      </h2>
      <p className="social-nbf__lead text-gray-300">{c.text}</p>
      <span className="lux-btn lux-btn--primary social-cta social-sh__cta">
        <span className="lux-btn__glow" aria-hidden="true" />
        <Send className="relative z-10 h-9 w-9" />
        <span className="relative z-10">{c.button}</span>
      </span>
      <div className="social-sh__cta-shop w-full">
        <Shutter sign={SHUTTERS.hook.sign} open />
      </div>
    </NbFrame>
  );
};

/* ---------- «Οι δικαιολογίες» — DM-style carousel ---------- */

const EX_TOTAL = EXCUSES.slides.length + 2;

const ChatFrame = ({ theme, current, draft, children }) => (
  <div className="social-frame social-chat">
    <div className="social-frame__bg" aria-hidden="true">
      <div className="lux-hero__grid" />
      <div className="lux-aurora">
        <span className="lux-aurora__band lux-aurora__band--one" />
        <span className="lux-aurora__band lux-aurora__band--two" />
        <span className="lux-aurora__band lux-aurora__band--three" />
      </div>
    </div>
    <div className="lux-grain" aria-hidden="true" />

    <header className="social-chat__top">
      <ChevronLeft className="social-chat__back" />
      <img src={LOGO_URL} alt="UBD" className="social-chat__logo" style={{ filter: LOGO_FILTER[theme] }} />
      <span className="social-chat__status">
        <span className="social-chat__dot" />
        online
      </span>
      <span className="social-chat__dots">
        {Array.from({ length: EX_TOTAL }, (_, i) => (
          <span key={i} className={`social-chat__pip ${i + 1 === current ? 'is-active' : ''}`} />
        ))}
      </span>
    </header>

    <main className="social-chat__body">{children}</main>

    <footer className="social-chat__input">
      <span className={`social-chat__field ${draft ? 'is-filled' : ''}`}>{draft || EXCUSES.placeholder}</span>
      <span className="social-chat__send">
        <Send className="h-8 w-8" />
      </span>
    </footer>
  </div>
);

const Bubble = ({ from, children, label }) => (
  <div className={`social-bubble social-bubble--${from}`}>
    <span className="social-bubble__label">{label}</span>
    <div className="social-bubble__body">{children}</div>
  </div>
);

const ExcusesCover = ({ theme }) => {
  const c = EXCUSES.cover;
  return (
    <NbFrame theme={theme} current={1} total={EX_TOTAL}>
      <span className="social-nbf__kicker mb-6">{c.kicker}</span>
      <h1 className="social-chat__title font-bold text-white luxury-heading">
        {c.titlePrefix} <span className="lux-gold-text">{c.titleAccent}</span> {c.titleSuffix}
      </h1>
      <div className="social-chat__pile w-full">
        {EXCUSES.items.map((item, index) => (
          <span key={item.excuse} className="social-chat__pile-item" style={{ '--i': index }}>
            {item.excuse}
          </span>
        ))}
      </div>
    </NbFrame>
  );
};

const ExcuseSlide = ({ theme, slide }) => {
  const s = EXCUSES.slides[slide];
  return (
    <NbFrame theme={theme} current={slide + 2} total={EX_TOTAL}>
      <h2 className="social-chat__slide-title font-bold text-white luxury-heading">
        {s.titlePrefix} <span className="lux-gold-text">{s.titleAccent}</span>
      </h2>
      <div className="social-chat__thread social-chat__thread--compact w-full">
        {s.items.map((index) => {
          const item = EXCUSES.items[index];
          return (
            <div key={item.excuse} className="social-chat__pair">
              <Bubble from="them" label={EXCUSES.sender}>
                <p className="social-bubble__excuse">{item.excuse}</p>
              </Bubble>
              <Bubble from="us" label={EXCUSES.replier}>
                <p className="social-bubble__reply">{item.reply}</p>
              </Bubble>
            </div>
          );
        })}
      </div>
    </NbFrame>
  );
};

const ExcusesCta = ({ theme }) => {
  const c = EXCUSES.cta;
  return (
    <NbFrame theme={theme} current={EX_TOTAL} total={EX_TOTAL}>
      <h2 className="social-chat__title social-chat__title--cta font-bold text-white luxury-heading">
        {c.titlePrefix}
        <br />
        <span className="lux-gold-text">{c.titleAccent}</span>
      </h2>
      <span className="lux-btn lux-btn--primary social-cta social-chat__cta">
        <span className="lux-btn__glow" aria-hidden="true" />
        <MessageCircle className="relative z-10 h-9 w-9" />
        <span className="relative z-10">{c.button}</span>
      </span>
      <div className="social-chat__input social-chat__input--inline w-full">
        <span className="social-chat__field is-filled">{c.draft}</span>
        <span className="social-chat__send">
          <Send className="h-8 w-8" />
        </span>
      </div>
    </NbFrame>
  );
};

/* ---------- Guide: posts in the style of your site (free-tools UI, violet palette) ---------- */

const SPG_ICONS = {
  palette: Palette, component: Component, frame: FrameIcon, file: FileCode, guide: ScrollText,
  preview: MonitorPlay, download: Download, theme: SunMoon, bot: Bot,
  badge: BadgeCheck, repeat: Repeat, layers: Layers,
};
const SPG_TOTAL = SITE_POSTS_GUIDE.slides.length + 2;
const SPG_VARIANT = 'violet';

const GuideCover = ({ theme }) => {
  const c = SITE_POSTS_GUIDE.cover;
  const steps = SITE_POSTS_GUIDE.slides.flatMap((slide) => slide.items);
  return (
    <Frame theme={theme} variant={SPG_VARIANT} footer={<Progress current={1} total={SPG_TOTAL} />}>
      <span className="social-badge mb-10">
        <Sparkles className="h-7 w-7" />
        {c.badge}
      </span>
      <h1 className="social-cover__title font-bold text-white luxury-heading text-center mb-8">
        {c.titleTop} <span className="lux-gold-text">{c.titleAccent}</span>
        <br />
        {c.titleBottom}
      </h1>
      <p className="social-cover__intro text-gray-300 text-center mb-12">{c.intro}</p>
      <div className="social-spg__chips w-full mb-12">
        {steps.map((step, index) => {
          const Icon = SPG_ICONS[step.icon];
          return (
            <span key={step.name} className="lux-pill social-spg__chip">
              <span className="social-spg__chip-num relative z-10">{String(index + 1).padStart(2, '0')}</span>
              <Icon className="relative z-10 h-7 w-7 text-primary" />
              <span className="relative z-10">{step.name}</span>
            </span>
          );
        })}
      </div>
      <span className="lux-btn lux-btn--primary social-cta social-cover__swipe">
        <span className="lux-btn__glow" aria-hidden="true" />
        <span className="relative z-10">{c.swipe}</span>
        <ArrowRight className="relative z-10 h-9 w-9" />
      </span>
    </Frame>
  );
};

const GuideSteps = ({ theme, slide }) => {
  const data = SITE_POSTS_GUIDE.slides[slide];
  const offset = SITE_POSTS_GUIDE.slides.slice(0, slide).reduce((n, s) => n + s.items.length, 0);
  return (
    <Frame theme={theme} variant={SPG_VARIANT} footer={<Progress current={slide + 2} total={SPG_TOTAL} />}>
      <span className="social-badge mb-7">
        <Sparkles className="h-7 w-7" />
        {data.category}
      </span>
      <SectionHeading prefix={data.titlePrefix} accent={data.titleAccent} className="mb-10" />
      <div className="social-grid w-full">
        {data.items.map((item, index) => {
          const Icon = SPG_ICONS[item.icon];
          return (
            <SpotlightCard key={item.name} tilt={0} className="social-box rounded-[2rem] text-left">
              <span className="lux-card__index social-box__index" aria-hidden="true">{String(offset + index + 1).padStart(2, '0')}</span>
              <span className="social-box__logo relative z-10" style={{ '--brand': 'var(--lux-cyan)' }}>
                <Icon className="social-box__mark text-primary" />
              </span>
              <div className="relative z-10">
                <h3 className="social-box__name font-bold text-white">{item.name}</h3>
                <p className="social-box__role text-gray-300">{item.role}</p>
              </div>
            </SpotlightCard>
          );
        })}
      </div>
    </Frame>
  );
};

const GuideWhy = ({ theme }) => {
  const w = SITE_POSTS_GUIDE.why;
  return (
    <Frame theme={theme} variant={SPG_VARIANT} footer={<Progress current={SPG_TOTAL} total={SPG_TOTAL} />}>
      <span className="social-badge mb-7">
        <Sparkles className="h-7 w-7" />
        {w.category}
      </span>
      <SectionHeading prefix={w.titlePrefix} accent={w.titleAccent} className="mb-10" />
      <div className="social-spg__why w-full mb-9">
        {w.items.map((item) => {
          const Icon = SPG_ICONS[item.icon];
          return (
            <SpotlightCard key={item.text} tilt={0} className="social-spg__why-row rounded-[1.6rem] text-left">
              <span className="lux-icon-orb social-spg__why-icon relative z-10">
                <span className="lux-icon-orb__ring" aria-hidden="true" />
                <Icon className="relative z-10 h-9 w-9 text-primary" />
              </span>
              <p className="relative z-10 social-spg__why-text font-bold text-white">{item.text}</p>
            </SpotlightCard>
          );
        })}
      </div>
      <div className="social-bonus w-full mb-9">
        <span className="social-bonus__label">Stack</span>
        <span className="lux-divider social-bonus__rule" />
        <div className="flex gap-3">
          {w.stack.map((tool) => (
            <span key={tool.slug} className="lux-pill social-bonus__pill">
              <BrandLogo slug={tool.slug} color={tool.color} className="social-bonus__mark relative z-10" />
              <span className="relative z-10">{tool.name}</span>
            </span>
          ))}
        </div>
      </div>
      <span className="lux-btn lux-btn--primary social-cta social-spg__cta">
        <span className="lux-btn__glow" aria-hidden="true" />
        <MessageCircle className="relative z-10 h-9 w-9" />
        <span className="relative z-10">{w.cta}</span>
      </span>
    </Frame>
  );
};

/* ---------- «Ένα laptop αρκεί» — dev setup (violet palette, dark only) ---------- */

const DS_TOTAL = DEV_SETUP.slides.length + 2;
const DS_ICONS = { laptop: LaptopIcon, wallet: Wallet, bot: Bot, brain: Brain, gitGraph: GitGraph };
// Tools without a bundled brand mark fall back to a Lucide icon in the brand colour.
const ToolMark = ({ tool, className }) => {
  if (tool.icon && DS_ICONS[tool.icon]) {
    const Icon = DS_ICONS[tool.icon];
    return <Icon className={className} style={{ color: tool.color }} strokeWidth={2.2} />;
  }
  return <BrandLogo slug={tool.slug} color={tool.color} className={className} />;
};

const DevSetupCover = ({ theme }) => {
  const c = DEV_SETUP.cover;
  const tools = DEV_SETUP.slides.flatMap((slide) => slide.items);
  return (
    <Frame theme={theme} variant={SPG_VARIANT} footer={<Progress current={1} total={DS_TOTAL} />}>
      <span className="social-badge mb-10">
        <LaptopIcon className="h-7 w-7" />
        {c.badge}
      </span>
      <h1 className="social-cover__title font-bold text-white luxury-heading text-center mb-8">
        {c.titleTop} <span className="lux-gold-text">{c.titleAccent}</span>
        <br />
        {c.titleBottom}
      </h1>
      <p className="social-cover__intro text-gray-300 text-center mb-12">{c.intro}</p>
      <div className="social-ds__logos w-full mb-12">
        {tools.map((tool) => (
          <SpotlightCard key={tool.slug} tilt={0} className="social-ds__tile rounded-[1.6rem]">
            <ToolMark tool={tool} className="relative z-10 social-ds__tile-mark" />
            <span className="relative z-10 social-ds__tile-name">{tool.name}</span>
          </SpotlightCard>
        ))}
      </div>
      <span className="lux-btn lux-btn--primary social-cta social-cover__swipe">
        <span className="lux-btn__glow" aria-hidden="true" />
        <span className="relative z-10">{c.swipe}</span>
        <ArrowRight className="relative z-10 h-9 w-9" />
      </span>
    </Frame>
  );
};

const DevSetupSlide = ({ theme, slide }) => {
  const data = DEV_SETUP.slides[slide];
  const offset = DEV_SETUP.slides.slice(0, slide).reduce((n, s) => n + s.items.length, 0);
  return (
    <Frame theme={theme} variant={SPG_VARIANT} footer={<Progress current={slide + 2} total={DS_TOTAL} />}>
      <span className="social-badge mb-7">
        <LaptopIcon className="h-7 w-7" />
        {DEV_SETUP.cover.badge}
      </span>
      <SectionHeading prefix={data.titlePrefix} accent={data.titleAccent} className="mb-10" />
      <div className="social-grid social-ds__grid w-full">
        {data.items.map((tool, index) => (
          <SpotlightCard key={tool.slug} tilt={0} className="social-box rounded-[2rem] text-left">
            <span className="lux-card__index social-box__index" aria-hidden="true">{String(offset + index + 1).padStart(2, '0')}</span>
            <span className="social-box__logo relative z-10" style={{ '--brand': tool.color || 'var(--lux-cyan)' }}>
              <ToolMark tool={tool} className="social-box__mark" />
            </span>
            <div className="relative z-10">
              <h3 className="social-box__name font-bold text-white">{tool.name}</h3>
              <p className="social-box__role text-gray-300">{tool.role}</p>
            </div>
          </SpotlightCard>
        ))}
      </div>
    </Frame>
  );
};

const DevSetupClose = ({ theme }) => {
  const c = DEV_SETUP.close;
  return (
    <Frame theme={theme} variant={SPG_VARIANT} footer={<Progress current={DS_TOTAL} total={DS_TOTAL} />}>
      <span className="social-badge mb-7">
        <LaptopIcon className="h-7 w-7" />
        {DEV_SETUP.cover.badge}
      </span>
      <SectionHeading prefix={c.titlePrefix} accent={c.titleAccent} className="mb-10" />
      <div className="social-spg__why w-full mb-9">
        {c.items.map((item) => {
          const Icon = DS_ICONS[item.icon];
          return (
            <SpotlightCard key={item.text} tilt={0} className="social-spg__why-row rounded-[1.6rem] text-left">
              <span className="lux-icon-orb social-spg__why-icon relative z-10">
                <span className="lux-icon-orb__ring" aria-hidden="true" />
                <Icon className="relative z-10 h-9 w-9 text-primary" />
              </span>
              <p className="relative z-10 social-spg__why-text font-bold text-white">{item.text}</p>
            </SpotlightCard>
          );
        })}
      </div>
      <p className="social-ds__punch font-bold luxury-heading mb-9">
        <span className="lux-gold-text">{c.punch}</span>
      </p>
      <span className="lux-btn lux-btn--primary social-cta social-spg__cta">
        <span className="lux-btn__glow" aria-hidden="true" />
        <MessageCircle className="relative z-10 h-9 w-9" />
        <span className="relative z-10">{c.cta}</span>
      </span>
    </Frame>
  );
};

/* ---------- «Τα λάθη όσων χτίζουν με AI» (violet palette, light only) ---------- */

const AM_TOTAL = AI_MISTAKES.slides.length + 2;
const AM_ICONS = {
  admin: ShieldAlert, key: KeyRound, database: Database, bot: Bot, git: GitBranch,
  prompt: MessageSquareWarning, mobile: Smartphone, wrench: Wrench, shield: ShieldCheck, brain: Brain,
};
const AmPill = ({ text }) => (
  <span className="social-badge mb-8">
    <TriangleAlert className="h-7 w-7" />
    {text}
  </span>
);

const AiMistakesCover = ({ theme }) => {
  const c = AI_MISTAKES.cover;
  const all = AI_MISTAKES.slides.flatMap((slide) => slide.items);
  return (
    <Frame theme={theme} variant={SPG_VARIANT} footer={<Progress current={1} total={AM_TOTAL} />}>
      <AmPill text={c.pill} />
      <h1 className="social-cover__title font-bold text-white luxury-heading text-center mb-8">
        {c.titleTop}
        <br />
        <span className="lux-gold-text">{c.titleAccent}</span> {c.titleBottom}
      </h1>
      <p className="social-cover__intro text-gray-300 text-center mb-12">{c.intro}</p>
      <div className="social-spg__chips w-full mb-12">
        {all.map((item, index) => {
          const Icon = AM_ICONS[item.icon];
          return (
            <span key={item.name} className="lux-pill social-spg__chip social-am__chip">
              <span className="social-spg__chip-num relative z-10">{String(index + 1).padStart(2, '0')}</span>
              <Icon className="relative z-10 h-7 w-7 text-primary" />
              <span className="relative z-10">{item.name}</span>
            </span>
          );
        })}
      </div>
      <span className="lux-btn lux-btn--primary social-cta social-cover__swipe">
        <span className="lux-btn__glow" aria-hidden="true" />
        <span className="relative z-10">{c.swipe}</span>
        <ArrowRight className="relative z-10 h-9 w-9" />
      </span>
    </Frame>
  );
};

const AiMistakesSlide = ({ theme, slide }) => {
  const data = AI_MISTAKES.slides[slide];
  const offset = AI_MISTAKES.slides.slice(0, slide).reduce((n, s) => n + s.items.length, 0);
  return (
    <Frame theme={theme} variant={SPG_VARIANT} footer={<Progress current={slide + 2} total={AM_TOTAL} />}>
      <AmPill text={data.pill} />
      <SectionHeading prefix={data.titlePrefix} accent={data.titleAccent} className="mb-10" />
      <div className="social-grid w-full">
        {data.items.map((item, index) => {
          const Icon = AM_ICONS[item.icon];
          return (
            <SpotlightCard key={item.name} tilt={0} className="social-box social-am__box rounded-[2rem] text-left">
              <span className="lux-card__index social-box__index" aria-hidden="true">{String(offset + index + 1).padStart(2, '0')}</span>
              <span className="social-box__logo social-am__icon relative z-10">
                <Icon className="social-box__mark" />
              </span>
              <div className="relative z-10">
                <h3 className="social-box__name font-bold text-white">{item.name}</h3>
                <p className="social-box__role text-gray-300">{item.problem}</p>
              </div>
              <p className="relative z-10 social-am__fix">
                <CircleCheck className="h-6 w-6 flex-shrink-0" />
                {item.fix}
              </p>
            </SpotlightCard>
          );
        })}
      </div>
    </Frame>
  );
};

const AiMistakesClose = ({ theme }) => {
  const c = AI_MISTAKES.close;
  return (
    <Frame theme={theme} variant={SPG_VARIANT} footer={<Progress current={AM_TOTAL} total={AM_TOTAL} />}>
      <AmPill text={c.pill} />
      <SectionHeading prefix={c.titlePrefix} accent={c.titleAccent} className="mb-10" />
      <div className="social-spg__why w-full mb-12">
        {c.items.map((item) => {
          const Icon = AM_ICONS[item.icon];
          return (
            <SpotlightCard key={item.text} tilt={0} className="social-spg__why-row rounded-[1.6rem] text-left">
              <span className="lux-icon-orb social-spg__why-icon relative z-10">
                <span className="lux-icon-orb__ring" aria-hidden="true" />
                <Icon className="relative z-10 h-9 w-9 text-primary" />
              </span>
              <p className="relative z-10 social-spg__why-text font-bold text-white">{item.text}</p>
            </SpotlightCard>
          );
        })}
      </div>
      <span className="lux-btn lux-btn--primary social-cta social-spg__cta">
        <span className="lux-btn__glow" aria-hidden="true" />
        <MessageCircle className="relative z-10 h-9 w-9" />
        <span className="relative z-10">{c.cta}</span>
      </span>
    </Frame>
  );
};

/* ---------- «Pulse» triad: status-dashboard frame (no counter) ---------- */

const PULSE_STATUS = {
  live: { label: 'Online', icon: CircleCheck },
  paused: { label: 'Paused', icon: CirclePause },
  down: { label: 'Error', icon: CircleX },
};

// Heartbeat line across the slide: alive, flat (paused) or broken (down).
const PulseLine = ({ status }) => {
  const alive = 'M0 60 L210 60 L240 60 L262 18 L290 104 L318 32 L340 60 L560 60 L590 60 L612 18 L640 104 L668 32 L690 60 L912 60';
  const paused = 'M0 60 L210 60 L240 60 L262 18 L290 104 L318 32 L340 60 L912 60';
  const down = 'M0 60 L210 60 L240 60 L262 18 L290 104 L318 32 L340 60 L420 60 M470 60 L520 60 M570 60 L912 60';
  const d = status === 'live' ? alive : status === 'paused' ? paused : down;
  return (
    <svg className={`social-pulse__line is-${status}`} viewBox="0 0 912 120" preserveAspectRatio="none" aria-hidden="true">
      <path d={d} fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      {status === 'live' && <circle cx="912" cy="60" r="9" />}
    </svg>
  );
};

const PulseFrame = ({ status, kicker, children, last, light }) => {
  return (
    <div className={`social-frame social-pulse is-${status} ${light ? 'is-light' : ''}`}>
      <div className="social-pulse__bg" aria-hidden="true">
        <span className="social-pulse__glow" />
        <span className="social-pulse__dots" />
      </div>
      <div className="lux-grain" aria-hidden="true" />

      <header className="social-pulse__top">
        <img src={LOGO_URL} alt="UBD" className="social-frame__logo" style={{ filter: LOGO_FILTER[light ? 'light' : 'dark'] }} />
      </header>

      <main className="social-pulse__body">
        <span className="social-pulse__kicker">{kicker}</span>
        {children}
      </main>

      <PulseLine status={status} />
      <footer className="social-pulse__bottom">
        <span>@ubd.gr</span>
        {last ? <span>ubd.gr</span> : (
          <span className="social-pulse__swipe">Σύρε <ArrowRight className="h-7 w-7" /></span>
        )}
      </footer>
    </div>
  );
};

const PULSE_ICONS = { clock: Clock, db: Database, pulse: Activity };

const KeepAliveHook = () => {
  const h = KEEP_ALIVE.hook;
  return (
    <PulseFrame status={h.status} kicker={h.kicker}>
      <span className="social-pulse__brand">
        <BrandLogo slug="supabase" color="#3ECF8E" className="social-pulse__brand-mark" />
      </span>
      <h1 className="social-pulse__mega font-bold luxury-heading">
        {h.titleTop}
        <br />
        <span className="social-pulse__accent">{h.titleAccent}</span>
      </h1>
      <p className="social-pulse__lead">{h.text}</p>
    </PulseFrame>
  );
};

const KeepAliveProblem = () => {
  const p = KEEP_ALIVE.problem;
  return (
    <PulseFrame status={p.status} kicker={p.kicker}>
      <h2 className="social-pulse__h2 font-bold luxury-heading">
        {p.titlePrefix} <span className="social-pulse__accent">{p.titleAccent}</span>
        <br />
        {p.titleSuffix}
      </h2>
      <div className="social-pulse__console w-full">
        {p.items.map((item) => (
          <div key={item} className="social-pulse__row is-error">
            <CircleX className="h-8 w-8 flex-shrink-0" />
            <span>{item}</span>
          </div>
        ))}
      </div>
      <p className="social-pulse__lead">{p.note}</p>
    </PulseFrame>
  );
};

const KeepAliveFix = () => {
  const f = KEEP_ALIVE.fix;
  return (
    <PulseFrame status={f.status} kicker={f.kicker}>
      <h2 className="social-pulse__h2 font-bold luxury-heading">
        {f.titlePrefix} <span className="social-pulse__accent">{f.titleAccent}</span> {f.titleSuffix}
      </h2>
      <div className="social-pulse__flow w-full">
        {f.steps.map((step, index) => {
          const Icon = PULSE_ICONS[step.icon];
          return (
            <React.Fragment key={step.label}>
              <div className="social-pulse__step">
                <span className="social-pulse__step-icon"><Icon className="h-10 w-10" /></span>
                <span className="social-pulse__step-label font-bold">{step.label}</span>
                <span className="social-pulse__step-text">{step.text}</span>
              </div>
              {index < f.steps.length - 1 && <ArrowRight className="social-pulse__arrow" />}
            </React.Fragment>
          );
        })}
      </div>
      <pre className="social-pulse__code w-full">
        <span className="social-pulse__code-bar"><i /><i /><i /><b>keep-alive.sql</b></span>
        {f.code.map((line, index) => (
          <code key={index}>
            {line.c && <span className="c">{line.c}</span>}
            {line.k && <span className="k">{line.k}</span>}
            {line.t && <span>{line.t}</span>}
          </code>
        ))}
      </pre>
    </PulseFrame>
  );
};

const KeepAliveClose = () => {
  const c = KEEP_ALIVE.close;
  return (
    <PulseFrame status={c.status} kicker={c.kicker} last>
      <span className="social-pulse__uptime">
        <HeartPulse className="h-12 w-12" />
        24/7
      </span>
      <h2 className="social-pulse__h2 font-bold luxury-heading">
        {c.titlePrefix}
        <br />
        <span className="social-pulse__accent">{c.titleAccent}</span>
      </h2>
      <p className="social-pulse__lead">{c.text}</p>
      <span className="social-pulse__cta">
        <MessageCircle className="h-9 w-9" />
        {c.cta}
      </span>
    </PulseFrame>
  );
};

/* ---------- «Leveraging AI» (pulse frame, light) ---------- */

const LA_ICONS = { brain: Brain, bot: Bot, rocket: Rocket };

const LeverageHook = () => {
  const h = LEVERAGING_AI.hook;
  return (
    <PulseFrame status="live" kicker={h.kicker} light>
      <h1 className="social-pulse__mega social-la__mega font-bold luxury-heading">
        {h.titleTop}
        <br />
        <span className="social-pulse__accent">{h.titleAccent}</span>
      </h1>
      <p className="social-pulse__lead">{h.text}</p>
    </PulseFrame>
  );
};

const LeverageMeaning = () => {
  const m = LEVERAGING_AI.meaning;
  return (
    <PulseFrame status="live" kicker={m.kicker} light>
      <h2 className="social-pulse__h2 font-bold luxury-heading">
        {m.titlePrefix} <span className="social-pulse__accent">{m.titleAccent}</span>
      </h2>
      <div className="social-la__lever" aria-hidden="true">
        <span className="social-la__beam" />
        <span className="social-la__fulcrum" />
        <span className="social-la__weight">AI</span>
      </div>
      <p className="social-pulse__lead mb-10">{m.text}</p>
      <div className="social-la__formula">
        {m.formula.map((part, index) => {
          const Icon = LA_ICONS[part.icon];
          return (
            <React.Fragment key={part.label}>
              <span className={`social-la__chip ${index === m.formula.length - 1 ? 'is-result' : ''}`}>
                <Icon className="h-8 w-8" />
                {part.label}
              </span>
              {index < m.formula.length - 1 && <span className="social-la__op">{index === 0 ? '+' : '='}</span>}
            </React.Fragment>
          );
        })}
      </div>
    </PulseFrame>
  );
};

const LeverageCompare = () => {
  const c = LEVERAGING_AI.compare;
  const Col = ({ data, good }) => (
    <div className={`social-la__col ${good ? 'is-good' : ''}`}>
      <span className="social-la__col-label font-bold">{data.label}</span>
      <ul>
        {data.items.map((item) => (
          <li key={item}>
            {good ? <CircleCheck className="h-8 w-8 flex-shrink-0" /> : <CircleX className="h-8 w-8 flex-shrink-0" />}
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
  return (
    <PulseFrame status="live" kicker={c.kicker} light>
      <h2 className="social-pulse__h2 font-bold luxury-heading">
        {c.titlePrefix} <span className="social-pulse__accent">{c.titleAccent}</span>
      </h2>
      <div className="social-la__cols w-full">
        <Col data={c.use} />
        <Col data={c.leverage} good />
      </div>
    </PulseFrame>
  );
};

const LeverageClose = () => {
  const c = LEVERAGING_AI.close;
  return (
    <PulseFrame status="live" kicker={c.kicker} light last>
      <h2 className="social-pulse__h2 font-bold luxury-heading">
        {c.titlePrefix}
        <br />
        <span className="social-pulse__accent">{c.titleAccent}</span>
      </h2>
      <p className="social-pulse__lead">{c.text}</p>
      <span className="social-pulse__cta">
        <MessageCircle className="h-9 w-9" />
        {c.cta}
      </span>
    </PulseFrame>
  );
};

/* ---------- «Real cron» automation (pulse frame, dark) ---------- */

const RC_ICONS = { refresh: RefreshCw, mail: Mail, db: Database, pulse: Activity };

const CronHook = () => {
  const h = REAL_CRON.hook;
  return (
    <PulseFrame status="live" kicker={h.kicker}>
      <span className="social-rc__clock"><Clock className="h-24 w-24" /></span>
      <h1 className="social-pulse__h2 social-rc__title font-bold luxury-heading">
        {h.titleTop}
        <br />
        <span className="social-pulse__accent">{h.titleAccent}</span>
      </h1>
      <p className="social-pulse__lead">{h.text}</p>
    </PulseFrame>
  );
};

const CronWhat = () => {
  const w = REAL_CRON.what;
  return (
    <PulseFrame status="live" kicker={w.kicker}>
      <h2 className="social-pulse__h2 font-bold luxury-heading">
        {w.titlePrefix} <span className="social-pulse__accent">{w.titleAccent}</span>
        <br />
        {w.titleSuffix}
      </h2>
      <div className="social-rc__cron">
        {w.schedule.map((part, index) => (
          <div key={index} className="social-rc__field">
            <span className="social-rc__value">{part.v}</span>
            <span className="social-rc__label">{part.l}</span>
          </div>
        ))}
      </div>
      <p className="social-rc__meaning font-bold">{w.meaning}</p>
    </PulseFrame>
  );
};

const CronUses = () => {
  const u = REAL_CRON.uses;
  return (
    <PulseFrame status="live" kicker={u.kicker}>
      <h2 className="social-pulse__h2 font-bold luxury-heading">
        {u.titlePrefix} <span className="social-pulse__accent">{u.titleAccent}</span>
      </h2>
      <div className="social-rc__grid w-full">
        {u.items.map((item) => {
          const Icon = RC_ICONS[item.icon];
          return (
            <div key={item.name} className="social-pulse__step social-rc__use">
              <span className="social-pulse__step-icon"><Icon className="h-10 w-10" /></span>
              <span className="social-pulse__step-label font-bold">{item.name}</span>
              <span className="social-pulse__step-text">{item.text}</span>
            </div>
          );
        })}
      </div>
    </PulseFrame>
  );
};

const CronClose = () => {
  const c = REAL_CRON.close;
  const project = PROJECTS.find((item) => item.title === c.project);
  const domain = (project?.imageLink || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
  return (
    <PulseFrame status="live" kicker={c.kicker} last>
      {project && (
        <span className="social-rc__proof">
          <img src={project.image} alt={project.alt} />
          <span><b>{project.title}</b>{domain}</span>
        </span>
      )}
      <h2 className="social-pulse__h2 font-bold luxury-heading">
        {c.titlePrefix}
        <br />
        <span className="social-pulse__accent">{c.titleAccent}</span>
      </h2>
      <p className="social-pulse__lead">{c.text}</p>
      <span className="social-pulse__cta">
        <MessageCircle className="h-9 w-9" />
        {c.cta}
      </span>
    </PulseFrame>
  );
};

/* ---------- Pinned reel covers (1080×1920, key content in the 3:4 grid crop) ---------- */

const REEL_COVERS = [
  { id: 'services-1', prefix: 'Οι', accent: 'υπηρεσίες', suffix: 'μας', numeral: 'I', kicker: 'Vol. I' },
  { id: 'purpose', prefix: 'Ο', accent: 'σκοπός', suffix: 'μας', numeral: null, kicker: 'Why UBD' },
  { id: 'services-2', prefix: 'Οι', accent: 'υπηρεσίες', suffix: 'μας', numeral: 'II', kicker: 'Vol. II' },
];

const ReelCover = ({ cover, index }) => (
  <div className="social-reel">
    <div className="social-reel__bg" aria-hidden="true">
      <div className="lux-hero__grid" />
      <span className="social-reel__beam" />
      <span className="social-reel__halo" />
      <span className="social-reel__ring social-reel__ring--a" />
      <span className="social-reel__ring social-reel__ring--b" />
      <span className="social-reel__ring social-reel__ring--c" />
    </div>
    <div className="lux-grain" aria-hidden="true" />

    <div className="social-reel__safe">
      <span className="social-reel__kicker">
        <span className="social-reel__kicker-line" />
        {cover.kicker}
        <span className="social-reel__kicker-line" />
      </span>

      <span className="social-reel__logo-wrap">
        <img src={LOGO_URL} alt="UBD" className="social-reel__logo" />
      </span>

      <span className="social-reel__ornament" aria-hidden="true">
        <span className="lux-ornament__line" />
        <span className="lux-ornament__diamond" />
        <span className="lux-ornament__line" />
      </span>

      <h1 className="social-reel__title font-bold luxury-heading">
        <span className="social-reel__title-top">{cover.prefix}</span>
        <span className="lux-gold-text lux-gold-text--hero social-reel__title-accent">{cover.accent}</span>
        <span className="social-reel__title-top">{cover.suffix}</span>
      </h1>

      <span className={`social-reel__medal ${cover.numeral ? '' : 'is-empty'}`}>{cover.numeral || '·'}</span>

      <span className="social-reel__cta">
        <Play className="h-8 w-8" /> Δες το reel
      </span>
    </div>

    <div className="social-reel__foot">
      <span>www.ubd.gr</span>
    </div>
  </div>
);

/* ---------- Instagram highlight covers (1080×1920) ---------- */

const HighlightCover = ({ icon: Icon, id }) => (
  <div className="social-highlight">
    <div className="social-frame__bg" aria-hidden="true">
      <div className="lux-hero__grid" />
      <div className="lux-aurora">
        <span className="lux-aurora__band lux-aurora__band--one" />
        <span className="lux-aurora__band lux-aurora__band--two" />
        <span className="lux-aurora__band lux-aurora__band--three" />
      </div>
    </div>
    <div className="lux-grain" aria-hidden="true" />
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        {/* userSpaceOnUse: bounding-box gradients vanish on straight (zero-width) strokes. */}
        <linearGradient id={`hl-${id}`} gradientUnits="userSpaceOnUse" x1="2" y1="2" x2="22" y2="22">
          <stop offset="0%" stopColor="#53f2ff" />
          <stop offset="55%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#f2cf7c" />
        </linearGradient>
      </defs>
    </svg>
    <span className="social-highlight__ring">
      <span className="social-highlight__disc">
        <Icon className="social-highlight__icon" stroke={`url(#hl-${id})`} strokeWidth={1.6} />
      </span>
    </span>
  </div>
);

// Suggested highlight names in comments; the covers carry no text.
const HIGHLIGHTS = [
  { id: 'clients', icon: Handshake }, // Πελάτες — «Αυτοί είναι ήδη online…»
  { id: 'tools', icon: Wrench }, // Free Tools — «0€ για να ξεκινήσεις»
  { id: 'reviews', icon: Star }, // Κριτικές — Google reviews
  { id: 'apps', icon: Smartphone }, // Apps — barber booking carousel
  { id: 'services', icon: Layers }, // Υπηρεσίες — pinned services / purpose
  { id: 'contact', icon: Send }, // Επικοινωνία
];

/* ---------- Registry ---------- */

// PROJECTS is ordered oldest → newest (the site shows it reversed).
const latestProject = PROJECTS[PROJECTS.length - 1];
const leaderProject = PROJECTS.find((project) => project.title === 'Leader Removals');
const projectFromQuery = () => {
  const raw = new URLSearchParams(window.location.search).get('project');
  const index = raw === null ? NaN : Number(raw);
  return Number.isInteger(index) && PROJECTS[index] ? PROJECTS[index] : latestProject;
};

export const POSTS = [
  ...SERVICES_TRANSLATIONS[LANG].items.map((_, index) => ({
    id: `services-${String(index + 1).padStart(2, '0')}`,
    theme: 'dark',
    render: (theme) => <ServiceSlide theme={theme} index={index} />,
  })),
  { id: 'hero', theme: 'dark', render: (theme) => <HeroPost theme={theme} /> },
  ...TESTIMONIALS_TRANSLATIONS[LANG].items.map((_, index) => ({
    id: `testimonial-${index + 1}`,
    theme: 'light',
    render: (theme) => <TestimonialPost theme={theme} index={index} />,
  })),
  { id: 'new-project', theme: 'dark', render: (theme) => <NewProjectPost theme={theme} project={projectFromQuery()} /> },
  { id: 'leader-post', theme: 'dark', render: (theme) => <NewProjectPost theme={theme} project={leaderProject} mockup={leaderDesktop} /> },
  {
    id: 'leader-story',
    theme: 'dark',
    render: (theme) => (
      <NewProjectStory theme={theme} project={leaderProject} screen={leaderMobile} tagline="Νέο site με 3D φορτηγό και γερανό" />
    ),
  },
  {
    id: 'leader-cover',
    theme: 'light',
    render: (theme) => <ProjectCover theme={theme} project={leaderProject} kind="Removals Company" desktop={leaderDesktopDark} mobile={leaderMobile} />,
  },
  {
    id: 'leader-reel-cover',
    theme: 'light',
    render: (theme) => <ProjectCover theme={theme} project={leaderProject} kind="Removals Company" desktop={leaderDesktopDark} mobile={leaderMobile} story />,
  },
  { id: 'leader-reel-stage', theme: 'light', render: (theme) => <PhoneStage theme={theme} project={leaderProject} /> },
  { id: 'leader-reel-outro', theme: 'light', render: (theme) => <ReelCard theme={theme} project={leaderProject} ending /> },
  { id: 'pinned-1-services-vol-1', theme: 'light', render: (theme) => <ServicesListPost theme={theme} items={SERVICES_VOL_1} volume={1} /> },
  { id: 'pinned-2-services-vol-2', theme: 'light', render: (theme) => <ServicesListPost theme={theme} items={SERVICES_VOL_2} volume={2} /> },
  { id: 'pinned-3-purpose', theme: 'light', render: (theme) => <PurposePost theme={theme} /> },
  { id: 'excuses-01-cover', theme: 'light', render: (theme) => <ExcusesCover theme={theme} /> },
  ...EXCUSES.slides.map((_, slide) => ({
    id: `excuses-${String(slide + 2).padStart(2, '0')}`,
    theme: 'light',
    render: (theme) => <ExcuseSlide theme={theme} slide={slide} />,
  })),
  { id: `excuses-${String(EXCUSES.slides.length + 2).padStart(2, '0')}-cta`, theme: 'light', render: (theme) => <ExcusesCta theme={theme} /> },
  { id: 'shutters-01-hook', theme: 'dark', render: (theme) => <ShuttersHook theme={theme} /> },
  { id: 'shutters-02-era', theme: 'dark', render: (theme) => <ShuttersEra theme={theme} /> },
  { id: 'shutters-03-wom', theme: 'dark', render: (theme) => <ShuttersWom theme={theme} /> },
  { id: 'shutters-04-lift', theme: 'dark', render: (theme) => <ShuttersLift theme={theme} /> },
  { id: 'shutters-05-cta', theme: 'dark', render: (theme) => <ShuttersCta theme={theme} /> },
  { id: 'new-business-01-cover', theme: 'light', render: (theme) => <NewBusinessCover theme={theme} /> },
  ...NEW_BUSINESS.stepSlides.map((_, slide) => ({
    id: `new-business-${String(slide + 2).padStart(2, '0')}-steps`,
    theme: 'light',
    render: (theme) => <NewBusinessSteps theme={theme} slide={slide} />,
  })),
  { id: `new-business-${String(NEW_BUSINESS.stepSlides.length + 2).padStart(2, '0')}-cta`, theme: 'light', render: (theme) => <NewBusinessCta theme={theme} /> },
  { id: 'site-posts-guide-01-cover', theme: 'dark', render: (theme) => <GuideCover theme={theme} /> },
  ...SITE_POSTS_GUIDE.slides.map((data, slide) => ({
    id: `site-posts-guide-${String(slide + 2).padStart(2, '0')}-${data.id}`,
    theme: 'dark',
    render: (theme) => <GuideSteps theme={theme} slide={slide} />,
  })),
  { id: `site-posts-guide-${String(SITE_POSTS_GUIDE.slides.length + 2).padStart(2, '0')}-why`, theme: 'dark', render: (theme) => <GuideWhy theme={theme} /> },
  { id: 'dev-setup-01-cover', theme: 'dark', render: (theme) => <DevSetupCover theme={theme} /> },
  ...DEV_SETUP.slides.map((data, slide) => ({
    id: `dev-setup-${String(slide + 2).padStart(2, '0')}-${data.id}`,
    theme: 'dark',
    render: (theme) => <DevSetupSlide theme={theme} slide={slide} />,
  })),
  { id: `dev-setup-${String(DEV_SETUP.slides.length + 2).padStart(2, '0')}-close`, theme: 'dark', render: (theme) => <DevSetupClose theme={theme} /> },
  { id: 'ai-mistakes-01-cover', theme: 'light', render: (theme) => <AiMistakesCover theme={theme} /> },
  ...AI_MISTAKES.slides.map((data, slide) => ({
    id: `ai-mistakes-${String(slide + 2).padStart(2, '0')}-${data.id}`,
    theme: 'light',
    render: (theme) => <AiMistakesSlide theme={theme} slide={slide} />,
  })),
  { id: `ai-mistakes-${String(AI_MISTAKES.slides.length + 2).padStart(2, '0')}-close`, theme: 'light', render: (theme) => <AiMistakesClose theme={theme} /> },
  { id: 'keep-alive-1-hook', theme: 'dark', render: () => <KeepAliveHook /> },
  { id: 'keep-alive-2-problem', theme: 'dark', render: () => <KeepAliveProblem /> },
  { id: 'keep-alive-3-fix', theme: 'dark', render: () => <KeepAliveFix /> },
  { id: 'keep-alive-4-close', theme: 'dark', render: () => <KeepAliveClose /> },
  { id: 'leveraging-ai-1-hook', theme: 'light', render: () => <LeverageHook /> },
  { id: 'leveraging-ai-2-meaning', theme: 'light', render: () => <LeverageMeaning /> },
  { id: 'leveraging-ai-3-compare', theme: 'light', render: () => <LeverageCompare /> },
  { id: 'leveraging-ai-4-close', theme: 'light', render: () => <LeverageClose /> },
  { id: 'real-cron-1-hook', theme: 'dark', render: () => <CronHook /> },
  { id: 'real-cron-2-what', theme: 'dark', render: () => <CronWhat /> },
  { id: 'real-cron-3-uses', theme: 'dark', render: () => <CronUses /> },
  { id: 'real-cron-4-close', theme: 'dark', render: () => <CronClose /> },
  ...REEL_COVERS.map((cover, index) => ({
    id: `reel-cover-${index + 1}-${cover.id}`,
    theme: 'dark',
    size: [1080, 1920],
    render: () => <ReelCover cover={cover} index={index} />,
  })),
  ...HIGHLIGHTS.map(({ id, icon }) => ({
    id: `highlight-${id}`,
    theme: 'dark',
    size: [1080, 1920],
    render: () => <HighlightCover id={id} icon={icon} />,
  })),
  { id: 'clients-wall', theme: 'dark', render: (theme) => <ClientsWallPost theme={theme} /> },
  { id: 'barber-booking-01-cover', theme: 'light', render: (theme) => <BookingCover theme={theme} /> },
  { id: 'barber-booking-02-steps', theme: 'light', render: (theme) => <BookingSteps theme={theme} /> },
  { id: 'barber-booking-03-benefits', theme: 'light', render: (theme) => <BookingBenefits theme={theme} /> },
  { id: 'barber-booking-04-cta', theme: 'light', render: (theme) => <BookingCta theme={theme} /> },
  ...REVIEW_SLIDES.map((_, slide) => ({
    id: `google-reviews-${String(slide + 1).padStart(2, '0')}`,
    theme: 'dark',
    render: (theme) => <ReviewsSlide theme={theme} slide={slide} />,
  })),
  { id: 'free-tools-01-cover', theme: 'light', render: (theme) => <ToolsCover theme={theme} /> },
  ...TOOL_CATEGORIES.map((data, index) => ({
    id: `free-tools-${String(index + 2).padStart(2, '0')}-${data.id}`,
    theme: 'light',
    render: (theme) => <FreeToolsPost theme={theme} data={data} index={index} />,
  })),
  { id: 'dark-vs-light-1-dark', theme: 'dark', render: (theme) => <HeroPost theme={theme} showThemePill /> },
  { id: 'dark-vs-light-2-light', theme: 'light', render: (theme) => <HeroPost theme={theme} showThemePill /> },
];
