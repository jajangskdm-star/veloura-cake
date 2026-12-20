"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CakeSlice,
  Check,
  Clock,
  Crop,
  Download,
  Gift,
  Heart,
  Image as ImageIcon,
  MessageCircle,
  Minus,
  Moon,
  Pause,
  Play,
  Plus,
  ShoppingBag,
  Sparkles,
  Sun,
  UtensilsCrossed,
  X,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { useGSAP } from "@gsap/react";
import "@fontsource-variable/manrope";
import {
  PRODUCTS,
  PROMO_PACKAGE,
  WA_CONFIG,
  formatRupiah,
} from "../../../scripts/data.js";
import {
  STORAGE_KEYS,
  addToCart,
  calculateCartTotals,
  loadState,
  removeItem,
  sanitizeCartItems,
  saveState,
  toggleFavorite,
  updateItemNote,
  updateItemQty,
} from "../../../scripts/cart.js";
import type { CartItem, StoreProduct } from "@/types/store";
import {
  buildDirectProductMessage,
  buildPromoMessage,
  buildWhatsAppUrl,
} from "../../../scripts/whatsapp.js";
import {
  VelouraCartDrawer,
  VelouraCatalogSection,
  VelouraCustomOrderSection,
  shopStyles,
} from "./veloura-shop";

gsap.registerPlugin(useGSAP, ScrollTrigger, DrawSVGPlugin, MotionPathPlugin);

type Theme = "light" | "dark";

