"use client";

import { useEffect, useState, type CSSProperties } from "react";

const THEMES = [
  {
    name: "Orange",
    primary: "#F97316",
    light: "#FDBA74",
    dark: "#C2410C",
  },
  {
    name: "Green",
    primary: "#22C55E",
    light: "#86EFAC",
    dark: "#15803D",
  },
  {
    name: "Blue",
    primary: "#3B82F6",
    light: "#93C5FD",
    dark: "#1D4ED8",
  },
  {
    name: "Gold",
    primary: "#D4AF37",
    light: "#F5D78E",
    dark: "#B8860B",
  },
];

// Shared palette and animation behavior for public MagangHub pages.
export function useMagangTheme(reduceMotion: boolean): CSSProperties {
  const [themeIndex, setThemeIndex] = useState(0);
  useEffect(() => {
    if (reduceMotion) return;
    const timer = window.setInterval(() => {
      setThemeIndex((previous) => (previous + 1) % THEMES.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [reduceMotion]);
  const currentTheme = THEMES[themeIndex];
  return {
    "--mh-primary": currentTheme.primary,
    "--mh-light": currentTheme.light,
    "--mh-dark": currentTheme.dark,
  } as CSSProperties;
}

export function DynamicThemeStyles() {
  return (
    <style>{`
      /* ========================================
         REGISTER CSS COLOR VARIABLES
      ======================================== */

      @property --mh-primary {
        syntax: "<color>";
        inherits: true;
        initial-value: #F97316;
      }

      @property --mh-light {
        syntax: "<color>";
        inherits: true;
        initial-value: #FDBA74;
      }

      @property --mh-dark {
        syntax: "<color>";
        inherits: true;
        initial-value: #C2410C;
      }

      /* ========================================
         GLOBAL THEME TRANSITION
      ======================================== */

      .magang-theme {
        transition:
          --mh-primary 1200ms ease-in-out,
          --mh-light 1200ms ease-in-out,
          --mh-dark 1200ms ease-in-out;

        --mh-bg: #09090B;
        --mh-card: #141316;
      }

      .magang-theme ::selection {
        background-color: var(--mh-primary);
        color: #09090B;
      }

      .magang-theme :focus-visible {
        outline: 2px solid var(--mh-primary);
        outline-offset: 4px;
      }

      /* ========================================
         TEXT COLORS
      ======================================== */

      .mh-text {
        color: var(--mh-primary);
        transition: color 1200ms ease-in-out;
      }

      .mh-text-light {
        color: var(--mh-light);
        transition: color 1200ms ease-in-out;
      }

      .mh-gradient-text {
        background-image: linear-gradient(
          120deg,
          var(--mh-primary),
          var(--mh-light),
          var(--mh-primary)
        );

        background-size: 200% 200%;
        background-clip: text;
        -webkit-background-clip: text;
        color: transparent;
        -webkit-text-fill-color: transparent;

        animation: mhGradientMove 6s ease-in-out infinite;
      }

      /* ========================================
         BACKGROUND COLORS
      ======================================== */

      .mh-bg-solid {
        background-color: var(--mh-primary);
        transition: background-color 1200ms ease-in-out;
      }

      .mh-bg-soft {
        background-color: color-mix(
          in srgb,
          var(--mh-primary) 10%,
          transparent
        );

        transition: background-color 1200ms ease-in-out;
      }

      .mh-bg-subtle {
        background-color: color-mix(
          in srgb,
          var(--mh-primary) 5%,
          transparent
        );
      }

      .mh-bg-dark {
        background-color: color-mix(
          in srgb,
          var(--mh-dark) 8%,
          transparent
        );
      }

      /* ========================================
         BORDER COLORS
      ======================================== */

      .mh-border {
        border-color: color-mix(
          in srgb,
          var(--mh-primary) 20%,
          transparent
        );

        transition: border-color 1200ms ease-in-out;
      }

      .mh-border-strong {
        border-color: color-mix(
          in srgb,
          var(--mh-primary) 40%,
          transparent
        );

        transition: border-color 1200ms ease-in-out;
      }

      .mh-border-soft {
        border-color: color-mix(
          in srgb,
          var(--mh-primary) 12%,
          transparent
        );

        transition: border-color 1200ms ease-in-out;
      }

      .mh-border-hover:hover {
        border-color: color-mix(
          in srgb,
          var(--mh-primary) 50%,
          transparent
        );
      }

      /* ========================================
         GLOW EFFECTS
      ======================================== */

      .mh-glow {
        box-shadow: 0 0 30px color-mix(
          in srgb,
          var(--mh-primary) 10%,
          transparent
        );

        transition: box-shadow 1200ms ease-in-out;
      }

      .mh-glow-strong {
        box-shadow: 0 0 12px var(--mh-primary);

        transition: box-shadow 1200ms ease-in-out;
      }

      .mh-top-line {
        background-image: linear-gradient(
          90deg,
          transparent,
          var(--mh-light),
          transparent
        );
      }

      /* ========================================
         BUTTONS
      ======================================== */

      .mh-arrow {
        color: var(--mh-primary);
        background-color: var(--mh-card);

        border-color: color-mix(
          in srgb,
          var(--mh-primary) 40%,
          transparent
        );

        transition:
          color 350ms ease,
          background-color 350ms ease,
          border-color 1200ms ease-in-out;
      }

      .mh-arrow:hover {
        background-color: var(--mh-primary);
        color: #09090B;
      }

      .mh-social {
        color: var(--mh-primary);

        border-color: color-mix(
          in srgb,
          var(--mh-primary) 25%,
          transparent
        );

        background-color: color-mix(
          in srgb,
          var(--mh-primary) 6%,
          transparent
        );

        transition:
          color 500ms ease,
          border-color 1200ms ease-in-out,
          background-color 500ms ease;
      }

      .mh-social:hover {
        color: var(--mh-light);

        background-color: color-mix(
          in srgb,
          var(--mh-primary) 15%,
          transparent
        );
      }

      .mh-hover-text:hover {
        color: var(--mh-primary);
      }

      /* ========================================
         HERO BACKGROUND
      ======================================== */

      .mh-hero-glow {
        background-image: radial-gradient(
          ellipse at bottom right,
          color-mix(
            in srgb,
            var(--mh-primary) 12%,
            transparent
          ),
          transparent 65%
        );
      }

      .mh-grid-pattern {
        background-image:
          linear-gradient(
            var(--mh-primary) 1px,
            transparent 1px
          ),
          linear-gradient(
            90deg,
            var(--mh-primary) 1px,
            transparent 1px
          );

        background-size: 50px 50px;
      }

      .mh-placeholder {
        background-image: radial-gradient(
          circle,
          color-mix(
            in srgb,
            var(--mh-primary) 12%,
            transparent
          ),
          #141316
        );
      }

      /* ========================================
         ANIMATED STATISTICAL CHART
      ======================================== */

      .magang-chart-bar {
        opacity: 0.08;

        transform-box: fill-box;
        transform-origin: center bottom;

        animation:
          magangBarGrow 6s ease-in-out infinite;

        transition: fill 1200ms ease-in-out;
      }

      .magang-chart-line {
        stroke-dasharray: 1;
        stroke-dashoffset: 1;
        opacity: 0;

        animation:
          magangLineDraw 8s ease-in-out infinite;

        transition: stroke 1200ms ease-in-out;
      }

      .magang-chart-secondary {
        animation-delay: 1.5s;
      }

      .magang-chart-point {
        opacity: 0;

        transform-box: fill-box;
        transform-origin: center;

        animation:
          magangPointPulse 8s ease-in-out infinite;

        transition: fill 1200ms ease-in-out;
      }

      /* ========================================
         KEYFRAMES
      ======================================== */

      @keyframes mhGradientMove {
        0%, 100% {
          background-position: 0% 50%;
        }

        50% {
          background-position: 100% 50%;
        }
      }

      @keyframes magangBarGrow {
        0%, 100% {
          transform: scaleY(0.15);
          opacity: 0.04;
        }

        35%, 70% {
          transform: scaleY(1);
          opacity: 0.22;
        }
      }

      @keyframes magangLineDraw {
        0% {
          stroke-dashoffset: 1;
          opacity: 0;
        }

        10% {
          opacity: 0.45;
        }

        55%, 80% {
          stroke-dashoffset: 0;
          opacity: 0.45;
        }

        100% {
          stroke-dashoffset: 0;
          opacity: 0;
        }
      }

      @keyframes magangPointPulse {
        0%, 12%, 100% {
          opacity: 0;
          transform: scale(0.5);
        }

        35%, 70% {
          opacity: 0.65;
          transform: scale(1);
        }
      }

      /* ========================================
         REDUCED MOTION ACCESSIBILITY
      ======================================== */

      @media (prefers-reduced-motion: reduce) {
        .magang-theme {
          transition: none;
        }

        .magang-theme * {
          transition-duration: 0s !important;
        }

        .mh-gradient-text {
          animation: none;
        }

        .magang-chart-bar {
          animation: none;
          transform: none;
          opacity: 0.15;
        }

        .magang-chart-line {
          animation: none;
          stroke-dashoffset: 0;
          opacity: 0.4;
        }

        .magang-chart-point {
          animation: none;
          opacity: 0.45;
        }
      }
    `}</style>
  );
}