function usePreviewTheme(defaultTheme: Theme) {
  const [theme, setTheme] = useState<Theme>(() => {
    const requested = new URLSearchParams(typeof location === "undefined" ? "" : location.search).get("theme");
    return requested === "light" || requested === "dark" ? requested : defaultTheme;
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return { theme, toggleTheme: () => setTheme((current) => (current === "dark" ? "light" : "dark")) };
}

function ThemeToggle({ theme, toggleTheme }: ReturnType<typeof usePreviewTheme>) {
  return (
    <button
      type="button"
      className="preview-icon-button"
      aria-label={theme === "dark" ? "Ganti ke tema terang" : "Ganti ke tema gelap"}
      onClick={toggleTheme}
    >
      {theme === "dark" ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </button>
  );
}

function PreviewDialog({
  label,
  onClose,
  children,
}: {
  label: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  function close() {
    dialog.current?.close();
    onClose();
  }

  return (
    <dialog
      ref={dialog}
      className="preview-dialog"
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="preview-dialog-inner">
        <button
          type="button"
          className="preview-icon-button preview-close"
          aria-label="Tutup dialog"
          onClick={close}
        >
          <X aria-hidden="true" />
        </button>
        {children}
      </div>
    </dialog>
  );
}

const pageStyles = `
:root {
  font-family: "Manrope Variable", system-ui, sans-serif;
  font-synthesis: none;
  color-scheme: light;
  background: var(--page);
  color: var(--ink);
  -webkit-font-smoothing: antialiased;
}

:root[data-theme="dark"] {
  color-scheme: dark;
}

*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; }
img { display: block; max-inline-size: 100%; }
button, input { font: inherit; }
button { color: inherit; cursor: pointer; }
button:disabled { cursor: default; }
a { color: inherit; text-decoration: none; }
:where(a, button, input):focus-visible {
  outline: 2px solid var(--focus);
  outline-offset: 4px;
}

.preview-icon-button {
  display: inline-grid;
  place-items: center;
  flex: none;
  inline-size: 44px;
  block-size: 44px;
  padding: 0;
  border: 1px solid var(--line);
  border-radius: 50%;
  background: var(--page);
}

.preview-icon-button:hover:enabled { background: var(--surface); }
.preview-icon-button:disabled { opacity: .4; }
.preview-icon-button svg { inline-size: 18px; block-size: 18px; }

.preview-dialog {
  color: var(--ink);
  background: var(--page);
  border: 1px solid var(--line);
  padding: 0;
  width: min(760px, calc(100% - 28px));
  max-height: calc(100% - 28px);
  overscroll-behavior: contain;
}

.preview-dialog::backdrop { background: rgb(12 12 12 / .72); }
.preview-dialog-inner { position: relative; }
.preview-close { position: absolute; z-index: 1; top: 12px; right: 12px; }

.preview-skip {
  position: fixed;
  top: 8px;
  left: 8px;
  z-index: 30;
  transform: translateY(-150%);
  color: var(--ink);
  background: var(--page);
  padding: 12px 16px;
}

.preview-skip:focus { transform: none; }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    scroll-behavior: auto !important;
  }
}

:root {
  scrollbar-gutter: stable;
  --page: #fffefd;
  --outer: #efedfa;
  --ink: #1b2139;
  --muted: #5a596c;
  --line: #e5e2ef;
  --surface: #f4f2fa;
  --accent: #c43b2c;
  --accent-ink: #fff;
  --focus: #344dcc;
  --blue: #3658cc;
  --about: #f4f0fc;
  --feature-blue: #4f7aee;
  --feature-violet: #8c63da;
  --feature-cyan: #249aa9;
}

:root[data-theme="dark"] {
  --page: #151521;
  --outer: #0e0d16;
  --ink: #f6f3ff;
  --muted: #b5b0c6;
  --line: #343044;
  --surface: #242233;
  --accent: #ff927e;
  --accent-ink: #2d1510;
  --focus: #a8b5ff;
  --blue: #a8b5ff;
  --about: #242032;
}

html { background: var(--outer); scroll-padding-top: 24px; }
body { background: var(--outer); overflow-x: clip; }
::selection { background: #dcd4ff; color: #251e4a; }

.daytake {
  width: min(1360px, calc(100% - 56px));
  margin: 28px auto;
  background: var(--page);
  border-radius: 18px;
  overflow-x: clip;
  box-shadow: 0 28px 90px rgb(49 37 98 / .08);
  color: var(--ink);
}

.daytake-wrap { width: calc(100% - clamp(36px, 8vw, 128px)); max-width: 1180px; margin-inline: auto; }

.daytake-window-bar {
  height: 34px; border-bottom: 1px solid var(--line);
  display: flex; align-items: center; justify-content: space-between;
  padding-inline: 18px; font-size: 11px; color: var(--muted);
}
.daytake-window-bar > span:first-child { display: flex; gap: 6px; }
.daytake-window-bar i { width: 7px; height: 7px; background: #ddd9e9; border-radius: 50%; }
.daytake-window-bar i:first-child { background: #edafa5; }

.daytake-header {
  position: relative; z-index: 5; min-height: 82px;
  display: flex; justify-content: space-between; align-items: center; gap: 18px;
}

.daytake-logo {
  display: inline-flex; gap: 10px; align-items: center;
  font-size: 1.25rem; font-weight: 850; letter-spacing: -.035em;
  white-space: nowrap; flex-shrink: 0;
}

.veloura-logo-badge {
  display: inline-flex; align-items: center; justify-content: center;
  border-radius: 999px; background: transparent;
  color: #3b1d12;
  transition: background-color .2s, padding .2s;
}

:root[data-theme="dark"] .veloura-logo-badge {
  background: #fcf8ed;
  padding: 3px 6px;
}

.veloura-logo-img {
  width: auto; height: 42px; object-fit: contain; flex-shrink: 0;
}

.daytake-header nav {
  display: flex; align-items: center; gap: 26px; font-size: .82rem; font-weight: 700;
}
.daytake-header nav a { min-height: 44px; display: grid; align-items: center; white-space: nowrap; }
.daytake-header nav a:hover, .daytake-footer nav a:hover { color: var(--blue); }

.daytake-header-actions {
  display: inline-flex; align-items: center; gap: 6px; flex-shrink: 0;
}

.veloura-cart-link {
  position: relative;
  display: inline-grid; place-items: center;
  inline-size: 44px; block-size: 44px;
  border-radius: 50%;
  color: var(--ink);
  transition: background-color .15s;
}
.veloura-cart-link:hover { background: var(--surface); }
.veloura-cart-link svg { inline-size: 18px; block-size: 18px; }

.veloura-cart-badge {
  position: absolute; top: 4px; right: 3px;
  min-width: 18px; height: 18px; padding-inline: 5px;
  display: inline-flex; align-items: center; justify-content: center;
  border-radius: 999px; background: var(--accent); color: var(--accent-ink);
  font-size: 11px; font-weight: 800; line-height: 1;
}

.daytake-header .preview-icon-button {
  width: 44px; height: 44px; min-height: 44px; min-width: 44px; border: 0; background: transparent;
}
.daytake-header .preview-icon-button:hover:enabled { background: var(--surface); }

.daytake-hero {
  position: relative; isolation: isolate; display: flex; align-items: center;
  min-height: clamp(500px, 43vw, 630px); overflow: clip; background: var(--page);
}
.daytake-hero-content { position: relative; z-index: 2; padding: 30px 0 100px; pointer-events: none; }
.daytake-hero-content a { pointer-events: auto; }
.daytake h1, .daytake h2 { margin: 0; font-weight: 800; letter-spacing: -.04em; text-wrap: balance; }
.daytake h1 { font-size: clamp(3rem, 5.6vw, 5.15rem); line-height: 1.05; }
.daytake h1 span, .daytake h2 span { color: var(--blue); }
.daytake h2 { font-size: clamp(2rem, 3.1vw, 3.1rem); line-height: 1.14; }
.daytake-hero p { max-width: 34ch; margin: 23px 0 29px; font-size: clamp(.96rem, 1.3vw, 1.12rem); line-height: 1.65; color: var(--muted); }

.daytake-primary {
  display: inline-flex; align-items: center; justify-content: center; gap: 12px;
  min-height: 48px; padding: 12px 24px; border: 0; border-radius: 99px;
  background: var(--accent); color: var(--accent-ink); font-size: .86rem; font-weight: 750;
  transition: box-shadow .2s, translate .2s;
}
.daytake-primary:hover { box-shadow: 0 6px 18px rgb(196 59 44 / .24); translate: 0 -1px; }
.daytake-primary svg { width: 15px; height: 15px; }

.daytake-secondary {
  display: inline-flex; align-items: center; justify-content: center; gap: 10px;
  min-height: 44px; padding: 10px 18px; border: 1px solid var(--line); border-radius: 99px;
  background: var(--page); color: var(--ink); font-size: .82rem; font-weight: 700;
  transition: background-color .15s;
}
.daytake-secondary:hover { background: var(--surface); }
.daytake-secondary svg { width: 15px; height: 15px; }

.daytake-counter { display: flex; align-items: center; gap: 12px; margin-top: 34px; }
.daytake-counter-icon { width: 39px; height: 39px; display: grid; place-items: center; border: 1px solid var(--line); border-radius: 50%; }
.daytake-counter-icon svg { width: 17px; height: 17px; color: var(--muted); }
.daytake-counter small { display: block; font-size: .72rem; color: var(--muted); margin-bottom: 3px; }
.daytake-counter strong { font-size: 1.12rem; font-weight: 800; font-variant-numeric: tabular-nums; letter-spacing: -.02em; }

.daytake-hero-foot {
  position: absolute; z-index: 3; left: 0; right: 0; bottom: 20px;
  display: flex; align-items: center; justify-content: space-between;
  font-size: .74rem; color: var(--muted);
}
.daytake-hero-foot a { min-height: 44px; display: flex; align-items: center; gap: 10px; }
.daytake-hero-foot svg { width: 13px; height: 13px; }

.daytake-mosaic {
  --mosaic-gap: clamp(10px, 1.35vw, 20px);
  position: absolute; inset: 0 -9% 0 43%;
  display: flex; align-items: center; perspective: 1000px; pointer-events: none;
  mask-image: linear-gradient(90deg, transparent, #000 17%, #000 90%, transparent), linear-gradient(180deg, transparent, #000 19%, #000 80%, transparent);
  mask-composite: intersect;
}
.daytake-mosaic-grid {
  flex: none; width: 110%; height: 860px; display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--mosaic-gap);
  transform-style: preserve-3d; transform: rotateX(18deg) rotateY(-24deg) rotateZ(-12deg) translateZ(-150px);
  transform-origin: 50% 50%;
}
.daytake-mosaic-column { min-width: 0; overflow: visible; }
.daytake-mosaic-track { will-change: transform; }
.daytake-mosaic-set { display: grid; gap: var(--mosaic-gap); padding-bottom: var(--mosaic-gap); }
.daytake-mosaic-tile { width: 100%; aspect-ratio: .87; height: auto; object-fit: cover; border-radius: 13px; background: var(--surface); }
.daytake-mosaic::after { content: ""; position: absolute; inset: 0 auto 0 0; width: 16%; backdrop-filter: blur(8px); mask-image: linear-gradient(90deg, #000, transparent); }

.daytake-features { padding-block: clamp(54px, 6.5vw, 94px); }
.daytake-feature-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(24px, 5.8vw, 90px); }
.daytake-feature { --feature: var(--feature-blue); }
.daytake-feature:nth-child(2) { --feature: var(--feature-violet); }
.daytake-feature:nth-child(3) { --feature: var(--feature-cyan); }
.daytake-feature-icon {
  width: 58px; height: 58px; display: grid; place-items: center; border-radius: 50%; margin-bottom: 23px;
  background: var(--feature); color: #fff; box-shadow: 0 7px 18px color-mix(in srgb, var(--feature) 18%, transparent);
}
.daytake-feature-icon svg { width: 25px; height: 25px; stroke-width: 1.7; }
.daytake .daytake-feature h2 { max-width: 20ch; font-size: 1.18rem; line-height: 1.3; letter-spacing: -.025em; }
.daytake-feature p { max-width: 34ch; font-size: .88rem; line-height: 1.65; color: var(--muted); margin: 12px 0 0; }

.daytake-library { position: relative; padding: 55px 0 28px; overflow: clip; background: var(--page); }
.daytake-library-heading { text-align: center; margin-bottom: 28px; }
.daytake-library-heading p { margin: 14px 0 0; font-size: .94rem; color: var(--muted); }
.daytake-gallery { --gallery-gap: 18px; --gallery-card: clamp(190px, 20vw, 270px); padding: 20px 0; overflow: clip; }
.daytake-gallery-tilt { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; rotate: 2deg; margin-inline: -30px; }
.daytake-gallery-lane { display: flex; overflow-x: auto; overflow-y: hidden; overflow-anchor: none; scrollbar-width: none; padding: 8px 0; overscroll-behavior-x: contain; touch-action: pan-x pan-y; }
.daytake-gallery-lane::-webkit-scrollbar { display: none; }
.daytake-gallery-group { display: flex; flex: none; gap: var(--gallery-gap); padding-right: var(--gallery-gap); }
.daytake-photo-arrival { flex: 0 0 var(--gallery-card); width: var(--gallery-card); }
.daytake-photo {
  width: 100%; aspect-ratio: 1.55; position: relative; padding: 0;
  display: block; border: 0; border-radius: 13px; background: var(--surface); overflow: hidden;
}
.daytake-photo > img { width: 100%; height: 100%; object-fit: cover; object-position: center 50%; transition: scale .45s; }
.daytake-photo:hover > img { scale: 1.035; }
.daytake-photo-badge { position: absolute; display: grid; place-items: center; border-radius: 50%; }
.daytake-category-badge { top: 12px; left: 12px; width: 27px; height: 27px; color: #574674; background: #fffdf9; }
.daytake-category-badge svg { width: 13px; height: 13px; }
.daytake-play-badge { bottom: 12px; right: 12px; width: 35px; height: 35px; background: var(--accent); color: #fff; }
.daytake-play-badge svg { width: 13px; height: 13px; margin-left: 2px; }
.daytake-photo-caption {
  position: absolute; left: 14px; bottom: 13px; max-width: 72%;
  color: #fff; font-size: .76rem; font-weight: 700; opacity: 0;
  text-shadow: 0 2px 6px rgb(0 0 0 / .85);
}
.daytake-photo:hover .daytake-photo-caption, .daytake-photo:focus-visible .daytake-photo-caption { opacity: 1; }
.daytake-gallery-footer { display: flex; align-items: center; justify-content: space-between; color: var(--muted); font-size: .75rem; margin-top: 12px; }
.daytake-motion-toggle { display: inline-flex; align-items: center; gap: 7px; min-width: 64px; min-height: 44px; border: 0; background: transparent; color: var(--muted); font-size: .75rem; }
.daytake-motion-toggle:hover { color: var(--blue); }
.daytake-motion-toggle svg { width: 13px; height: 13px; }

.daytake-editorial {
  display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
  align-items: center; column-gap: clamp(32px, 5.5vw, 85px);
  padding-block: 85px; margin-block: 35px; position: relative;
}
.daytake-editorial::before {
  content: ""; position: absolute; z-index: 0; top: 80px; bottom: 90px; left: 20%; right: -5%;
  background: linear-gradient(90deg, transparent, var(--about) 45%, var(--about));
  border-radius: 16px; pointer-events: none;
}
.daytake-editorial-figure { margin: 0; min-width: 0; z-index: 1; }
.daytake-editorial-stage { position: relative; isolation: isolate; aspect-ratio: 1 / 1.1; }
.daytake-editorial-media { position: absolute; inset: 0 auto auto 7%; width: 76%; height: 97%; transform-origin: center bottom; }
.daytake-editorial-photo { display: block; padding: 0; border: 0; width: 100%; height: 100%; border-radius: 24px; overflow: hidden; background: #ddd5cc; }
.daytake-editorial-photo img { width: 100%; height: 100%; object-fit: cover; }
.daytake-editorial-photo[data-full-frame="true"] img { object-fit: contain; }
.daytake-editorial-open {
  position: absolute; right: -18px; top: 14px; width: 56px; height: 56px;
  display: grid; place-items: center; border: 0; border-radius: 50%;
  background: var(--accent); color: var(--accent-ink);
  box-shadow: 0 6px 18px rgb(131 42 19 / .14);
}
.daytake-editorial-open svg { width: 21px; height: 21px; margin-left: 3px; }
.daytake-editorial-toolbar {
  position: absolute; top: 24%; left: 0; width: 44px; display: grid; padding: 5px 0;
  background: rgb(255 255 255 / .82); backdrop-filter: blur(14px);
  border-radius: 99px; box-shadow: 0 7px 20px rgb(31 24 68 / .1);
}
.daytake-editorial-toolbar button, .daytake-editorial-toolbar a {
  display: grid; place-items: center; width: 44px; height: 40px; padding: 0; border: 0;
  background: transparent; color: #5f596d;
}
.daytake-editorial-toolbar svg { width: 16px; height: 16px; }
.daytake-editorial-toolbar [aria-pressed="true"], .daytake-editorial-toolbar :is(a, button):hover { color: #3658cc; }
.daytake-audio {
  position: absolute; z-index: 3; left: 0; bottom: 9%; width: 48%;
  padding: 10px 12px; border-radius: 11px; background: #fff; color: #2f5143;
  box-shadow: 0 9px 24px rgb(25 35 47 / .14);
}
.daytake-waveform { display: flex; align-items: center; justify-content: space-between; gap: 2px; height: 30px; }
.daytake-waveform i { display: block; flex: 1; max-width: 3px; border-radius: 2px; background: #63bc9a; }
.daytake-waveform i:nth-child(n+19) { background: #bcd6c9; }
.daytake-audio-meta { display: flex; align-items: center; justify-content: space-between; margin-top: 5px; font-size: .6rem; font-weight: 700; }
.daytake-audio-meta > span:first-child { display: flex; gap: 5px; align-items: center; }
.daytake-audio-progress { position: absolute; left: 0; bottom: 0; width: 62%; height: 3px; background: #62b699; border-radius: 0 0 0 11px; }
.daytake-editorial-line { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.daytake-editorial-line path { fill: none; stroke: var(--blue); stroke-width: .32; stroke-linecap: round; stroke-linejoin: round; }
.daytake-editorial-card {
  position: absolute; z-index: 2; width: 29%; left: 69%; text-align: left;
  padding: 6px; border: 0; border-radius: 10px; background: var(--page);
  box-shadow: 0 8px 24px rgb(35 27 60 / .13);
}
.daytake-editorial-question { top: 51%; }
.daytake-editorial-result { top: 82%; left: 53%; width: 27%; }
.daytake-editorial-card img { width: 100%; height: auto; aspect-ratio: 1.85; object-fit: cover; border-radius: 6px; }
.daytake-editorial-card strong { display: block; padding: 5px 2px 2px; font-size: clamp(.6rem, .88vw, .76rem); line-height: 1.25; }
.daytake-editorial-card small { display: block; color: var(--muted); font-size: clamp(.5rem, .64vw, .58rem); padding: 1px 2px 3px; }
.daytake-mini-image { position: relative; display: block; }
.daytake-mini-image i {
  position: absolute; display: grid; place-items: center; width: 23px; height: 23px;
  right: -10px; top: 2px; border-radius: 50%; color: #fff; background: var(--accent);
}
.daytake-mini-image svg { width: 9px; height: 9px; margin-left: 1px; }
.daytake-editorial-figure figcaption { margin: 12px 7% 0; font-size: .72rem; color: var(--muted); }
.daytake-editorial-content { position: relative; z-index: 1; }
.daytake-editorial-content h2 { font-size: clamp(2rem, 3.55vw, 3.4rem); line-height: 1.13; }
.daytake-editorial-content > p { max-width: 38ch; margin: 22px 0 28px; font-size: .94rem; line-height: 1.7; color: var(--muted); }
.daytake-editorial-actions { display: flex; flex-wrap: wrap; gap: 20px; align-items: center; }
.daytake-watch {
  display: inline-flex; align-items: center; gap: 9px; padding: 0; border: 0;
  background: transparent; font-size: .82rem; font-weight: 700; min-height: 48px;
}
.daytake-watch > span { display: grid; place-items: center; width: 38px; height: 38px; border: 1px solid var(--line); border-radius: 50%; }
.daytake-watch svg { width: 11px; height: 11px; margin-left: 2px; color: var(--blue); }
.daytake-watch:hover { color: var(--blue); }
.daytake-trust {
  display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 15px;
  border-top: 1px solid var(--line); margin-top: 35px; padding-top: 22px;
}
.daytake-trust-item { display: flex; align-items: center; gap: 8px; font-size: .7rem; line-height: 1.45; color: var(--muted); }
.daytake-trust-item svg { width: 18px; height: 18px; flex: none; color: var(--blue); }
.daytake-trust-item:nth-child(2) svg { color: var(--accent); }
.daytake-trust-item:nth-child(3) svg { color: #8b69a4; }

.daytake-people { padding: 40px 0 78px; text-align: center; overflow: clip; }
.daytake-people h2 { font-size: clamp(2rem, 3.5vw, 3.35rem); }
.daytake-people > .daytake-wrap > p { font-size: .94rem; color: var(--muted); margin: 18px 0 0; }
.daytake-portrait-field { width: min(1120px, 100%); position: relative; isolation: isolate; margin: 20px auto 6px; height: 390px; }
.daytake-portrait-line { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: -1; }
.daytake-portrait-trace { fill: none; stroke: color-mix(in srgb, var(--blue) 30%, var(--page)); stroke-width: 1.5; }
.daytake-portrait-line-phone { display: none; }
.daytake-creators { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(4, 1fr); width: 100%; }
.daytake-creator-arrival { padding-top: 40px; }
.daytake-creator-arrival:nth-child(2) { padding-top: 140px; }
.daytake-creator-arrival:nth-child(3) { padding-top: 20px; }
.daytake-creator-arrival:nth-child(4) { padding-top: 120px; }
.daytake-creator {
  display: inline-grid; justify-items: center; padding: 0; border: 0;
  background: transparent; color: var(--ink); border-radius: 24px;
}
.daytake-creator-plate {
  position: relative; display: block; width: clamp(148px, 15vw, 188px); aspect-ratio: 1;
  margin-bottom: 20px;
}
.daytake-creator-backplate { position: absolute; inset: 0; border-radius: 28%; transform: rotate(var(--tilt)); background: #e6def8; }
.daytake-creator-backplate.lavender { background: repeating-linear-gradient(35deg, #e7dff7 0 9px, #dcd2f0 9px 11px); }
.daytake-creator-backplate.pink { background: #f4d9e0; }
.daytake-creator-backplate.cream { background: #f1e6d1; }
.daytake-creator-backplate.yellow { background: repeating-linear-gradient(-35deg, #f4ecbf 0 9px, #eae0a9 9px 11px); }
.daytake-creator-body { position: absolute; inset: 9% 10%; border-radius: 17px; background: #fffefa; box-shadow: 0 8px 18px #3628380c; }
.daytake-creator-avatar {
  position: absolute; width: 38%; aspect-ratio: 1; left: 31%; top: 17%;
  border-radius: 50%; overflow: hidden; transform-origin: 50% 50%;
}
.daytake-creator-avatar img { width: 100%; height: 100%; object-fit: cover; object-position: center 50%; }
.daytake-creator-caption {
  position: absolute; inset: 59% 11% auto; display: grid; justify-items: center; gap: 6px; color: #252336;
}
.daytake-creator-caption strong { font-size: clamp(.68rem, .92vw, .82rem); line-height: 1.25; letter-spacing: -.015em; }
.daytake-creator-badge {
  display: inline-flex; align-items: center; gap: 4px; padding: 3px 8px;
  font-size: .58rem; font-weight: 700; border-radius: 99px; color: #433c59; background: #eeebf4;
}
.daytake-creator-badge svg { width: 10px; height: 10px; }
.daytake-creator-specialty { font-size: .74rem; color: var(--muted); }
.daytake-creator:hover .daytake-creator-caption strong { color: #314ec7; }
.daytake-particle-arrival { position: absolute; pointer-events: none; }
.daytake-particle { display: block; width: 10px; height: 10px; border-radius: 50%; background: #6682e8; }
.particle-0 { left: 3%; top: 56%; }
.particle-1 { left: 29%; top: 9%; }
.particle-1 .daytake-particle { width: 15px; height: 15px; background: #f38d79; }
.particle-2 { left: 62%; top: 78%; }
.particle-2 .daytake-particle { width: 6px; height: 6px; background: #272b50; }
.particle-3 { left: 91%; top: 8%; }
.particle-3 .daytake-particle { width: 9px; height: 9px; background: #f38d79; }
.daytake-text-link {
  display: inline-flex; align-items: center; gap: 10px; min-height: 44px;
  color: var(--blue); font-size: .86rem; font-weight: 750;
}
.daytake-text-link svg { width: 15px; height: 15px; }
.daytake-text-link:hover { text-decoration: underline; text-underline-offset: .3em; }

.daytake-footer {
  display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center;
  gap: 20px; border-top: 1px solid var(--line); padding: 30px 0 22px;
}
.daytake-footer p { font-size: .78rem; color: var(--muted); margin: 8px 0; }
.daytake-footer nav { display: flex; flex-wrap: wrap; gap: 22px; font-size: .8rem; font-weight: 600; }
.daytake-footer nav a { min-height: 44px; display: grid; align-items: center; }
.daytake-demo-note { flex-basis: 100%; font-size: .7rem; line-height: 1.65; color: var(--muted); }

.daytake .preview-dialog { width: min(760px, calc(100% - 28px)); border-radius: 16px; }
.daytake-dialog-photo { width: 100%; height: min(56vh, 480px); object-fit: contain; background: var(--surface); }
.daytake-dialog-info {
  display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center;
  gap: 18px; padding: 22px;
}
.daytake-dialog-copy { flex: 1 1 260px; min-width: 0; }
.daytake-dialog-meta { font-size: .74rem; font-weight: 700; color: var(--blue); margin-bottom: 4px; }
.daytake-dialog-info h2 { font-size: 1.35rem; }
.daytake-dialog-price { font-size: 1rem; font-weight: 800; color: var(--ink); margin-top: 6px; }
.daytake-dialog-info p { margin: 8px 0 0; color: var(--muted); font-size: .84rem; line-height: 1.6; }
.daytake-dialog-actions { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
.daytake-dialog-added { width: 100%; font-size: .78rem; color: var(--blue); font-weight: 700; }
.daytake-dialog-added a { text-decoration: underline; text-underline-offset: .25em; }
.daytake-studio-film { width: 100%; max-height: 70vh; display: block; background: #141524; }

:root[data-theme="dark"] .daytake-hero-cta { background: var(--accent) !important; }
:root[data-theme="dark"] .daytake-editorial-toolbar { background: rgb(27 27 43 / .86); }
:root[data-theme="dark"] .daytake-editorial-toolbar :is(button, a) { color: #e0d7f5; }
:root[data-theme="dark"] .daytake-secondary { border-color: var(--line); }

@media (max-width: 1000px) {
  .daytake { width: calc(100% - 32px); margin-block: 16px; }
  .daytake-wrap { width: calc(100% - 64px); }
  .daytake-header { min-height: 75px; }
  .daytake-header nav { gap: 18px; }
  .daytake-hero { min-height: 510px; }
  .daytake-hero h1 { font-size: 3.5rem; }
  .daytake-hero-content { padding-bottom: 82px; }
  .daytake-mosaic { inset: 0 -18% 0 43%; }
  .daytake-mosaic-grid { height: 680px; }
  .daytake-editorial { column-gap: 32px; }
  .daytake-editorial-content h2 { font-size: 2.25rem; }
  .daytake-editorial-actions { gap: 12px; }
  .daytake-primary { padding-inline: 20px; }
  .daytake-trust { gap: 8px; }
  .daytake-trust-item { flex-direction: column; align-items: start; }
}

@media (max-width: 759px) {
  .daytake { width: calc(100% - 16px); margin: 8px auto; border-radius: 13px; }
  .daytake-wrap { width: calc(100% - 36px); }
  .daytake-window-bar { height: 27px; padding-inline: 12px; font-size: 10px; }
  .daytake-header { min-height: 64px; gap: 10px; }
  .daytake-logo { font-size: .98rem; gap: 6px; white-space: nowrap; }
  .veloura-logo-img { height: 30px; }
  .daytake-header nav { gap: 12px; font-size: .74rem; }
  .daytake-header nav a:nth-child(1),
  .daytake-header nav a:nth-child(4) { display: none; }
  .daytake-header-actions { gap: 2px; }
  .daytake-header .preview-icon-button,
  .veloura-cart-link { min-width: 40px; width: 40px; height: 40px; min-height: 40px; }
  .daytake-hero { display: grid; align-items: start; grid-template-rows: auto auto auto; min-height: 0; padding-bottom: 16px; }
  .daytake-hero-content { grid-row: 1; padding: 28px 0 18px; }
  .daytake-hero h1 { font-size: clamp(2.55rem, 10vw, 4rem); line-height: 1.05; }
  .daytake-hero p { font-size: .9rem; margin: 19px 0 24px; max-width: 33ch; }
  .daytake-primary { min-height: 46px; font-size: .8rem; }
  .daytake-counter { margin-top: 23px; gap: 10px; }
  .daytake-counter-icon { width: 34px; height: 34px; }
  .daytake-counter small { font-size: .68rem; }
  .daytake-counter strong { font-size: 1rem; }
  .daytake-mosaic { grid-row: 2; position: relative; inset: auto; height: 280px; margin: 8px -14% 0 -8%; }
  .daytake-mosaic-grid { height: 650px; width: 100%; }
  .daytake-mosaic-tile { aspect-ratio: .94; border-radius: 10px; }
  .daytake-mosaic {
    --mosaic-gap: 10px;
    mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent), linear-gradient(180deg, transparent, #000 22%, #000 74%, transparent);
  }
  .daytake-hero-foot { grid-row: 3; position: static; margin-top: 10px; font-size: .7rem; flex-wrap: wrap; gap: 4px 16px; }
  .daytake-hero-foot a { white-space: nowrap; flex: none; min-height: 36px; gap: 6px; }
  .daytake-features { padding-block: 40px 45px; }
  .daytake-feature-grid { grid-template-columns: 1fr; gap: 30px; }
  .daytake-feature { display: grid; grid-template-columns: 47px 1fr; gap: 5px 16px; }
  .daytake-feature-icon { width: 47px; height: 47px; grid-row: span 2; margin: 0; }
  .daytake-feature-icon svg { width: 21px; height: 21px; }
  .daytake .daytake-feature h2 { font-size: 1.04rem; max-width: none; }
  .daytake-feature p { font-size: .82rem; margin: 3px 0 0; }
  .daytake-library { padding-top: 35px; padding-bottom: 20px; }
  .daytake-library-heading { margin-bottom: 22px; }
  .daytake-library-heading h2 { font-size: clamp(1.9rem, 7.8vw, 2.6rem); }
  .daytake-library-heading p { font-size: .82rem; margin-top: 12px; }
  .daytake-gallery { --gallery-gap: 12px; --gallery-card: clamp(166px, 48vw, 245px); padding: 17px 0; }
  .daytake-gallery-tilt { gap: 5px; }
  .daytake-photo { border-radius: 11px; }
  .daytake-category-badge { width: 23px; height: 23px; top: 8px; left: 8px; }
  .daytake-category-badge svg { width: 11px; height: 11px; }
  .daytake-play-badge { width: 29px; height: 29px; bottom: 8px; right: 8px; }
  .daytake-play-badge svg { width: 11px; height: 11px; }
  .daytake-gallery-footer { margin-top: 5px; font-size: .68rem; }
  .daytake-editorial { grid-template-columns: 1fr; gap: 34px; padding: 45px 0; margin-block: 10px; }
  .daytake-editorial::before { inset: 20% -8px 14px; background: linear-gradient(180deg, transparent, var(--about) 62%); }
  .daytake-editorial-figure { max-width: 440px; width: 100%; justify-self: center; }
  .daytake-editorial-stage { aspect-ratio: 1 / 1.06; }
  .daytake-editorial-media { width: 76%; }
  .daytake-editorial-photo { border-radius: 22px; }
  .daytake-editorial-open { width: 47px; height: 47px; right: -15px; }
  .daytake-editorial-open svg { width: 18px; height: 18px; }
  .daytake-editorial-toolbar { top: 25%; width: 44px; }
  .daytake-editorial-toolbar :is(button, a) { width: 44px; height: 44px; }
  .daytake-editorial-toolbar svg { width: 14px; height: 14px; }
  .daytake-audio { padding: 8px 10px; width: 47%; }
  .daytake-waveform { height: 24px; }
  .daytake-waveform i { max-height: 24px; max-width: 2px; }
  .daytake-audio-meta { font-size: .56rem; }
  .daytake-editorial-card { padding: 5px; }
  .daytake-editorial-card strong { font-size: .62rem; }
  .daytake-editorial-card small { font-size: .5rem; }
  .daytake-editorial-content { padding: 0 8px; }
  .daytake-editorial-content h2 { font-size: 2.15rem; }
  .daytake-editorial-content > p { font-size: .88rem; margin: 18px 0 22px; }
  .daytake-editorial-actions { gap: 18px; }
  .daytake-trust { margin-top: 26px; padding-top: 20px; }
  .daytake-trust-item { flex-direction: row; align-items: center; font-size: .62rem; gap: 7px; }
  .daytake-trust-item svg { width: 16px; height: 16px; }
  .daytake-people { padding: 50px 0 40px; }
  .daytake-people h2 { font-size: 2.2rem; }
  .daytake-people > .daytake-wrap > p { font-size: .84rem; margin-top: 14px; }
  .daytake-portrait-field { width: min(420px, 100%); height: 530px; margin-top: 20px; }
  .daytake-portrait-line-wide { display: none; }
  .daytake-portrait-line-phone { display: block; }
  .daytake-creators { grid-template-columns: repeat(2, 1fr); grid-template-rows: 240px 240px; }
  .daytake-creator-arrival { padding-top: 24px; }
  .daytake-creator-arrival:nth-child(2) { padding-top: 80px; }
  .daytake-creator-arrival:nth-child(3) { padding-top: 12px; }
  .daytake-creator-arrival:nth-child(4) { padding-top: 66px; }
  .daytake-creator-plate { width: clamp(130px, 35vw, 155px); margin-bottom: 17px; }
  .daytake-creator-caption { gap: 5px; }
  .daytake-creator-caption strong { font-size: .68rem; }
  .daytake-creator-badge { padding: 2px 6px; font-size: .54rem; }
  .daytake-creator-specialty { font-size: .66rem; }
  .particle-1 { top: 4%; left: 52%; }
  .particle-2 { top: 44%; left: 10%; }
  .particle-3 { top: 51%; left: 87%; }
  .daytake-footer { padding-block: 25px 18px; gap: 12px; }
  .daytake-footer nav { gap: 16px; font-size: .74rem; }
  .daytake-demo-note { font-size: .64rem; }
  .daytake-dialog-info { padding: 17px; }
  .daytake-dialog-info h2 { font-size: 1.18rem; }
}

@media (max-width: 480px) {
  .daytake-header nav a:nth-child(2) { display: none; }
  .daytake-hero-foot { flex-direction: column; align-items: flex-start; gap: 2px; }
}

@media (prefers-reduced-motion: reduce) {
  .daytake-mosaic-grid { transform: rotate(-8deg); }
  .daytake-mosaic-track { will-change: auto; }
  .daytake-gallery-copy { display: none; }
  .daytake-motion-toggle { display: none; }
  .daytake-primary, .daytake-photo > img { transition: none; }
}
`;

type GalleryKind = "cake" | "gift" | "kitchen";

interface ShowcaseItem {
  id: string;
  title: string;
  categoryLabel: string;
  description: string;
  src: string;
  width: number;
  height: number;
  kind: GalleryKind;
  product?: StoreProduct;
  isPromo?: boolean;
}

function readInitialCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  const raw = loadState(window.localStorage, STORAGE_KEYS.cart, []);
  return sanitizeCartItems(raw) as CartItem[];
}

function readInitialFavorites(): string[] {
  if (typeof window === "undefined") return [];
  const raw = loadState(window.localStorage, STORAGE_KEYS.favorites, []);
  return Array.isArray(raw) ? raw.filter((id): id is string => typeof id === "string") : [];
}

/** Full editorial landing page adapted for Veloura Cake. */
export function DaytakeLandingPage({
  images,
  film,
  loadFilm,
}: {
  images: Readonly<Record<string, string>>;
  film?: string;
  loadFilm?: () => Promise<string>;
}) {
  const minPrice = useMemo(() => Math.min(...PRODUCTS.map((p) => p.price)), []);

  const showcaseItems: ShowcaseItem[] = useMemo(() => {
    const productItems: ShowcaseItem[] = PRODUCTS.map((product) => ({
      id: product.id,
      title: product.name,
      categoryLabel: `${product.categoryLabel} (${product.unit})`,
      description: product.description,
      src: images[product.image] ?? product.image,
      width: product.width,
      height: product.height,
      kind: "cake",
      product,
    }));

    const extras: ShowcaseItem[] = [
      {
        id: "hero-cake",
        title: "Strawberry Drip Cake",
        categoryLabel: "Signature Dapur Veloura",
        description: "Kue stroberi lapis krim vanila dengan siraman glazur merah muda dan buah stroberi segar.",
        src: images["assets/images/hero-cake.jpg"] ?? "assets/images/hero-cake.jpg",
        width: 1152,
        height: 864,
        kind: "cake",
        product: PRODUCTS[0],
      },
      {
        id: "promo-hampers",
        title: PROMO_PACKAGE.title,
        categoryLabel: PROMO_PACKAGE.label,
        description: PROMO_PACKAGE.description,
        src: images[PROMO_PACKAGE.image] ?? PROMO_PACKAGE.image,
        width: PROMO_PACKAGE.width,
        height: PROMO_PACKAGE.height,
        kind: "gift",
        isPromo: true,
      },
      {
        id: "about-kitchen",
        title: "Dapur Veloura Bandung",
        categoryLabel: "Pre-order H-1",
        description: "Setiap pesanan dipanggang dalam batch kecil satu hari sebelum diambil atau dikirim.",
        src: images["assets/images/about-kitchen.jpg"] ?? "assets/images/about-kitchen.jpg",
        width: 1152,
        height: 864,
        kind: "kitchen",
      },
    ];

    return [...productItems, ...extras];
  }, [images]);

  const byId = useMemo(
    () => Object.fromEntries(showcaseItems.map((item) => [item.id, item])) as Record<string, ShowcaseItem>,
    [showcaseItems]
  );

  const editorial = byId["hero-cake"];
  const hampers = byId["promo-hampers"];
  const kitchen = byId["about-kitchen"];

  const galleryRows = [
    [byId["vc-01"], byId["vc-03"], byId["vc-05"], byId["vc-06"], byId["vc-08"], hampers],
    [editorial, byId["vc-02"], byId["vc-04"], byId["vc-07"], kitchen, byId["vc-01"]],
  ];

  const mosaic = [
    [byId["vc-01"], byId["vc-03"], byId["vc-05"], hampers],
    [editorial, byId["vc-02"], byId["vc-06"], byId["vc-08"]],
    [byId["vc-04"], byId["vc-07"], kitchen, byId["vc-05"]],
  ];

  const kindIcons = {
    cake: CakeSlice,
    gift: Gift,
    kitchen: UtensilsCrossed,
  };

  const features = [
    {
      title: "Dipanggang segar tiap pesanan.",
      description: "Sponge lembut, krim segar, dan buah pilihan tanpa pengawet untuk menjaga rasa tetap bersih.",
      icon: CakeSlice,
    },
    {
      title: "Bebas custom ucapan & ukuran.",
      description: "Tulis pesan ulang tahun, pilih varian kue, atau diskusikan hampers khusus langsung bersama dapur kami.",
      icon: Sparkles,
    },
    {
      title: "Checkout cepat lewat WhatsApp.",
      description: "Susun keranjang di katalog, lalu kirim rincian pesanan otomatis ke WhatsApp 0831-7296-6402.",
      icon: MessageCircle,
    },
  ];

  const categoryCards = [
    { categoryId: "whole-cake", name: "Whole Cake", item: byId["vc-01"], priceTag: "Mulai Rp 245rb", specialty: "Ulang tahun & perayaan", color: "lavender", tilt: -8 },
    { categoryId: "slice-cake", name: "Slice Cake", item: byId["vc-03"], priceTag: "Mulai Rp 38rb", specialty: "Red velvet & matcha", color: "pink", tilt: 6 },
    { categoryId: "cupcakes", name: "Cupcakes", item: byId["vc-05"], priceTag: "Rp 115rb / box", specialty: "Isi 6 buttercream segar", color: "cream", tilt: -5 },
    { categoryId: "dessert-box", name: "Dessert Box", item: byId["vc-06"], priceTag: "Mulai Rp 68rb", specialty: "Tiramisu & cheesecake", color: "yellow", tilt: 8 },
  ];

  const waves = [
    {
      layout: "wide",
      box: "0 0 1120 390",
      path: "M -20 190 C 60 190 66 134 140 134 S 300 234 420 234 S 582 114 700 114 S 864 214 980 214 S 1080 170 1140 170",
    },
    {
      layout: "phone",
      box: "0 0 400 560",
      path: "M -16 150 C 35 150 45 110 100 110 S 245 175 300 175 C 425 175 420 390 300 390 S 155 335 100 335 C 10 335 -5 470 50 520",
    },
  ];

  const waveform = [5, 11, 18, 9, 22, 15, 8, 24, 30, 16, 23, 11, 20, 28, 16, 9, 21, 32, 19, 25, 14, 7, 15, 23, 12, 29, 18, 8, 20, 13, 6, 11];
  const theme = usePreviewTheme("light");
  const [selected, setSelected] = useState<ShowcaseItem | null>(null);
  const [dialogQty, setDialogQty] = useState(1);
  const [dialogNote, setDialogNote] = useState("");
  const [addedNotice, setAddedNotice] = useState(false);
  const [showFilm, setShowFilm] = useState(false);
  const [filmSrc, setFilmSrc] = useState<string | null>(film ?? null);
  const [motionPaused, setMotionPaused] = useState(false);
  const [favorites, setFavorites] = useState<string[]>(readInitialFavorites);
  const [fullFrame, setFullFrame] = useState(false);
  const [cart, setCart] = useState<CartItem[]>(readInitialCart);
  const [activeCategory, setActiveCategory] = useState("all");
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  const saved = favorites.includes("vc-01");
  const cartQty = useMemo(() => calculateCartTotals(cart, PRODUCTS).totalQty, [cart]);

  const root = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLElement>(null);
  const gallery = useRef<HTMLDivElement>(null);
  const library = useRef<HTMLElement>(null);
  const counter = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    function syncStorage() {
      setCart(readInitialCart());
      setFavorites(readInitialFavorites());
    }
    window.addEventListener("storage", syncStorage);
    return () => {
      window.removeEventListener("storage", syncStorage);
      if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, "");
    if (!hash) return;
    let cancelled = false;
    let rafId = 0;

    function scrollToHash() {
      if (cancelled) return;
      const target = document.getElementById(hash);
      if (!target) return;
      ScrollTrigger.refresh();
      target.scrollIntoView({ behavior: "auto", block: "start" });
    }

    rafId = window.requestAnimationFrame(scrollToHash);
    document.fonts?.ready.then(() => {
      if (cancelled) return;
      rafId = window.requestAnimationFrame(scrollToHash);
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  function showToast(message: string) {
    setToast(message);
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }

  function openItem(item: ShowcaseItem) {
    setDialogQty(1);
    setDialogNote("");
    setAddedNotice(false);
    setSelected(item);
  }

  function openProduct(product: StoreProduct) {
    openItem(byId[product.id] ?? {
      id: product.id,
      title: product.name,
      categoryLabel: `${product.categoryLabel} (${product.unit})`,
      description: product.description,
      src: images[product.image] ?? product.image,
      width: product.width,
      height: product.height,
      kind: "cake",
      product,
    });
  }

  function openFilm() {
    setShowFilm(true);
    if (!filmSrc && loadFilm) {
      loadFilm().then(setFilmSrc).catch(() => setFilmSrc(null));
    }
  }

  function commitCart(next: CartItem[]) {
    setCart(next);
    saveState(window.localStorage, STORAGE_KEYS.cart, next);
  }

  function handleAddToCart(product: StoreProduct, qty = 1, note = "", showInline = false) {
    const next = addToCart(cart, product.id, qty, note) as CartItem[];
    commitCart(next);
    if (showInline) setAddedNotice(true);
    showToast(`${product.name} ditambahkan ke keranjang.`);
  }

  function handleUpdateQty(lineKey: string, nextQty: number) {
    const next = updateItemQty(cart, lineKey, nextQty) as CartItem[];
    commitCart(next);
  }

  function handleUpdateNote(lineKey: string, nextNote: string) {
    const res = updateItemNote(cart, lineKey, nextNote) as { items: CartItem[]; merged: boolean };
    commitCart(res.items);
    if (res.merged) showToast("Item dengan catatan sama digabungkan.");
  }

  function handleRemoveItem(lineKey: string) {
    const next = removeItem(cart, lineKey) as CartItem[];
    commitCart(next);
    showToast("Item dihapus dari keranjang.");
  }

  function handleToggleFavorite(productId = "vc-01") {
    const next = toggleFavorite(favorites, productId) as string[];
    setFavorites(next);
    saveState(window.localStorage, STORAGE_KEYS.favorites, next);
  }

  function jumpToCategory(categoryId: string) {
    setActiveCategory(categoryId);
    document.getElementById("katalog")?.scrollIntoView({ behavior: "smooth" });
  }

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(
        {
          reduce: "(prefers-reduced-motion: reduce)",
          wide: "(min-width: 760px)",
          tall: "(min-height: 650px)",
        },
        (context) => {
          const { reduce, wide, tall } = context.conditions!;
          const select = gsap.utils.selector(root);
          if (reduce) {
            if (counter.current) counter.current.textContent = formatRupiah(minPrice);
            return;
          }

          const counterValue = { value: 32000 };
          const intro = gsap.timeline({ defaults: { ease: "power2.out" } });
          intro
            .fromTo(
              select(".daytake-hero-cta"),
              { opacity: 0.9, y: 6 },
              { opacity: 1, y: 0, duration: 0.65 },
              0
            )
            .to(
              counterValue,
              {
                value: minPrice,
                duration: 0.9,
                ease: "power2.out",
                onUpdate: () => {
                  if (counter.current) {
                    counter.current.textContent = formatRupiah(Math.round(counterValue.value));
                  }
                },
              },
              0.05
            );

          const unfurl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: hero.current,
              start: "top top",
              end: wide && tall ? () => "+=" + Math.round(innerHeight * 0.7) : "bottom top",
              pin: !!(wide && tall),
              pinSpacing: true,
              scrub: 0.65,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });
          unfurl
            .addLabel("unfurl", 0)
            .fromTo(
              select(".daytake-mosaic-grid"),
              { rotationX: 18, rotationY: -24, rotationZ: -12, z: -150 },
              { rotationX: 3, rotationY: -3, rotationZ: -5, z: 0, duration: 1 },
              "unfurl"
            );
          gsap.utils.toArray<HTMLElement>(".daytake-mosaic-track", root.current).forEach((track, index) => {
            unfurl.fromTo(
              track,
              { yPercent: index === 1 ? -24 : -3 },
              { yPercent: index === 1 ? -4 : -25, duration: 1 },
              "unfurl"
            );
          });

          const featureCards = select(".daytake-feature");
          const featureIcons = select(".daytake-feature-icon");
          gsap
            .timeline({
              defaults: { duration: 0.55, ease: "power3.out" },
              scrollTrigger: { trigger: select(".daytake-features")[0], start: "top 82%", once: true },
            })
            .fromTo(featureCards, { opacity: 0.3, x: wide ? 28 : 12 }, { opacity: 1, x: 0, stagger: 0.13 }, 0)
            .fromTo(featureIcons, { scale: 0.55 }, { scale: 1, stagger: 0.13, ease: "back.out(1.5)" }, 0.08);

          const badges = gsap
            .timeline({ paused: true })
            .fromTo(
              select(".daytake-photo-badge"),
              { scale: 0, autoAlpha: 0 },
              { scale: 1, autoAlpha: 1, duration: 0.44, stagger: 0.018, ease: "back.out(1.45)" }
            );
          const arrival = gsap.timeline({
            defaults: { ease: "power2.out" },
            scrollTrigger: {
              trigger: library.current,
              start: "top 92%",
              end: "top 50%",
              scrub: 0.45,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                if (self.progress > 0.96) badges.play();
              },
            },
          });
          arrival.addLabel("photos", 0);
          gsap.utils.toArray<HTMLElement>(".daytake-gallery-group", root.current).forEach((group) => {
            arrival.fromTo(
              group.querySelectorAll(".daytake-photo-arrival"),
              { x: () => Math.min(innerWidth, 1300) * 0.83, autoAlpha: 0 },
              { x: 0, autoAlpha: 1, duration: 0.65, stagger: 0.09 },
              "photos"
            );
          });
          if (tall) {
            ScrollTrigger.create({
              trigger: library.current,
              start: "center center",
              end: () => "+=" + Math.round(innerHeight * (wide ? 0.66 : 0.38)),
              pin: true,
              pinSpacing: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            });
          }

          const editorialTimeline = gsap.timeline({
            defaults: { ease: "power2.out" },
            scrollTrigger: {
              trigger: select(".daytake-editorial")[0],
              start: "top 88%",
              end: wide ? "center 43%" : "top 12%",
              scrub: 0.45,
              invalidateOnRefresh: true,
            },
          });
          editorialTimeline
            .addLabel("grow", 0)
            .fromTo(
              select(".daytake-editorial-media"),
              { scale: 0.65, yPercent: 12 },
              { scale: 1, yPercent: 0, duration: 0.75, ease: "none" },
              "grow"
            )
            .addLabel("assemble", 0.42)
            .fromTo(
              select(".daytake-editorial-toolbar"),
              { x: -65, autoAlpha: 0 },
              { x: 0, autoAlpha: 1, duration: 0.38 },
              "assemble"
            )
            .fromTo(
              select(".daytake-audio"),
              { y: 56, autoAlpha: 0 },
              { y: 0, autoAlpha: 1, duration: 0.4 },
              "assemble+=.1"
            )
            .fromTo(
              select(".daytake-editorial-question"),
              { x: 38, y: 26, scale: 0.7, autoAlpha: 0 },
              { x: 0, y: 0, scale: 1, autoAlpha: 1, duration: 0.43, ease: "back.out(1.1)" },
              "assemble+=.14"
            )
            .fromTo(
              select(".daytake-editorial-actions"),
              { x: 35, autoAlpha: 0 },
              { x: 0, autoAlpha: 1, duration: 0.35 },
              "assemble+=.15"
            )
            .fromTo(
              select(".daytake-trust-item"),
              { x: 20, autoAlpha: 0 },
              { x: 0, autoAlpha: 1, duration: 0.3, stagger: 0.07 },
              "assemble+=.3"
            )
            .fromTo(
              select(".daytake-editorial-connector"),
              { drawSVG: "0%" },
              { drawSVG: "100%", duration: 0.4, ease: "none" },
              "assemble+=.38"
            )
            .fromTo(
              select(".daytake-editorial-result"),
              { scale: 0.85, autoAlpha: 0 },
              { scale: 1, autoAlpha: 1, duration: 0.25 },
              "assemble+=.66"
            );

          const field = select(".daytake-portrait-field")[0] as HTMLElement;
          const peopleTimeline = gsap.timeline({
            defaults: { ease: "power2.out" },
            scrollTrigger: {
              trigger: select(".daytake-people")[0],
              start: "clamp(top 72%)",
              end: "clamp(bottom 92%)",
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          });
          peopleTimeline
            .fromTo(select(".daytake-portrait-line"), { y: 40 }, { y: 0, duration: 1.5 }, 0)
            .fromTo(
              select(".daytake-portrait-trace"),
              { drawSVG: "0%" },
              { drawSVG: "100%", duration: 1.65, ease: "none" },
              0.12
            );

          select(".daytake-creator-arrival").forEach((item: HTMLElement, index: number) => {
            const inner = index === 1 || index === 2;
            const side = index < 2 ? -1 : 1;
            const at = inner ? 0.22 + (index - 1) * 0.09 : 1.02 + (index === 3 ? 0.08 : 0);
            const plate = item.querySelector(".daytake-creator-backplate");
            const avatar = item.querySelector(".daytake-creator-avatar");
            const body = item.querySelector(".daytake-creator-body");
            const caption = item.querySelector(".daytake-creator-caption");
            const travel = field.clientWidth * (wide ? 0.34 : 0.23);
            if (inner) {
              peopleTimeline.fromTo(item, { y: 110, scale: 0.7 }, { y: 0, scale: 1, duration: 0.94 }, 0);
            } else {
              peopleTimeline.fromTo(
                item,
                { x: side * travel, y: 56, scale: 0.72 },
                {
                  motionPath: {
                    path: [
                      { x: side * travel, y: 56 },
                      { x: side * travel * 0.43, y: -28 },
                      { x: 0, y: 0 },
                    ],
                    curviness: 1.2,
                  },
                  scale: 1,
                  duration: 1.05,
                },
                0.48
              );
            }
            peopleTimeline
              .fromTo(
                plate,
                { opacity: 0, rotation: categoryCards[index].tilt + side * 16 },
                { opacity: 1, rotation: categoryCards[index].tilt, duration: 0.85 },
                inner ? 0 : 0.2
              )
              .fromTo(
                avatar,
                { scale: 0.1, autoAlpha: 0 },
                { scale: 1, autoAlpha: 1, duration: 0.46, ease: "power3.out" },
                at
              )
              .fromTo(
                body,
                { clipPath: "circle(2% at 50% 27%)", opacity: 0 },
                { clipPath: "circle(100% at 50% 45%)", opacity: 1, duration: 0.48 },
                at + 0.24
              )
              .fromTo(caption, { y: 8, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.25 }, at + 0.47);
          });

          select(".daytake-particle-arrival").forEach((dot: HTMLElement, index: number) => {
            const direction = index % 2 ? -1 : 1;
            const reach = wide ? 135 : 45;
            peopleTimeline.fromTo(
              dot,
              { x: direction * -reach, y: 62, autoAlpha: 0 },
              {
                autoAlpha: 1,
                duration: 1.9,
                ease: "none",
                motionPath: {
                  path: [
                    { x: direction * -reach, y: 62 },
                    { x: direction * -reach * 0.2, y: -48 - index * 7 },
                    { x: 0, y: 0 },
                  ],
                  curviness: 1.5,
                },
              },
              index * 0.035
            );
          });

          const revealFocusedCreator = (event: FocusEvent) => {
            if ((event.target as HTMLElement).matches(".daytake-creator:focus-visible")) {
              peopleTimeline.scrollTrigger?.getTween()?.progress(1);
              peopleTimeline.progress(1);
            }
          };
          field.addEventListener("focusin", revealFocusedCreator);

          let disposed = false;
          const refresh = () => {
            if (!disposed) ScrollTrigger.refresh();
          };
          document.fonts.ready.then(refresh);
          return () => {
            disposed = true;
            field.removeEventListener("focusin", revealFocusedCreator);
          };
        }
      );
      return () => media.revert();
    },
    { scope: root }
  );

  useEffect(() => {
    const strip = gallery.current;
    if (!strip) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const tracks = gsap.utils.toArray<HTMLDivElement>(".daytake-gallery-lane", strip).map((lane, index) => ({
        lane,
        group: lane.firstElementChild as HTMLElement,
        direction: index === 0 ? 1 : -1,
        period: 0,
        position: 0,
        rendered: 0,
        resumeAt: 0,
      }));
      const measure = () => {
        tracks.forEach((track) => {
          const period = track.group.offsetWidth;
          if (period === track.period) return;
          track.position = track.period
            ? (track.position / track.period) * period
            : track.direction === 1
              ? 0
              : period;
          track.period = period;
          track.lane.scrollLeft = track.position;
          track.rendered = track.lane.scrollLeft;
        });
      };
      const tick = (time: number, elapsed: number) => {
        if (document.hidden || root.current?.dataset.motionPaused === "true") return;
        const inspecting = !!strip.querySelector(":focus-visible") || strip.matches(":active");
        for (const track of tracks) {
          if (track.lane.scrollLeft !== track.rendered) {
            track.position = track.lane.scrollLeft;
            track.rendered = track.lane.scrollLeft;
            track.resumeAt = time + 0.8;
          }
          if (time < track.resumeAt || inspecting || !track.period) continue;
          track.position = gsap.utils.wrap(0, track.period, track.position + track.direction * Math.min(elapsed, 48) * 0.032);
          track.lane.scrollLeft = track.position;
          track.rendered = track.lane.scrollLeft;
        }
      };
      measure();
      const resize = new ResizeObserver(measure);
      tracks.forEach((track) => resize.observe(track.group));
      const view = new IntersectionObserver(([entry]) => {
        gsap.ticker.remove(tick);
        if (entry.isIntersecting) gsap.ticker.add(tick);
      });
      view.observe(strip);
      return () => {
        resize.disconnect();
        view.disconnect();
        gsap.ticker.remove(tick);
      };
    });
    return () => media.revert();
  }, []);

  const motionControl = (
    <button
      className="daytake-motion-toggle"
      type="button"
      aria-label={motionPaused ? "Lanjutkan animasi galeri" : "Jeda animasi galeri"}
      aria-pressed={motionPaused}
      onClick={() => setMotionPaused((value) => !value)}
    >
      {motionPaused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
      <span>{motionPaused ? "Lanjutkan" : "Jeda"}</span>
    </button>
  );

  function photoCard(item: ShowcaseItem, copy = false) {
    const Icon = kindIcons[item.kind];
    return (
      <div className="daytake-photo-arrival" key={`${item.id}-${copy ? "c" : "m"}`}>
        <button
          className="daytake-photo"
          type="button"
          tabIndex={copy ? -1 : undefined}
          onMouseDown={copy ? (event) => event.preventDefault() : undefined}
          aria-label={`Lihat detail ${item.title}`}
          onClick={() => openItem(item)}
        >
          <img
            src={item.src}
            alt={copy ? "" : item.description}
            width={item.width}
            height={item.height}
            loading="lazy"
          />
          <span className="daytake-photo-badge daytake-category-badge">
            <Icon aria-hidden="true" />
          </span>
          <span className="daytake-photo-badge daytake-play-badge">
            <Play aria-hidden="true" fill="currentColor" />
          </span>
          <span className="daytake-photo-caption">{item.title}</span>
        </button>
      </div>
    );
  }

  const dialogWaHref = selected
    ? selected.product
      ? buildWhatsAppUrl(
          WA_CONFIG.phoneNumber,
          buildDirectProductMessage(selected.product, dialogQty, dialogNote, WA_CONFIG.storeName)
        )
      : selected.isPromo
        ? buildWhatsAppUrl(WA_CONFIG.phoneNumber, buildPromoMessage(PROMO_PACKAGE, WA_CONFIG.storeName))
        : buildWhatsAppUrl(
            WA_CONFIG.phoneNumber,
            `Halo ${WA_CONFIG.storeName}, saya ingin bertanya tentang menu kue dan jadwal pre-order H-1.`
          )
    : "#";

  return (
    <div className="daytake" ref={root} id="top" data-motion-paused={motionPaused || !!selected || showFilm || cartOpen}>
      <style>{pageStyles + shopStyles + "\n.veloura-cart-link { border: 0; background: transparent; padding: 0; cursor: pointer; }\n"}</style>
      <a className="preview-skip" href="#library">
        Lewati ke galeri kue
      </a>
      <div className="daytake-window-bar" aria-hidden="true">
        <span>
          <i />
          <i />
          <i />
        </span>
        <span>veloura-cake.vercel.app</span>
        <CakeSlice width={12} height={12} />
      </div>

      <header className="daytake-header daytake-wrap">
        <a className="daytake-logo" href="#top" aria-label="Veloura Cake Beranda">
          <span className="veloura-logo-badge">
            <img
              className="veloura-logo-img"
              src="assets/logo-veloura-cake.png?v=2"
              width={300}
              height={250}
              fetchPriority="high"
              alt="Veloura Cake"
            />
          </span>
          <span>Veloura Cake</span>
        </a>
        <nav aria-label="Navigasi utama">
          <a href="#about">Keunggulan</a>
          <a href="#library">Koleksi</a>
          <a href="#katalog">Katalog</a>
          <a href="#custom-order">Custom</a>
        </nav>
        <div className="daytake-header-actions">
          <button
            type="button"
            className="veloura-cart-link"
            onClick={() => setCartOpen(true)}
            aria-label={cartQty > 0 ? `Buka keranjang (${cartQty} item)` : "Buka keranjang"}
          >
            <ShoppingBag aria-hidden="true" />
            {cartQty > 0 && (
              <span className="veloura-cart-badge" aria-hidden="true">
                {cartQty}
              </span>
            )}
          </button>
          <ThemeToggle {...theme} />
        </div>
      </header>

      <main>
        <section className="daytake-hero" ref={hero} aria-labelledby="daytake-title">
          <div className="daytake-mosaic" aria-hidden="true">
            <div className="daytake-mosaic-grid">
              {mosaic.map((column, index) => (
                <div className="daytake-mosaic-column" key={index}>
                  <div className="daytake-mosaic-track">
                    {[0, 1].map((copy) => (
                      <div className="daytake-mosaic-set" key={copy}>
                        {column.map((item, idx) => (
                          <img
                            key={`${item.id}-${idx}`}
                            src={item.src}
                            alt=""
                            width={item.width}
                            height={item.height}
                            className="daytake-mosaic-tile"
                            loading={copy === 0 ? "eager" : "lazy"}
                            decoding="async"
                            fetchPriority={index === 1 && copy === 0 && idx === 0 ? "high" : "auto"}
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="daytake-wrap daytake-hero-content">
            <h1 id="daytake-title">
              Kue segar.
              <br />
              <span>Rasa hangat.</span>
            </h1>
            <p>Kue artisanal buatan dapur Veloura Cake, dipanggang per pesanan dan langsung dipesan lewat WhatsApp.</p>
            <a href="#katalog" className="daytake-primary daytake-hero-cta">
              Belanja Sekarang <ArrowRight aria-hidden="true" />
            </a>
            <div className="daytake-counter">
              <span className="daytake-counter-icon">
                <CakeSlice aria-hidden="true" />
              </span>
              <span>
                <small>Mulai dari</small>
                <strong aria-label={formatRupiah(minPrice)}>
                  <span ref={counter} aria-hidden="true">
                    {formatRupiah(minPrice)}
                  </span>
                </strong>
              </span>
            </div>
          </div>
          <div className="daytake-hero-foot daytake-wrap">
            <span>Pre-order H-1 setiap hari, langsung ke WhatsApp.</span>
            <a href="#about">
              Lihat keunggulannya <ArrowDown aria-hidden="true" />
            </a>
          </div>
        </section>

        <section className="daytake-features daytake-wrap" id="about" aria-label="Keunggulan Veloura Cake">
          <div className="daytake-feature-grid">
            {features.map(({ title, description, icon: Icon }) => (
              <article className="daytake-feature" key={title}>
                <span className="daytake-feature-icon">
                  <Icon aria-hidden="true" />
                </span>
                <h2>{title}</h2>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="daytake-library" id="library" ref={library} aria-labelledby="library-title">
          <div className="daytake-library-heading daytake-wrap">
            <h2 id="library-title">
              Pilih kue favorit <span>Anda.</span>
            </h2>
            <p>Delapan menu pilihan dari whole cake, slice cake, cupcakes, hingga dessert box.</p>
          </div>
          <div className="daytake-gallery" ref={gallery}>
            <div className="daytake-gallery-tilt">
              {galleryRows.map((row, index) => (
                <div
                  className="daytake-gallery-lane"
                  key={index}
                  aria-label={index === 0 ? "Baris galeri kue pertama" : "Baris galeri kue kedua"}
                >
                  {[0, 1, 2].map((copy) => (
                    <div
                      key={copy}
                      className={"daytake-gallery-group" + (copy ? " daytake-gallery-copy" : "")}
                      aria-hidden={copy ? "true" : undefined}
                    >
                      {row.map((item) => photoCard(item, !!copy))}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="daytake-gallery-footer daytake-wrap">
            <span>Klik foto kue untuk detail harga dan pesan via WhatsApp.</span>
            {motionControl}
          </div>
        </section>

        <section className="daytake-editorial daytake-wrap" aria-labelledby="daytake-editorial-title">
          <figure className="daytake-editorial-figure">
            <div className="daytake-editorial-stage">
              <div className="daytake-editorial-media">
                <button
                  className="daytake-editorial-photo"
                  type="button"
                  data-full-frame={fullFrame}
                  aria-label={`Buka foto utama ${editorial.title}`}
                  onClick={() => openItem(editorial)}
                >
                  <img
                    src={editorial.src}
                    alt={editorial.description}
                    width={editorial.width}
                    height={editorial.height}
                    loading="lazy"
                  />
                </button>
                <button
                  className="daytake-editorial-open"
                  type="button"
                  aria-label="Putar cuplikan dapur Veloura"
                  onClick={openFilm}
                >
                  <Play fill="currentColor" aria-hidden="true" />
                </button>
              </div>
              <div className="daytake-editorial-toolbar" role="group" aria-label="Aksi foto unggulan">
                <button type="button" aria-label="Lihat gambar penuh" onClick={() => openItem(editorial)}>
                  <ImageIcon aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Tampilkan foto utuh tanpa potong"
                  aria-pressed={fullFrame}
                  onClick={() => setFullFrame((value) => !value)}
                >
                  <Crop aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={saved ? "Hapus Strawberry Shortcake dari favorit" : "Simpan Strawberry Shortcake ke favorit"}
                  aria-pressed={saved}
                  onClick={() => handleToggleFavorite("vc-01")}
                >
                  {saved ? <Check aria-hidden="true" /> : <Heart aria-hidden="true" />}
                </button>
                <a href={editorial.src} download="veloura-strawberry-drip-cake.jpg" aria-label="Unduh foto kue">
                  <Download aria-hidden="true" />
                </a>
              </div>
              <div className="daytake-audio" aria-label="Ilustrasi catatan dapur 1 menit 45 detik">
                <div className="daytake-waveform" aria-hidden="true">
                  {waveform.map((height, index) => (
                    <i key={index} style={{ height }} />
                  ))}
                </div>
                <div className="daytake-audio-meta">
                  <span>
                    <Play size={10} fill="currentColor" /> Catatan dapur
                  </span>
                  <span>01:45</span>
                </div>
                <span className="daytake-audio-progress" aria-hidden="true" />
              </div>
              <svg className="daytake-editorial-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <path
                  className="daytake-editorial-connector"
                  d="M 86 61 H 94 Q 97 61 97 64 V 85 Q 97 88 94 88 H 79 M 82 86 L 79 88 L 82 90"
                />
              </svg>
              <button
                className="daytake-editorial-card daytake-editorial-question"
                type="button"
                aria-label="Lihat Paket Hampers"
                onClick={() => openItem(hampers)}
              >
                <span className="daytake-mini-image">
                  <img src={hampers.src} alt="" width={hampers.width} height={hampers.height} loading="lazy" />
                  <i>
                    <Play fill="currentColor" />
                  </i>
                </span>
                <strong>Paket Hampers</strong>
                <small>Cocok untuk hadiah spesial</small>
              </button>
              <button
                className="daytake-editorial-card daytake-editorial-result"
                type="button"
                aria-label="Lihat Dapur Bandung"
                onClick={() => openItem(kitchen)}
              >
                <img src={kitchen.src} alt="" width={kitchen.width} height={kitchen.height} loading="lazy" />
                <strong>Dapur Bandung</strong>
                <small>Dipanggang H-1</small>
              </button>
            </div>
            <figcaption>Dipanggang per pesanan dari dapur Veloura Cake, Bandung.</figcaption>
          </figure>
          <div className="daytake-editorial-content">
            <h2 id="daytake-editorial-title">
              Siapkan kejutan
              <br />
              untuk momen <span>spesial.</span>
            </h2>
            <p>
              Pilih kue langsung dari katalog atau konsultasikan desain custom cake, ucapan ulang tahun, dan paket
              hampers bersama tim kami di WhatsApp.
            </p>
            <div className="daytake-editorial-actions">
              <a className="daytake-primary" href="#custom-order">
                Konsultasi Custom <ArrowRight aria-hidden="true" />
              </a>
              <button className="daytake-watch" type="button" onClick={openFilm}>
                <span>
                  <Play fill="currentColor" aria-hidden="true" />
                </span>
                Tonton cuplikan
              </button>
            </div>
            <div className="daytake-trust">
              <div className="daytake-trust-item">
                <Clock aria-hidden="true" />
                <span>
                  Pre-order
                  <br />
                  minimal H-1
                </span>
              </div>
              <div className="daytake-trust-item">
                <BadgeCheck aria-hidden="true" />
                <span>
                  Bahan segar
                  <br />
                  tanpa pengawet
                </span>
              </div>
              <div className="daytake-trust-item">
                <MessageCircle aria-hidden="true" />
                <span>
                  Order langsung
                  <br />
                  via WhatsApp
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="daytake-people" id="portraits" aria-labelledby="daytake-people-title">
          <div className="daytake-wrap">
            <h2 id="daytake-people-title">
              Kategori kue
              <br />
              di dapur <span>kami.</span>
            </h2>
            <p>Empat pilihan favorit untuk ulang tahun, hampers, dan camilan harian.</p>
          </div>
          <div className="daytake-portrait-field">
            {waves.map(({ layout, box, path }) => (
              <svg
                key={layout}
                className={"daytake-portrait-line daytake-portrait-line-" + layout}
                viewBox={box}
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path className="daytake-portrait-trace" d={path} />
              </svg>
            ))}
            {[0, 1, 2, 3].map((index) => (
              <span className={"daytake-particle-arrival particle-" + index} key={index} aria-hidden="true">
                <i className="daytake-particle" />
              </span>
            ))}
            <ul className="daytake-creators">
              {categoryCards.map(({ categoryId, item, name, priceTag, specialty, color, tilt }) => (
                <li className="daytake-creator-arrival" key={name}>
                  <button
                    className="daytake-creator"
                    type="button"
                    onClick={() => jumpToCategory(categoryId)}
                    aria-label={`Filter katalog ${name}`}
                  >
                    <span
                      className={"daytake-creator-plate " + color}
                      style={{ "--tilt": tilt + "deg" } as CSSProperties}
                    >
                      <span className={"daytake-creator-backplate " + color} aria-hidden="true" />
                      <span className="daytake-creator-body" aria-hidden="true" />
                      <span className="daytake-creator-avatar">
                        <img src={item.src} alt={item.description} width={item.width} height={item.height} loading="lazy" />
                      </span>
                      <span className="daytake-creator-caption">
                        <strong>{name}</strong>
                        <span className="daytake-creator-badge">
                          {priceTag} <ArrowUpRight aria-hidden="true" />
                        </span>
                      </span>
                    </span>
                    <small className="daytake-creator-specialty">{specialty}</small>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <a
            className="daytake-text-link"
            href="#katalog"
            onClick={() => setActiveCategory("all")}
          >
            Lihat semua 8 menu di katalog <ArrowUpRight aria-hidden="true" />
          </a>
        </section>

        <VelouraCatalogSection
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
          onOpenProduct={openProduct}
          onQuickAdd={(product) => handleAddToCart(product, 1, "", false)}
        />

        <VelouraCustomOrderSection />
      </main>

      <footer className="daytake-footer daytake-wrap">
        <div>
          <a className="daytake-logo" href="#top">
            <span className="veloura-logo-badge">
              <img
                className="veloura-logo-img"
                src="assets/logo-veloura-cake.png?v=2"
                width={300}
                height={250}
                loading="lazy"
                alt="Veloura Cake"
              />
            </span>
            <span>Veloura Cake</span>
          </a>
          <p>Kue artisanal pesan langsung via WhatsApp +62 831-7296-6402.</p>
        </div>
        <nav aria-label="Navigasi footer">
          <a href="#about">Keunggulan</a>
          <a href="#library">Koleksi</a>
          <a href="#katalog">Katalog</a>
          <a href="#portraits">Kategori</a>
          <a href="#custom-order">Custom Cake</a>
          <a href="design-system.html">Sistem Desain</a>
        </nav>
        <small className="daytake-demo-note">
          Veloura Cake. {WA_CONFIG.demoNotice} {WA_CONFIG.operatingHours}, {WA_CONFIG.pickupLocation}.
        </small>
      </footer>

      {selected && (
        <PreviewDialog label={selected.title} onClose={() => setSelected(null)}>
          <img
            className="daytake-dialog-photo"
            src={selected.src}
            alt={selected.description}
            width={selected.width}
            height={selected.height}
          />
          <div className="daytake-dialog-info">
            <div className="daytake-dialog-copy">
              <div className="daytake-dialog-meta">{selected.categoryLabel}</div>
              <h2>{selected.title}</h2>
              {selected.product && <div className="daytake-dialog-price">{formatRupiah(selected.product.price)}</div>}
              <p>{selected.description}</p>
            </div>
            {selected.product && (
              <div className="veloura-dialog-controls">
                <div className="veloura-stepper">
                  <button
                    type="button"
                    aria-label="Kurangi jumlah"
                    disabled={dialogQty <= 1}
                    onClick={() => setDialogQty((q) => Math.max(1, q - 1))}
                  >
                    <Minus aria-hidden="true" />
                  </button>
                  <span>{dialogQty}</span>
                  <button
                    type="button"
                    aria-label="Tambah jumlah"
                    disabled={dialogQty >= 99}
                    onClick={() => setDialogQty((q) => Math.min(99, q + 1))}
                  >
                    <Plus aria-hidden="true" />
                  </button>
                </div>
                <input
                  type="text"
                  className="veloura-dialog-note"
                  maxLength={120}
                  value={dialogNote}
                  onChange={(event) => setDialogNote(event.target.value)}
                  placeholder="Catatan ucapan di kue (opsional)"
                  aria-label="Catatan ucapan di kue"
                />
              </div>
            )}
            <div className="daytake-dialog-actions">
              {selected.product ? (
                <>
                  <button
                    type="button"
                    className="daytake-secondary"
                    onClick={() => handleAddToCart(selected.product!, dialogQty, dialogNote, true)}
                  >
                    <ShoppingBag aria-hidden="true" />
                    Tambah ke Keranjang
                  </button>
                  <a
                    className="veloura-wa-btn"
                    href={dialogWaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle aria-hidden="true" />
                    Pesan via WhatsApp
                  </a>
                </>
              ) : (
                <>
                  <a
                    className="daytake-secondary"
                    href="#katalog"
                    onClick={() => setSelected(null)}
                  >
                    Lihat Katalog
                  </a>
                  <a
                    className="veloura-wa-btn"
                    href={dialogWaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle aria-hidden="true" />
                    Tanya via WhatsApp
                  </a>
                </>
              )}
            </div>
            {addedNotice && selected.product && (
              <div className="daytake-dialog-added" role="status" aria-live="polite">
                {selected.product.name} ({dialogQty}x) ditambahkan ke keranjang ({cartQty} item).{" "}
                <button
                  type="button"
                  style={{ border: 0, background: "transparent", color: "inherit", fontWeight: 800, textDecoration: "underline", padding: 0 }}
                  onClick={() => {
                    setSelected(null);
                    setCartOpen(true);
                  }}
                >
                  Buka Keranjang
                </button>
              </div>
            )}
          </div>
        </PreviewDialog>
      )}

      {showFilm && (
        <PreviewDialog label="Cuplikan Dapur Veloura" onClose={() => setShowFilm(false)}>
          {filmSrc ? (
            <video
              className="daytake-studio-film"
              src={filmSrc}
              poster={editorial.src}
              controls
              autoPlay
              muted
              playsInline
            />
          ) : (
            <p role="status" style={{ padding: "48px 24px", textAlign: "center", color: "var(--muted)" }}>
              Memuat cuplikan...
            </p>
          )}
          <div className="daytake-dialog-info">
            <div className="daytake-dialog-copy">
              <h2>Cuplikan Dapur Veloura.</h2>
              <p>Video pratinjau singkat untuk landing page Veloura Cake.</p>
            </div>
          </div>
        </PreviewDialog>
      )}
      <VelouraCartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onUpdateNote={handleUpdateNote}
        onRemoveItem={handleRemoveItem}
      />

      {toast && (
        <div className="veloura-toast" role="status" aria-live="polite">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast(null)}>
            Tutup
          </button>
        </div>
      )}
    </div>
  );
}
