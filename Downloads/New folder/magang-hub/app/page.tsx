"use client";

import {
  useEffect,
  useState,
  useRef,
  type CSSProperties,
} from "react";

import {
  motion,
  AnimatePresence,
} from "framer-motion";
import { useReducedMotion } from "./components/use-reduced-motion";

import Image from "next/image";
import Link from "next/link";
import ActivityImage from "./components/activity-image";
import { formatActivityDate, type ActivityData } from "../lib/activity";

import {
  Home,
  UsersRound,
  UserRound,
  LayoutGrid,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Camera,
  GraduationCap,
  BookOpen,
  Network,
  Ellipsis,
  LogIn,
  FolderOpen,
  ExternalLink,
  FileText,
  FileDown,
  Download,
  RotateCcw,
  CheckCircle2,
  Stethoscope,
  CalendarDays,
  Upload,
  Trash2,
} from "lucide-react";

import { FaInstagram } from "react-icons/fa";

// ========================================
// DYNAMIC COLOR THEMES
// ========================================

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

// ========================================
// CONFIGURATION
// ========================================

const THEME_INTERVAL = 5000;
const CAROUSEL_INTERVAL = 3000;

// ========================================
// DATA PESERTA MAGANG
// ========================================

const members = [
  {
    id: 1,
    name: "I Putu Gede Surya Pratama, S.Kom.",
    role: "Asisten Pranata Komputer",
    studyProgram: "Teknologi Informasi",
    university: "Universitas Udayana",
    image: "/member-1.png",
    instagram: "",
  },
  {
    id: 2,
    name: "I Gede Yogananda Adi Baskara, S.Kom.",
    role: "Asisten Pranata Komputer",
    studyProgram: "Informatika",
    university: "Universitas Udayana",
    image: "/member-2.png",
    instagram: "",
  },
  {
    id: 3,
    name: "Ni Luh Putu Astri Purnami, S.E.",
    role: "Asisten Statistisi",
    studyProgram: "Ekonomi",
    university: "Universitas Udayana",
    image: "/member-3.png",
    instagram: "",
  },
  {
    id: 4,
    name: "Enjelina Hutabarat, S.E.",
    role: "Asisten Statistisi",
    studyProgram: "Ekonomi",
    university: "Universitas Sriwijaya",
    image: "/member-4.png",
    instagram: "",
  },
  {
    id: 5,
    name: "Ni Wayan Utari Nopsiani, S.M.",
    role: "Staf Umum",
    studyProgram: "Manajemen",
    university: "Universitas Pendidikan Ganesha",
    image: "/member-5.png",
    instagram: "",
  },
  {
    id: 6,
    name: "Graytamarindi Vista Cahya Pramudita, S.Ap.",
    role: "Staf Umum",
    studyProgram: "Administrasi Publik",
    university: "Universitas Brawijaya",
    image: "/member-6.png",
    instagram: "",
  },
  {
    id: 7,
    name: "Komang Try Oktaviani, S.Ak.",
    role: "Asisten Pengelola Barang dan Jasa",
    studyProgram: "Akuntansi",
    university: "Universitas Pendidikan Ganesha",
    image: "/member-7.png",
    instagram: "",
  },
  {
    id: 8,
    name: "Ni Komang Ririn Wulandari, S.M.",
    role: "Asisten Pengelola Keuangan",
    studyProgram: "Manajemen",
    university: "Universitas Pendidikan Ganesha",
    image: "/member-8.png",
    instagram: "",
  },
];

// ========================================
// BOTTOM NAVIGATION
// ========================================

const navigation = [
  {
    id: "home",
    label: "Home",
    icon: Home,
  },
  {
    id: "team",
    label: "Team",
    icon: UserRound,
  },
  {
    id: "leadership",
    label: "Leader",
    icon: Network,
  },
  {
    id: "activities",
    label: "Kegiatan",
    icon: LayoutGrid,
  },
  { id: "others", label: "Lainnya", icon: Ellipsis },
];

// ========================================
// ANIMATION
// ========================================

const fadeUp = {
  hidden: {
    opacity: 0,
    y: 35,
  },
  visible: {
    opacity: 1,
    y: 0,
  },
};

// ========================================
// DYNAMIC THEME STYLES
// ========================================

function DynamicThemeStyles() {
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

// ========================================
// IMAGE WITH FALLBACK
// ========================================

function ProfileImage({
  src,
  alt,
  type = "profile",
}: {
  src: string;
  alt: string;
  type?: "profile" | "activity" | "team";
}) {
  const [error, setError] = useState(false);

  const PlaceholderIcon =
    type === "profile"
      ? UserRound
      : type === "team"
        ? UsersRound
        : Camera;

  if (error) {
    return (
      <div className="mh-placeholder flex h-full w-full flex-col items-center justify-center gap-4">
        <PlaceholderIcon
          size={60}
          strokeWidth={1}
          className="mh-text opacity-60"
        />

        <span className="font-mono text-xs tracking-widest text-zinc-500">
          IMAGE PLACEHOLDER
        </span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={
        type === "activity"
          ? "(max-width: 768px) 100vw, 400px"
          : "(max-width: 768px) 90vw, 340px"
      }
      onError={() => setError(true)}
      className="object-cover"
    />
  );
}

// ========================================
// TEAM CAROUSEL
// ========================================

function TeamCarousel() {
  const [[active, direction], setSlide] =
    useState([0, 1]);

  const reduceMotion = useReducedMotion();

  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [paused, setPaused] = useState(false);

  const total = members.length;
  const member = members[active];

  // ========================================
  // AUTOMATIC CAROUSEL
  // ========================================

  useEffect(() => {
    if (
      paused ||
      hovered ||
      focused ||
      reduceMotion ||
      total < 2
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      if (!document.hidden) {
        setSlide(([index]) => [
          (index + 1) % total,
          1,
        ]);
      }
    }, CAROUSEL_INTERVAL);

    return () => window.clearInterval(timer);
  }, [
    active,
    paused,
    hovered,
    focused,
    reduceMotion,
    total,
  ]);

  // ========================================
  // CAROUSEL CONTROLS
  // ========================================

  const move = (step: number) => {
    setSlide(([index]) => [
      (index + step + total) % total,
      step,
    ]);
  };

  const select = (index: number) => {
    setSlide(([current]) => [
      index,
      index >= current ? 1 : -1,
    ]);
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Profil peserta magang"
      className="mx-auto max-w-5xl"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (
          !event.currentTarget.contains(
            event.relatedTarget
          )
        ) {
          setFocused(false);
        }
      }}
      onKeyDown={(event) => {
        if (
          event.key === "ArrowLeft" ||
          event.key === "ArrowRight"
        ) {
          event.preventDefault();

          move(
            event.key === "ArrowLeft" ? -1 : 1
          );
        }
      }}
    >
      <div className="relative flex items-center justify-center gap-3 sm:gap-6">
        {/* ========================================
            SIDE PROFILE CARDS
        ======================================== */}

        {[-1, 1].map((step) => {
          const neighbor =
            members[(active + step + total) % total];

          return (
            <button
              key={step}
              type="button"
              onClick={() => move(step)}
              aria-label={`Lihat profil ${neighbor.name}`}
              className={`mh-border mh-border-hover absolute top-1/2 hidden w-[23%] -translate-y-1/2 overflow-hidden rounded-2xl border bg-[#141316] opacity-40 transition-opacity duration-300 hover:opacity-80 md:block ${
                step < 0 ? "left-0" : "right-0"
              }`}
            >
              <div className="relative aspect-[3/4] overflow-hidden">
                <ProfileImage
                  key={neighbor.id}
                  src={neighbor.image}
                  alt={neighbor.name}
                />
              </div>

              <div className="p-4 text-center">
                <p className="font-semibold text-white">
                  {neighbor.name}
                </p>

                <p className="mh-text mt-1 text-xs uppercase">
                  {neighbor.role}
                </p>

                <p className="mt-1 text-xs text-zinc-400">
                  {neighbor.university}
                </p>
              </div>
            </button>
          );
        })}

        {/* ========================================
            PREVIOUS BUTTON
        ======================================== */}

        <button
          type="button"
          onClick={() => move(-1)}
          aria-label="Profil sebelumnya"
          className="mh-arrow absolute left-0 top-1/2 z-30 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border shadow-lg md:left-[24%]"
        >
          <ChevronLeft size={24} />
        </button>

        {/* ========================================
            MAIN PROFILE CARD
        ======================================== */}

        <div className="relative z-20 w-full max-w-[340px] overflow-hidden px-1 py-4 md:w-[40%]">
          <AnimatePresence
            initial={false}
            mode="wait"
            custom={direction}
          >
            <motion.article
              key={member.id}
              custom={direction}
              variants={{
                enter: (dir: number) => ({
                  x: reduceMotion ? 0 : dir * 75,
                  opacity: 0,
                  scale: reduceMotion ? 1 : 0.94,
                }),

                center: {
                  x: 0,
                  opacity: 1,
                  scale: 1,
                },

                exit: (dir: number) => ({
                  x: reduceMotion ? 0 : -dir * 75,
                  opacity: 0,
                  scale: reduceMotion ? 1 : 0.94,
                }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                duration: reduceMotion ? 0 : 0.28,
                ease: "easeInOut",
              }}
              role="group"
              aria-roledescription="slide"
              aria-label={`${active + 1} dari ${total}`}
              className="mh-border-strong mh-glow relative overflow-hidden rounded-3xl border bg-[#141316]"
            >
              {/* TOP COLOR DECORATION */}

              <div className="mh-top-line pointer-events-none absolute inset-x-0 top-0 h-px" />

              {/* DYNAMIC AMBIENT GLOW */}

              <div className="mh-bg-soft pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full blur-[80px]" />

              {/* PROFILE IMAGE */}

              <div className="mh-border relative mx-auto mt-3 aspect-[3/4] w-[calc(100%_-_24px)] max-w-[216px] overflow-hidden rounded-xl border">
                <ProfileImage
                  src={member.image}
                  alt={member.name}
                />
              </div>

              {/* PROFILE INFORMATION */}

              <div className="relative px-4 pb-5 pt-3 text-center sm:px-5">
                <h3 className="text-xl font-bold text-white sm:text-2xl">
                  {member.name}
                </h3>

                <p className="mh-text mt-2 text-xs font-semibold uppercase tracking-wider">
                  {member.role}
                </p>

                <div className="mt-4 space-y-3 text-left text-sm text-zinc-300">
                  {/* STUDY PROGRAM */}

                  <div className="flex items-start gap-2.5">
                    <BookOpen
                      size={16}
                      className="mh-text mt-0.5 shrink-0"
                    />

                    <div className="min-w-0">
                      <p className="text-[11px] text-zinc-500">
                        Program Studi
                      </p>

                      <p className="break-words">
                        {member.studyProgram}
                      </p>
                    </div>
                  </div>

                  {/* UNIVERSITY */}

                  <div className="flex items-start gap-2.5">
                    <GraduationCap
                      size={17}
                      className="mh-text mt-0.5 shrink-0"
                    />

                    <div className="min-w-0">
                      <p className="text-[11px] text-zinc-500">
                        Universitas
                      </p>

                      <p className="break-words">
                        {member.university}
                      </p>
                    </div>
                  </div>
                </div>

                {/* INSTAGRAM */}

                <div className="mh-border-soft mt-4 border-t pt-3">
                  {member.instagram ? (
                    <a
                      href={member.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mh-social inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold"
                    >
                      <FaInstagram size={17} />

                      Instagram
                    </a>
                  ) : (
                    <span
                      title="Instagram belum ditambahkan"
                      className="inline-flex items-center gap-2 text-xs text-zinc-500"
                    >
                      <FaInstagram
                        size={17}
                        className="mh-text opacity-50"
                      />

                      Instagram
                    </span>
                  )}
                </div>
              </div>
            </motion.article>
          </AnimatePresence>
        </div>

        {/* ========================================
            NEXT BUTTON
        ======================================== */}

        <button
          type="button"
          onClick={() => move(1)}
          aria-label="Profil berikutnya"
          className="mh-arrow absolute right-0 top-1/2 z-30 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border shadow-lg md:right-[24%]"
        >
          <ChevronRight size={24} />
        </button>
      </div>

      {/* ========================================
          CAROUSEL INDICATORS
      ======================================== */}

      <div className="mt-5 flex flex-wrap items-center justify-center gap-1 sm:gap-3">
        {members.map((item, index) => (
          <button
            key={item.id}
            type="button"
            onClick={() => select(index)}
            aria-label={`Tampilkan ${item.name}`}
            aria-current={
              active === index ? "true" : undefined
            }
            className="flex h-8 items-center justify-center px-1"
          >
            <span
              className={`h-2 rounded-full transition-[width] duration-300 ${
                active === index
                  ? "mh-bg-solid mh-glow-strong w-8"
                  : "w-2 bg-zinc-700 hover:bg-zinc-500"
              }`}
            />
          </button>
        ))}
      </div>

      {/* ========================================
          CAROUSEL COUNTER
      ======================================== */}

      <div className="mt-1 flex items-center justify-center gap-3">
        <p
          aria-live={paused || focused ? "polite" : "off"}
          className="font-mono text-xs tracking-widest text-zinc-400"
        >
          <span className="mh-text">
            {String(active + 1).padStart(2, "0")}
          </span>

          {" / "}

          {String(total).padStart(2, "0")}
        </p>

        {!reduceMotion && (
          <button
            type="button"
            onClick={() =>
              setPaused((value) => !value)
            }
            aria-label={
              paused
                ? "Jalankan autoplay"
                : "Jeda autoplay"
            }
            className="mh-hover-text rounded-full p-2 text-zinc-400 transition-colors"
          >
            {paused ? (
              <Play size={15} />
            ) : (
              <Pause size={15} />
            )}
          </button>
        )}
      </div>
    </div>
  );
}

// ========================================
// ANIMATED STATISTICAL HERO BACKGROUND
// ========================================

function HeroChartBackground() {
  // Grafik dekoratif, bukan data statistik resmi.

  const bars = [
    140, 210, 170, 280,
    240, 330, 285, 370,
    310, 415, 370, 485,
    440, 520, 475, 570,
  ];

  const points = [
    [100, 460],
    [220, 490],
    [340, 365],
    [460, 410],
    [580, 300],
    [700, 350],
    [820, 230],
    [940, 280],
    [1060, 150],
    [1180, 205],
    [1300, 95],
  ];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* DYNAMIC HERO GLOW */}

      <div className="mh-hero-glow absolute inset-0" />

      {/* STATISTICAL CHART */}

      <svg
        viewBox="0 0 1440 650"
        preserveAspectRatio="none"
        focusable="false"
        className="absolute bottom-0 left-0 h-[75%] w-full md:h-[85%]"
      >
        {/* DYNAMIC GRADIENT */}

        <defs>
          <linearGradient
            id="mh-bar-gradient"
            x1="0%"
            y1="0%"
            x2="0%"
            y2="100%"
          >
            <stop
              offset="0%"
              stopColor="var(--mh-light)"
            />

            <stop
              offset="100%"
              stopColor="var(--mh-dark)"
            />
          </linearGradient>
        </defs>

        {/* BAR CHART */}

        {bars.map((height, index) => (
          <rect
            key={index}
            x={20 + index * 90}
            y={650 - height}
            width={55}
            height={height}
            rx={5}
            fill={
              index % 2
                ? "var(--mh-primary)"
                : "url(#mh-bar-gradient)"
            }
            className="magang-chart-bar"
            style={{
              animationDelay: `${index * 0.25}s`,
            }}
          />
        ))}

        {/* PRIMARY LINE */}

        <path
          className="magang-chart-line"
          pathLength="1"
          fill="none"
          stroke="var(--mh-primary)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          d="M -30 530 L 100 460 L 220 490 L 340 365 L 460 410 L 580 300 L 700 350 L 820 230 L 940 280 L 1060 150 L 1180 205 L 1300 95 L 1470 35"
        />

        {/* SECONDARY LINE */}

        <path
          className="magang-chart-line magang-chart-secondary"
          pathLength="1"
          fill="none"
          stroke="var(--mh-light)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          d="M -30 590 L 100 550 L 220 575 L 340 480 L 460 525 L 580 440 L 700 475 L 820 360 L 940 400 L 1060 285 L 1180 330 L 1300 210 L 1470 155"
        />

        {/* CHART POINTS */}

        {points.map(([x, y], index) => (
          <circle
            key={index}
            cx={x}
            cy={y}
            r={5}
            fill="var(--mh-light)"
            className="magang-chart-point"
            style={{
              animationDelay: `${(index + 1) * 0.2}s`,
            }}
          />
        ))}
      </svg>

      {/* DARK OVERLAY */}

      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(9,9,11,0.80)_0%,rgba(9,9,11,0.30)_55%,transparent_95%)]" />

      {/* BOTTOM FADE */}

      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#09090B] to-transparent" />
    </div>
  );
}

// ========================================
// LEADERSHIP — PERIODE 1–4
// ========================================

const leadershipPeriods = [
  {
    // Susunan sementara; Wakil dan koordinator dapat disesuaikan.
    period: 2,
    chair: { memberId: 3, name: "Astri", position: "Ketua" },
    vice: { memberId: 6, name: "Gray", position: "Wakil Ketua" },
    coordinators: [
      { memberId: 7, name: "Okta", position: "Koordinator Keuangan" },
      { memberId: 1, name: "Surya", position: "Koordinator Olahraga" },
      { memberId: 8, name: "Ririn", position: "Koordinator Administrasi" },
      { memberId: 5, name: "Utari", position: "Koordinator Humas dan Komunikasi" },
      { memberId: 4, name: "Enjel", position: "Koordinator Pariwisata Rekreasi" },
      { memberId: 2, name: "Yogananda", position: "Koordinator Sarana dan Prasarana" },
    ],
  },
  {
    period: 3,
    chair: { memberId: 4, name: "Enjel", position: "Ketua" },
    vice: { memberId: 1, name: "Surya", position: "Wakil Ketua" },
    coordinators: [
      { memberId: 8, name: "Ririn", position: "Koordinator Keuangan" },
      { memberId: 2, name: "Yoga", position: "Koordinator Olahraga" },
      { memberId: 6, name: "Gray", position: "Koordinator Administrasi" },
      { memberId: 3, name: "Astri", position: "Koordinator Humas dan Komunikasi" },
      { memberId: 5, name: "Utari", position: "Koordinator Pariwisata Rekreasi" },
      { memberId: 7, name: "Okta", position: "Koordinator Sarana dan Prasarana" },
    ],
  },
  {
    period: 4,
    chair: { memberId: 5, name: "Utari", position: "Presiden" },
    vice: { memberId: 2, name: "Yogananda", position: "Wakil Presiden" },
    coordinators: [
      { memberId: 6, name: "Gray", position: "Koordinator Keuangan" },
      { memberId: 3, name: "Astri", position: "Koordinator Olahraga" },
      { memberId: 1, name: "Surya", position: "Koordinator Humas dan Komunikasi" },
      { memberId: 4, name: "Enjel", position: "Koordinator Administrasi" },
      { memberId: 8, name: "Ririn", position: "Koordinator Sarana dan Prasarana" },
      { memberId: 7, name: "Okta", position: "Koordinator Pariwisata Rekreasi" },
    ],
  },
];

type LeadershipPerson = (typeof leadershipPeriods)[number]["chair"];

function LeadershipCard({ person }: {
  person: LeadershipPerson;
}) {
  const member = members.find((item) => item.id === person.memberId);
  const [imageError, setImageError] = useState(false);

  return (
    <article className="mh-border mh-border-hover relative mx-auto flex h-full w-full max-w-[176px] min-w-0 flex-col items-center rounded-2xl border bg-[#141316] p-3 text-center">
      <div aria-hidden="true" className="mh-top-line absolute inset-x-4 top-0 h-px" />
      <div className="mh-border mh-bg-subtle relative mx-auto aspect-[3/4] w-full max-w-[140px] overflow-hidden rounded-lg border">
        {member && !imageError ? (
          <Image src={member.image} alt={member.name} fill sizes="170px" onError={() => setImageError(true)} className="object-contain p-1" />
        ) : (
          <div className="mh-text flex h-full w-full flex-col items-center justify-center gap-2">
            <UserRound size={32} strokeWidth={1.3} />
            <span className="text-[10px] text-zinc-400">Foto belum tersedia</span>
          </div>
        )}
      </div>
      <h3 className="mt-3 text-lg font-bold text-white">{person.name}</h3>
      <p className="mh-text-light mt-1 min-h-[54px] text-xs font-semibold leading-relaxed break-words">{person.position}</p>
    </article>
  );
}

function LeadershipSection() {
  const [period, setPeriod] = useState(4);
  const reduceMotion = useReducedMotion();
  const current = leadershipPeriods.find((item) => item.period === period);

  return (
    <section id="leadership" aria-labelledby="leadership-title" className="relative z-10 mx-auto max-w-7xl scroll-mt-24 px-6 py-24 lg:px-10">
      <div aria-hidden="true" className="mh-bg-soft pointer-events-none absolute left-1/2 top-1/2 h-[450px] w-[450px] max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full blur-[150px]" />
      <motion.div variants={fadeUp} initial={reduceMotion ? false : "hidden"} whileInView="visible" viewport={{ once: true }} transition={{ duration: reduceMotion ? 0 : 0.6 }} className="relative mb-10 text-center">
        <p className="mh-text mb-4 font-mono text-xs uppercase tracking-[0.25em]">Organizational Structure</p>
        <h2 id="leadership-title" className="text-4xl font-bold tracking-tight text-white md:text-5xl">Kepemimpinan<span className="mh-gradient-text">.</span></h2>
        <p className="mt-4 text-sm leading-relaxed text-zinc-400 md:text-base">Struktur kepengurusan MagangHub BPS Kabupaten Karangasem.</p>
        <div role="group" aria-label="Pilih periode kepemimpinan" className="mh-border mx-auto mt-7 inline-flex max-w-full flex-wrap justify-center gap-1 rounded-xl border bg-[#141316] p-1.5">
          {[1, 2, 3, 4].map((item) => (
            <button key={item} type="button" onClick={() => setPeriod(item)} aria-pressed={period === item} className={`rounded-lg border px-3 py-2 text-xs font-medium sm:px-5 sm:text-sm ${period === item ? "mh-border mh-bg-soft mh-text-light" : "mh-hover-text border-transparent text-zinc-400"}`}>
              Periode {item}
            </button>
          ))}
        </div>
      </motion.div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={period} initial={{ opacity: reduceMotion ? 1 : 0, y: reduceMotion ? 0 : 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: reduceMotion ? 1 : 0 }} transition={{ duration: reduceMotion ? 0 : 0.3 }} className="relative">
          {current ? (
            <div aria-label={`Bagan kepemimpinan periode ${period}`} className="mx-auto max-w-[1128px]">
              <p className="mh-text mb-8 text-center font-mono text-xs uppercase tracking-[0.2em]">Periode {period}</p>
              {period === 2 && (
                <p className="mb-5 -mt-5 text-center text-xs text-zinc-400">Susunan sementara</p>
              )}
              {/* Ketua / Presiden */}
              <div className="mx-auto w-full max-w-[176px] xl:w-[calc((100%_-_72px)/6)]"><LeadershipCard person={current.chair} /></div>
              <div aria-hidden="true" className="mh-bg-solid mx-auto h-8 w-px opacity-60" />
              {/* Wakil Ketua / Wakil Presiden */}
              <div className="mx-auto w-full max-w-[176px] xl:w-[calc((100%_-_72px)/6)]"><LeadershipCard person={current.vice} /></div>
              <div aria-hidden="true" className="mh-bg-solid mx-auto h-8 w-px opacity-60" />
              {/* Semua koordinator berada pada level yang sama.
                  Mobile: satu batang vertikal dengan enam cabang.
                  Desktop: satu garis horizontal dengan enam cabang. */}
              <div className="relative mx-auto w-full max-w-[204px] xl:max-w-none">
                <div aria-hidden="true" className="mh-bg-solid absolute left-[8.333333%] right-[8.333333%] top-0 hidden h-px opacity-60 xl:block" />
                <div aria-hidden="true" className="mh-bg-solid absolute left-0 right-1/2 top-0 h-px opacity-60 xl:hidden" />
                <ul className="grid list-none grid-cols-1 gap-4 pl-7 xl:grid-cols-6 xl:gap-0 xl:pl-0">
                  {current.coordinators.map((person, index) => (
                    <li key={person.memberId} className="relative flex min-w-0 flex-col xl:px-1.5 xl:pt-8">
                      <div aria-hidden="true" className={`mh-bg-solid absolute left-[-28px] top-0 w-px opacity-60 xl:hidden ${index === current.coordinators.length - 1 ? "bottom-1/2" : "-bottom-4"}`} />
                      <div aria-hidden="true" className="mh-bg-solid absolute left-[-28px] top-1/2 h-px w-7 opacity-60 xl:left-1/2 xl:top-0 xl:h-8 xl:w-px" />
                      <LeadershipCard person={person} />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="mh-border mx-auto max-w-xl rounded-2xl border bg-[#141316] px-6 py-14 text-center">
              <UsersRound size={36} className="mh-text mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white">Periode {period}</h3>
              <p className="mt-2 text-sm text-zinc-400">Data kepemimpinan periode ini belum tersedia.</p>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}

// ========================================
// KEGIATAN MAGANGHUB
// ========================================

async function fetchActivityPage(cursor?: ActivityData, signal?: AbortSignal) {
  const query = cursor
    ? `?beforeDate=${encodeURIComponent(cursor.date)}&beforeId=${cursor.id}`
    : "";
  const response = await fetch(`/api/activities${query}`, { cache: "no-store", signal });
  const data = await response.json().catch(() => null);
  if (!response.ok || !Array.isArray(data?.activities)) {
    throw new Error(data?.message || "Gagal memuat kegiatan.");
  }
  return { rows: data.activities as ActivityData[], hasMore: data.hasMore === true };
}

function ActivitiesSection() {
  const reduceMotion = useReducedMotion();
  const [activities, setActivities] = useState<ActivityData[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const requestInProgress = useRef(false);

  async function loadActivities(cursor?: ActivityData) {
    if (requestInProgress.current) return;
    requestInProgress.current = true;
    setLoading(true);
    setError("");
    try {
      const data = await fetchActivityPage(cursor);
      setActivities((previous) => !cursor
        ? data.rows
        : [...previous, ...data.rows.filter((item) => !previous.some((old) => old.id === item.id))]);
      setHasMore(data.hasMore);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat kegiatan.");
    } finally {
      requestInProgress.current = false;
      setLoading(false);
    }
  }

  useEffect(() => {
    // Fetch once on entry and cancel a pending request when this section unmounts.
    const controller = new AbortController();
    fetchActivityPage(undefined, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setActivities(data.rows);
        setHasMore(data.hasMore);
        setLoading(false);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : "Gagal memuat kegiatan.");
        setLoading(false);
      });
    return () => controller.abort();
  }, []);

  return (
    <section id="activities" aria-labelledby="activities-title" className="relative z-10 mx-auto max-w-7xl scroll-mt-24 px-6 py-24 lg:px-10">
      <motion.div variants={fadeUp} initial={reduceMotion ? false : "hidden"} whileInView="visible" viewport={{ once: true }} transition={{ duration: reduceMotion ? 0 : 0.6 }} className="mb-10 text-center">
        <h2 id="activities-title" className="text-4xl font-bold tracking-tight text-white md:text-5xl">Kegiatan <span className="mh-gradient-text">MagangHub.</span></h2>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-zinc-400 md:text-base">Dokumentasi kegiatan, pengalaman belajar, dan kebersamaan selama program magang di BPS Kabupaten Karangasem.</p>
      </motion.div>

      {activities.length === 0 && loading && (
        <div role="status" className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className={`mh-border overflow-hidden rounded-2xl border bg-[#141316] ${index === 0 ? "md:col-span-2" : ""}`}>
              <div className="h-40 animate-pulse bg-white/5 motion-reduce:animate-none" />
              <div className="space-y-3 p-6">
                <div className="h-3 w-24 animate-pulse rounded bg-white/10 motion-reduce:animate-none" />
                <div className="h-5 w-2/3 animate-pulse rounded bg-white/10 motion-reduce:animate-none" />
                <div className="h-3 w-full animate-pulse rounded bg-white/5 motion-reduce:animate-none" />
              </div>
            </div>
          ))}
          <span className="sr-only">Memuat kegiatan...</span>
        </div>
      )}

      {activities.length === 0 && !loading && !error && (
        <div className="mh-border rounded-2xl border bg-[#141316] px-6 py-14 text-center">
          <CalendarDays size={38} className="mh-text mx-auto mb-4" strokeWidth={1.5} />
          <h3 className="text-lg font-semibold text-white">Belum ada kegiatan</h3>
          <p className="mt-2 text-sm text-zinc-400">Kegiatan terbaru akan ditampilkan di sini.</p>
        </div>
      )}

      <motion.div layout={!reduceMotion} className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <AnimatePresence initial={false}>
          {activities.map((activity, index) => (
            <motion.article key={activity.id} layout={!reduceMotion} initial={{ opacity: reduceMotion ? 1 : 0, y: reduceMotion ? 0 : 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: reduceMotion ? 1 : 0 }} transition={{ duration: reduceMotion ? 0 : 0.3 }} className={`mh-border mh-border-hover group relative overflow-hidden rounded-2xl border bg-[#141316] ${index === 0 && activities.length > 1 ? "md:col-span-2 md:grid md:grid-cols-[1.3fr_1fr]" : ""}`}>
              <Link href={`/kegiatan/${activity.id}`} className="relative block aspect-video overflow-hidden bg-[#09090B]" aria-label={`Baca ${activity.title}`}>
                <div className="relative h-full w-full transition-transform duration-700 group-hover:scale-105 motion-reduce:transform-none">
                  <ActivityImage key={activity.image} src={activity.image} alt={activity.title} />
                </div>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
              </Link>
              <div className="flex min-w-0 flex-col justify-center p-5 sm:p-7">
                <div className="mh-text-light mb-3 flex items-center gap-2 text-xs font-medium">
                  <CalendarDays size={15} />
                  <time dateTime={activity.date}>{formatActivityDate(activity.date)}</time>
                </div>
                <Link href={`/kegiatan/${activity.id}`} className="mh-hover-text text-xl font-bold leading-snug text-white transition-colors sm:text-2xl">{activity.title}</Link>
                <p className="mt-3 line-clamp-3 text-sm leading-7 text-zinc-400">{activity.description}</p>
                <Link href={`/kegiatan/${activity.id}`} className="mh-text mt-5 inline-flex w-fit items-center gap-2 text-sm font-semibold hover:underline">
                  Lihat detail <ChevronRight size={16} />
                </Link>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </motion.div>

      {error && (
        <div role="alert" className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-center text-sm text-red-300">
          {error}
          <button type="button" onClick={() => void loadActivities(activities[activities.length - 1])} disabled={loading} className="ml-3 font-semibold underline disabled:opacity-50">Coba lagi</button>
        </div>
      )}

      {hasMore && (
        <div className="mt-8 text-center">
          <button type="button" disabled={loading} onClick={() => void loadActivities(activities[activities.length - 1])} className="mh-border mh-bg-soft mh-text-light inline-flex items-center gap-2 rounded-xl border px-6 py-3 text-sm font-semibold transition hover:brightness-125 disabled:cursor-wait disabled:opacity-50">
            {loading ? "Memuat..." : "Lihat lebih banyak"} <ChevronRight size={17} />
          </button>
        </div>
      )}
    </section>
  );
}

// ========================================
// MAIN PAGE
// ========================================

// ========================================
// KALENDER MAGANG — PERIODE 1–6
// ========================================

// Asumsi jadwal: tanggal 21 sampai tanggal 20 bulan berikutnya.
// Periode 3 mengikuti contoh; sesuaikan periode lain jika jadwal resmi berbeda.
const calendarPeriods = Array.from({ length: 6 }, (_, index) => ({
  period: index + 1,
  start: new Date(Date.UTC(2026, 8 + index, 21)),
  end: new Date(Date.UTC(2026, 9 + index, 20)),
}));

const calendarDateFormat = new Intl.DateTimeFormat("id-ID", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
});

function CalendarSection() {
  const [periodIndex, setPeriodIndex] = useState(2);
  const [today, setToday] = useState("");
  const reduceMotion = useReducedMotion();
  const current = calendarPeriods[periodIndex];
  const dayNames = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

  useEffect(() => {
    const updateToday = () => {
      const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Makassar", year: "numeric", month: "2-digit", day: "2-digit",
      }).formatToParts(new Date());
      const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
      setToday(`${get("year")}-${get("month")}-${get("day")}`);
    };
    updateToday();
    const timer = window.setInterval(updateToday, 60000);
    return () => window.clearInterval(timer);
  }, []);

  const days: (Date | null)[] = Array.from(
    { length: (current.start.getUTCDay() + 6) % 7 }, () => null
  );
  for (const date = new Date(current.start); date <= current.end; date.setUTCDate(date.getUTCDate() + 1)) {
    days.push(new Date(date));
  }
  while (days.length % 7 !== 0) days.push(null);

  return (
    <section id="calendar" aria-labelledby="calendar-title" className="relative z-10 mx-auto max-w-5xl scroll-mt-24 px-4 py-24 sm:px-6 lg:px-10">
      <motion.div variants={fadeUp} initial={reduceMotion ? false : "hidden"} whileInView="visible" viewport={{ once: true }} transition={{ duration: reduceMotion ? 0 : 0.6 }} className="mb-10 text-center">
        <h2 id="calendar-title" className="text-4xl font-bold tracking-tight text-white md:text-5xl">Kalender <span className="mh-gradient-text">Magang.</span></h2>
        <p className="mt-4 text-sm text-zinc-400 md:text-base">Jadwal periode MagangHub BPS Kabupaten Karangasem.</p>
      </motion.div>
      <div className="mh-border mh-glow overflow-hidden rounded-2xl border bg-[#141316] p-3 sm:p-6">
        <div className="mh-border mb-4 flex items-center justify-between gap-2 rounded-xl border bg-[#09090B] p-2 sm:p-4">
          <button type="button" aria-label="Periode sebelumnya" disabled={periodIndex === 0} onClick={() => setPeriodIndex((i) => Math.max(0, i - 1))} className="mh-arrow flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border disabled:cursor-not-allowed disabled:opacity-25"><ChevronLeft size={21} /></button>
          <div className="min-w-0 text-center" aria-live="polite">
            <h3 className="text-lg font-bold text-white sm:text-xl">Periode {current.period}</h3>
            <p className="mh-text-light mt-1 text-[11px] font-medium sm:text-sm">{calendarDateFormat.format(current.start)} – {calendarDateFormat.format(current.end)}</p>
          </div>
          <button type="button" aria-label="Periode berikutnya" disabled={periodIndex === calendarPeriods.length - 1} onClick={() => setPeriodIndex((i) => Math.min(calendarPeriods.length - 1, i + 1))} className="mh-arrow flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border disabled:cursor-not-allowed disabled:opacity-25"><ChevronRight size={21} /></button>
        </div>
        <div role="group" aria-label="Pilih periode kalender" className="mb-5 grid grid-cols-6 gap-1 sm:gap-2">
          {calendarPeriods.map((item, index) => (
            <button key={item.period} type="button" aria-label={`Periode ${item.period}`} aria-pressed={periodIndex === index} onClick={() => setPeriodIndex(index)} className={`min-w-0 rounded-lg border py-2 text-xs font-semibold sm:text-sm ${periodIndex === index ? "mh-border-strong mh-bg-soft mh-text-light" : "mh-border-soft mh-hover-text text-zinc-400"}`}><span className="hidden sm:inline">Periode </span>{item.period}</button>
          ))}
        </div>
        <div className="mh-border overflow-hidden rounded-xl border">
          <table className="w-full table-fixed border-collapse text-center" aria-label={`Kalender periode ${current.period}`}>
            <thead className="bg-[#1C1C20]"><tr>{dayNames.map((day, index) => <th key={day} scope="col" className={`py-3 text-xs font-semibold sm:text-sm ${index >= 5 ? "text-zinc-500" : "text-zinc-300"}`}>{day}</th>)}</tr></thead>
            <tbody>
              {Array.from({ length: days.length / 7 }, (_, week) => (
                <tr key={week}>
                  {days.slice(week * 7, week * 7 + 7).map((date, index) => {
                    const weekend = index >= 5;
                    const isToday = date?.toISOString().slice(0, 10) === today;
                    return (
                      <td key={index} className={`h-12 border-t border-r border-white/10 last:border-r-0 sm:h-16 ${!date ? "bg-[#101012]" : weekend ? "bg-white/[0.045]" : "bg-[#141316]"}`}>
                        {date && <time dateTime={date.toISOString().slice(0, 10)} aria-current={isToday ? "date" : undefined} className={`mx-auto flex h-8 w-8 items-center justify-center rounded-lg text-sm sm:h-10 sm:w-10 sm:text-base ${isToday ? "mh-border-strong mh-bg-soft mh-text-light border font-bold" : weekend ? "text-zinc-500" : "text-white"}`} title={calendarDateFormat.format(date)}>{date.getUTCDate()}</time>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-zinc-400">
          <span className="flex items-center gap-2"><span className="mh-border-strong mh-bg-soft h-3 w-3 rounded border" /> Hari ini</span>
          <span className="flex items-center gap-2"><span className="h-3 w-3 rounded border border-white/10 bg-white/10" /> Sabtu & Minggu</span>
        </div>
      </div>
    </section>
  );
}

// ========================================
// DOKUMENTASI MAGANGHUB — AKSES GOOGLE DRIVE
// ========================================

// Masukkan link folder Google Drive di sini. Akses mengikuti izin berbagi Drive.
const DOCUMENTATION_DRIVE_URL: string = "https://drive.google.com/drive/folders/1H6TFn7v2pIyZAVXFAVzUmxOQ8OqPFtiI";
const LOGIN_ROUTE = "/login";

function DocumentationSection() {
  const reduceMotion = useReducedMotion();
  const driveUrl = DOCUMENTATION_DRIVE_URL.trim();

  return (
    <section id="documentation" aria-labelledby="documentation-title" className="relative z-10 mx-auto max-w-5xl scroll-mt-24 px-4 py-24 sm:px-6">
      <motion.div variants={fadeUp} initial={reduceMotion ? false : "hidden"} whileInView="visible" viewport={{ once: true }} transition={{ duration: reduceMotion ? 0 : 0.6 }} className="mb-10 text-center">
        <h2 id="documentation-title" className="text-4xl font-bold tracking-tight text-white md:text-5xl">Dokumentasi <span className="mh-gradient-text">MagangHub.</span></h2>
        <p className="mt-4 text-sm text-zinc-400 md:text-base">Akses kumpulan foto, video, dan dokumen kegiatan MagangHub BPS Kabupaten Karangasem.</p>
      </motion.div>

      <article className="mh-border mh-glow relative flex flex-col items-center gap-5 overflow-hidden rounded-2xl border bg-[#141316] p-6 text-center sm:flex-row sm:gap-6 sm:p-8 sm:text-left">
        <div className="mh-top-line absolute inset-x-5 top-0 h-px" aria-hidden="true" />
        <div className="mh-bg-soft mh-text mh-border flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border">
          <FolderOpen size={32} aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-xl font-bold text-white">Folder Dokumentasi</h3>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">Lihat arsip kegiatan melalui Google Drive.</p>
          {!driveUrl && <p className="mt-1 text-xs text-zinc-500">Tautan Google Drive belum tersedia.</p>}
        </div>
        {driveUrl ? (
          <a href={driveUrl} target="_blank" rel="noopener noreferrer" className="mh-social flex w-full shrink-0 items-center justify-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold sm:w-auto">
            Buka Google Drive <ExternalLink size={16} aria-hidden="true" />
          </a>
        ) : (
          <button type="button" disabled className="mh-border flex w-full shrink-0 cursor-not-allowed items-center justify-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold text-zinc-500 sm:w-auto">
            Buka Google Drive <ExternalLink size={16} aria-hidden="true" />
          </button>
        )}
      </article>
    </section>
  );
}


// ========================================
// TEMPLATE SURAT IZIN — DOCX DAN PDF
// Install: npm install docx pdf-lib
// ========================================

const LEAVE_TITLE = "SURAT PERMOHONAN IZIN";
const LEAVE_PROGRAM = "MagangHub Kementerian Ketenagakerjaan Batch II";
const LEAVE_RECIPIENT = [
  "Yth. Mentor Program MagangHub",
  "Badan Pusat Statistik Kabupaten Karangasem",
  "di tempat",
];
const LEAVE_CLOSING = "Demikian surat permohonan izin ini saya sampaikan. Atas perhatian dan pengertian Bapak/Ibu, saya mengucapkan terima kasih.";

const leaveTypes = [
  { id: "sakit", label: "Izin Sakit", description: "Kondisi kesehatan", icon: Stethoscope },
  { id: "kegiatan", label: "Izin Kegiatan", description: "Mengikuti suatu kegiatan", icon: CalendarDays },
  { id: "khusus", label: "Izin Khusus", description: "Keperluan pribadi lainnya", icon: FileText },
] as const;

type LeaveType = (typeof leaveTypes)[number]["id"];
type LeaveForm = {
  type: LeaveType;
  memberId: string;
  name: string;
  position: string;
  city: string;
  letterDate: string;
  startDate: string;
  endDate: string;
  activityReason: string;
  reason: string;
};
// Foto tanda tangan diproses di perangkat pengguna, tanpa upload ke server.
type LeaveSignature = {
  name: string;
  dataUrl: string;
  bytes: Uint8Array;
  width: number;
  height: number;
};

const LEAVE_SIGNATURE_MAX_BYTES = 5 * 1024 * 1024;
const LEAVE_SIGNATURE_WIDTH_PT = 198;
const LEAVE_SIGNATURE_HEIGHT_PT = 72;
const LEAVE_SIGNATURE_SPACE_PT = 84;
const LEAVE_UNSIGNED_SIGNATURE_SPACE_PT = 58;

function fitLeaveSignature(signature: Pick<LeaveSignature, "width" | "height">) {
  const scale = Math.min(
    LEAVE_SIGNATURE_WIDTH_PT / signature.width,
    LEAVE_SIGNATURE_HEIGHT_PT / signature.height,
  );
  return { width: signature.width * scale, height: signature.height * scale };
}

async function readLeaveSignature(file: File): Promise<LeaveSignature> {
  if (!file.size || file.size > LEAVE_SIGNATURE_MAX_BYTES) {
    throw new Error("Ukuran gambar harus lebih dari 0 dan maksimal 5 MB.");
  }
  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const png = [137, 80, 78, 71, 13, 10, 26, 10].every((byte, i) => header[i] === byte);
  const jpeg = header[0] === 255 && header[1] === 216 && header[2] === 255;
  if (!png && !jpeg) throw new Error("Pilih gambar tanda tangan dalam format PNG atau JPG/JPEG.");

  const url = URL.createObjectURL(new Blob([file], { type: png ? "image/png" : "image/jpeg" }));
  try {
    const image = document.createElement("img");
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("Gambar tidak dapat dibaca. Pilih PNG atau JPG yang valid."));
      image.src = url;
    });
    if (!image.naturalWidth || !image.naturalHeight || image.naturalWidth * image.naturalHeight > 25000000) {
      throw new Error("Resolusi gambar terlalu besar atau tidak valid. Gunakan gambar yang lebih kecil.");
    }
    // Simpan sebagai PNG untuk kedua jenis ekspor dan pertahankan aspek serta transparansi.
    const scale = Math.min(1, 1200 / image.naturalWidth, 600 / image.naturalHeight);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Browser tidak dapat memproses gambar tanda tangan.");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((result) => result ? resolve(result) : reject(new Error("Gambar gagal diproses.")), "image/png");
    });
    return {
      name: file.name,
      dataUrl: canvas.toDataURL("image/png"),
      bytes: new Uint8Array(await blob.arrayBuffer()),
      width: canvas.width,
      height: canvas.height,
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}


type LeaveLetter = {
  title: string;
  name: string;
  position: string;
  program: string;
  paragraphs: string[];
  signatureDate: string;
  signature: LeaveSignature | null;
};

function leaveToday() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Asia/Makassar",
  }).formatToParts(new Date());
  const get = (key: string) => parts.find((part) => part.type === key)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

function emptyLeaveForm(today = ""): LeaveForm {
  return {
    type: "sakit", memberId: "", name: "", position: "", city: "Amlapura",
    letterDate: today, startDate: "", endDate: "",
    activityReason: "", reason: "",
  };
}

function formatLeaveDate(date: string) {
  if (!date) return "[tanggal]";
  const value = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(value.getTime())) return "[tanggal]";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  }).format(value);
}

// Kolom alasan adalah kelanjutan dari "sehubungan dengan". Jika pengguna
// menyalin awalan tersebut atau tanda baca di akhir, rapikan agar tidak berulang.
function normalizeLeaveReason(value: string): string {
  return value
    .trim()
    .replace(/\s+/g, " ")
    .replace(/^sehubungan\s+dengan(?:\s+|$)/i, "")
    .replace(/[.!?]+$/, "")
    .trim()
    .replace(/^(Keperluan|Keikutsertaan|Menghadiri|Mengikuti|Adanya|Pelaksanaan)\b/i, (word) => word.toLowerCase());
}

function hasLeaveReason(value: string): boolean {
  return /[\p{L}\p{N}]/u.test(normalizeLeaveReason(value));
}

// Satu sumber redaksi untuk preview, Word dan PDF.
function buildLeaveLetter(form: LeaveForm, signature: LeaveSignature | null = null): LeaveLetter {
  const clean = (value: string, placeholder: string) => value.trim().replace(/\s+/g, " ") || placeholder;
  const name = clean(form.name, "[nama lengkap]");
  const position = clean(form.position, "[posisi magang]");
  const title = LEAVE_TITLE;
  const dateText = form.startDate && form.startDate === form.endDate
    ? `pada tanggal ${formatLeaveDate(form.startDate)}`
    : `terhitung mulai tanggal ${form.startDate ? formatLeaveDate(form.startDate) : "[tanggal mulai]"} sampai dengan ${form.endDate ? formatLeaveDate(form.endDate) : "[tanggal selesai]"}`;
  const opening = `Dengan ini mengajukan permohonan izin untuk tidak mengikuti kegiatan magang ${dateText}, sehubungan dengan `;
  let reason: string;
  if (form.type === "sakit") {
    reason = "kondisi kesehatan saya yang kurang baik sehingga memerlukan waktu untuk beristirahat dan memulihkan diri.";
  } else {
    const inputReason = form.type === "kegiatan" ? form.activityReason : form.reason;
    const fallback = form.type === "kegiatan" ? "[alasan izin kegiatan]" : "[alasan izin khusus]";
    reason = `${hasLeaveReason(inputReason) ? normalizeLeaveReason(inputReason) : fallback}.`;
  }
  return {
    title, name, position: `Peserta Magang (${position})`, program: LEAVE_PROGRAM,
    paragraphs: [opening + reason, LEAVE_CLOSING],
    signatureDate: `${clean(form.city, "[tempat]")}, ${formatLeaveDate(form.letterDate)}`,
    signature,
  };
}

function saveLeaveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}

// Word asli .docx (bukan HTML yang hanya diubah ekstensinya).
async function createLeaveWord(letter: LeaveLetter) {
  const { Document, Packer, Paragraph, TextRun, ImageRun, AlignmentType, LineRuleType, TabStopType } = await import("docx");
  const run = (text: string, bold = false) => new TextRun({
    text, font: "Times New Roman", size: 24, color: "000000", bold,
  });
  const spacing = (before = 0, after = 0) => ({
    before: before * 20, after: after * 20, line: 414, lineRule: LineRuleType.EXACT,
  });
  // Ukuran Letter dan margin 1 inci sesuai dokumen contoh.
  const rows = [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: spacing(0, 20.7), children: [run(letter.title, true)], keepNext: true }),
    ...LEAVE_RECIPIENT.map((line, index) => new Paragraph({
      spacing: spacing(0, index === 2 ? 20.7 : 0), children: [run(line)], keepNext: true,
    })),
    new Paragraph({ spacing: spacing(), children: [run("Dengan hormat,")], keepNext: true }),
    new Paragraph({ spacing: spacing(), children: [run("Saya yang bertanda tangan di bawah ini:")], keepNext: true }),
    ...([["Nama", letter.name], ["Posisi", letter.position], ["Program", letter.program]]).map(([label, value]) =>
      new Paragraph({
        indent: { left: 566 },
        tabStops: [{ type: TabStopType.LEFT, position: 1420 }],
        spacing: spacing(), children: [run(`${label}\t: ${value}`)], keepNext: true,
      })
    ),
    ...letter.paragraphs.map((text, index) => new Paragraph({
      alignment: AlignmentType.JUSTIFIED,
      indent: { firstLine: 850 },
      spacing: spacing(index === 0 ? 13 : 0),
      children: [run(text)],
      widowControl: true,
    })),
    new Paragraph({ alignment: AlignmentType.RIGHT, spacing: spacing(35), children: [run(letter.signatureDate)], keepNext: true, keepLines: true }),
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      spacing: spacing(0, letter.signature ? 0 : LEAVE_UNSIGNED_SIGNATURE_SPACE_PT),
      children: [run("Hormat saya,")], keepNext: true,
    }),
    ...(letter.signature ? [new Paragraph({
      alignment: AlignmentType.RIGHT,
      spacing: { before: 0, after: 0, line: LEAVE_SIGNATURE_SPACE_PT * 20, lineRule: LineRuleType.AT_LEAST },
      children: [new ImageRun({
        type: "png",
        data: letter.signature.bytes,
        transformation: {
          width: Math.max(1, Math.round(fitLeaveSignature(letter.signature).width * 4 / 3)),
          height: Math.max(1, Math.round(fitLeaveSignature(letter.signature).height * 4 / 3)),
        },
      })],
      keepNext: true, keepLines: true,
    })] : []),
    new Paragraph({ alignment: AlignmentType.RIGHT, spacing: spacing(), children: [run(letter.name, true)], keepLines: true }),
  ];
  const doc = new Document({
    title: letter.title,
    sections: [{
      properties: {
        page: {
          size: { width: 12240, height: 15840 },
          margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 },
        },
      },
      children: rows,
    }],
  });
  return Packer.toBlob(doc);
}

// PDF berupa teks yang dapat diseleksi, bukan screenshot halaman web.
async function createLeavePdf(letter: LeaveLetter) {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const pdf = await PDFDocument.create();
  pdf.setTitle(letter.title);
  const regular = await pdf.embedFont(StandardFonts.TimesRoman);
  const bold = await pdf.embedFont(StandardFonts.TimesRomanBold);
  const pageWidth = 612;
  const pageHeight = 792;
  const margin = 72;
  const size = 12;
  const lineHeight = 20.7;
  const right = pageWidth - margin;
  const usableWidth = pageWidth - margin * 2;
  let page = pdf.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin - size;
  const width = (text: string, font = regular) => font.widthOfTextAtSize(text, size);

  // Built-in Times Roman memakai WinAnsi. Gagal dengan pesan jelas bila karakter
  // yang tidak didukung dimasukkan; Word tetap dapat menyimpan karakter Unicode.
  try {
    [...LEAVE_RECIPIENT, letter.title, letter.name, letter.position, letter.program, letter.signatureDate, ...letter.paragraphs].forEach((text) => regular.encodeText(text));
  } catch {
    throw new Error("PDF tidak mendukung salah satu karakter yang diisi. Gunakan huruf Latin atau unduh versi Word.");
  }

  function newPage() {
    page = pdf.addPage([pageWidth, pageHeight]);
    y = pageHeight - margin - size;
  }
  function ensureSpace(height: number) {
    if (y - height < margin - 2) newPage();
  }
  function drawLine(text: string, x: number, font = regular) {
    page.drawText(text, { x, y, size, font, color: rgb(0, 0, 0) });
  }
  function wrapText(text: string, maxWidth: number, firstIndent = 0, font = regular) {
    const lines: string[] = [];
    let line = "";
    let limit = maxWidth - firstIndent;
    for (const word of text.trim().split(/\s+/)) {
      if (!word) continue;
      const combined = line ? `${line} ${word}` : word;
      if (width(combined, font) <= limit) {
        line = combined;
        continue;
      }
      if (line) {
        lines.push(line);
        line = "";
        limit = maxWidth;
      }
      for (const character of word) {
        if (line && width(line + character, font) > limit) {
          lines.push(line);
          line = "";
          limit = maxWidth;
        }
        line += character;
      }
    }
    if (line) lines.push(line);
    return lines;
  }
  function textBlock(text: string, options: {
    align?: "left" | "center" | "right" | "justify";
    indent?: number; before?: number; after?: number; bold?: boolean;
  } = {}) {
    const { align = "left", indent = 0, before = 0, after = 0, bold: isBold = false } = options;
    const font = isBold ? bold : regular;
    const lines = wrapText(text, usableWidth, indent, font);
    if (y - before < margin) newPage();
    else y -= before;
    lines.forEach((line, index) => {
      ensureSpace(0);
      const lineIndent = index === 0 ? indent : 0;
      let x = margin + lineIndent;
      if (align === "center") x = (pageWidth - width(line, font)) / 2;
      if (align === "right") x = right - width(line, font);
      const words = line.split(" ");
      if (align === "justify" && index < lines.length - 1 && words.length > 1) {
        const total = words.reduce((sum, word) => sum + width(word, font), 0);
        const gap = (usableWidth - lineIndent - total) / (words.length - 1);
        for (const word of words) {
          drawLine(word, x, font);
          x += width(word, font) + gap;
        }
      } else {
        drawLine(line, x, font);
      }
      y -= lineHeight;
    });
    y -= after;
  }

  textBlock(letter.title, { align: "center", bold: true, after: 20.7 });
  LEAVE_RECIPIENT.forEach((line, index) => textBlock(line, { after: index === 2 ? 20.7 : 0 }));
  textBlock("Dengan hormat,");
  textBlock("Saya yang bertanda tangan di bawah ini:");
  for (const [label, value] of [["Nama", letter.name], ["Posisi", letter.position], ["Program", letter.program]]) {
    const labelX = margin + 28.3;
    const colonX = margin + 71;
    const valueX = colonX + 7;
    const lines = wrapText(value, right - valueX);
    lines.forEach((line, index) => {
      ensureSpace(0);
      if (index === 0) {
        drawLine(label, labelX);
        drawLine(":", colonX);
      }
      drawLine(line, valueX);
      y -= lineHeight;
    });
  }
  letter.paragraphs.forEach((text, index) => textBlock(text, { align: "justify", indent: 42.5, before: index === 0 ? 13 : 0 }));
  // Blok tanda tangan tetap utuh. Jika ada gambar, tempatkan pada ruang yang sama.
  const signatureLines = wrapText(letter.signatureDate, usableWidth).length + 1 + wrapText(letter.name, usableWidth, 0, bold).length;
  const signatureSpace = letter.signature ? LEAVE_SIGNATURE_SPACE_PT : LEAVE_UNSIGNED_SIGNATURE_SPACE_PT;
  const signatureHeight = 35 + signatureLines * lineHeight + signatureSpace;
  if (y - signatureHeight < margin - lineHeight) newPage();
  textBlock(letter.signatureDate, { align: "right", before: 35 });
  textBlock("Hormat saya,", { align: "right" });
  if (letter.signature) {
    const image = await pdf.embedPng(letter.signature.bytes);
    const fitted = fitLeaveSignature(letter.signature);
    page.drawImage(image, {
      x: right - fitted.width,
      y: y - (signatureSpace + fitted.height) / 2 + 8,
      width: fitted.width,
      height: fitted.height,
    });
  }
  y -= signatureSpace;
  textBlock(letter.name, { align: "right", bold: true });
  const bytes = await pdf.save();
  return new Blob([Uint8Array.from(bytes).buffer], { type: "application/pdf" });
}

const leaveInputClass =
  "w-full min-w-0 rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-[var(--mh-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--mh-primary)] disabled:opacity-50 [color-scheme:dark]";

function LeavePreview({ letter }: { letter: LeaveLetter }) {
  return (
    <article aria-label="Pratinjau isi surat" className="break-words rounded-md bg-white px-[7%] py-[8%] text-[clamp(10px,2.7vw,13px)] leading-[1.72] text-black shadow-xl" style={{ fontFamily: '"Times New Roman", Times, serif', fontWeight: 400, minHeight: "100%" }}>
      <h3 className="mb-[1.72em] text-center font-bold">{letter.title}</h3>
      <div className="mb-[1.72em]">
        {LEAVE_RECIPIENT.map((line) => <p key={line}>{line}</p>)}
      </div>
      <p>Dengan hormat,</p>
      <p>Saya yang bertanda tangan di bawah ini:</p>
      <dl className="ml-[5%] grid grid-cols-[3.8em_0.6em_minmax(0,1fr)]">
        {[["Nama", letter.name], ["Posisi", letter.position], ["Program", letter.program]].map(([label, value]) => (
          <div key={label} className="contents"><dt>{label}</dt><dd aria-hidden="true">:</dd><dd>{value}</dd></div>
        ))}
      </dl>
      <div className="mt-[0.8em]">
        {letter.paragraphs.map((text, index) => <p key={index} className="text-justify indent-[2.8em]">{text}</p>)}
      </div>
      <div className="mt-[2.6em] text-right">
        <p>{letter.signatureDate}</p>
        <p>Hormat saya,</p>
        <div className={`flex items-center justify-end ${letter.signature ? "h-[7em]" : "h-[4.7em]"}`}>
          {letter.signature && (
            <Image
              src={letter.signature.dataUrl}
              alt="Tanda tangan peserta"
              width={letter.signature.width}
              height={letter.signature.height}
              unoptimized
              className="max-h-full max-w-[16.5em] object-contain"
              style={{ width: "auto", height: "auto", maxHeight: "6em" }}
            />
          )}
        </div>
        <p className="font-bold">{letter.name}</p>
      </div>
    </article>
  );
}

function LeaveTemplateSection() {
  const [form, setForm] = useState<LeaveForm>(() => emptyLeaveForm());
  const [downloading, setDownloading] = useState<"docx" | "pdf" | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const [signature, setSignature] = useState<LeaveSignature | null>(null);
  const [signatureLoading, setSignatureLoading] = useState(false);
  const [signatureError, setSignatureError] = useState("");
  const signatureInputRef = useRef<HTMLInputElement>(null);
  const signatureRequest = useRef(0);
  const reduceMotion = useReducedMotion();
  const letter = buildLeaveLetter(form, signature);

  useEffect(() => {
    // Resolve the current Bali date after hydration so static rendering stays stable.
    const frame = window.requestAnimationFrame(() => {
      setForm((previous) => previous.letterDate ? previous : { ...previous, letterDate: leaveToday() });
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  function clearSignature() {
    signatureRequest.current += 1;
    setSignature(null);
    setSignatureLoading(false);
    setSignatureError("");
    if (signatureInputRef.current) signatureInputRef.current.value = "";
    setMessage("");
  }

  async function uploadSignature(file: File) {
    const request = ++signatureRequest.current;
    setSignature(null);
    setSignatureLoading(true);
    setSignatureError("");
    setError("");
    setMessage("");
    try {
      const result = await readLeaveSignature(file);
      if (request === signatureRequest.current) setSignature(result);
    } catch (cause) {
      if (request === signatureRequest.current) {
        setSignatureError(cause instanceof Error ? cause.message : "Gambar tanda tangan tidak dapat diproses.");
      }
    } finally {
      if (request === signatureRequest.current) {
        setSignatureLoading(false);
        if (signatureInputRef.current) signatureInputRef.current.value = "";
      }
    }
  }

  function update<K extends keyof LeaveForm>(key: K, value: LeaveForm[K]) {
    // Jangan membawa tanda tangan sebelumnya ketika nama penandatangan diganti.
    if (key === "name" && form.name !== value) clearSignature();
    setForm((previous) => ({ ...previous, [key]: value }));
    setError("");
    setMessage("");
  }

  function selectMember(id: string) {
    clearSignature();
    const member = members.find((item) => String(item.id) === id);
    setForm((previous) => ({
      ...previous,
      memberId: id,
      name: member?.name ?? "",
      position: member?.role ?? "",
    }));
    setError("");
    setMessage("");
  }

  async function download(format: "docx" | "pdf") {
    if (downloading || signatureLoading) return;
    setError("");
    setMessage("");
    if (!formRef.current?.reportValidity()) return;
    if (!form.name.trim() || !form.position.trim() || !form.city.trim()
      || (form.type === "kegiatan" && !hasLeaveReason(form.activityReason))
      || (form.type === "khusus" && !hasLeaveReason(form.reason))) {
      setError("Lengkapi semua kolom wajib sebelum mengunduh surat.");
      return;
    }
    if (form.endDate < form.startDate) {
      setError("Tanggal selesai izin tidak boleh sebelum tanggal mulai.");
      return;
    }
    setDownloading(format);
    try {
      const snapshot = buildLeaveLetter(form, signature);
      const blob = format === "docx" ? await createLeaveWord(snapshot) : await createLeavePdf(snapshot);
      const fileName = snapshot.name.replace(/[^\p{L}\p{N} ._-]/gu, "").trim().replace(/\s+/g, "_").slice(0, 100) || "Peserta";
      saveLeaveBlob(blob, `Surat_Izin_${form.type}_${fileName}.${format}`);
      setMessage(`File ${format === "docx" ? "Word" : "PDF"} siap diunduh.`);
    } catch (cause) {
      console.error("Gagal membuat surat izin:", cause);
      setError(cause instanceof Error && cause.message.startsWith("PDF tidak mendukung")
        ? cause.message
        : "Surat belum berhasil dibuat. Coba unduh kembali.");
    } finally {
      setDownloading(null);
    }
  }

  return (
    <section id="template-surat-izin" aria-labelledby="leave-title" className="relative z-10 mx-auto max-w-7xl scroll-mt-24 px-4 py-24 sm:px-6 lg:px-10">
      <motion.div variants={fadeUp} initial={reduceMotion ? false : "hidden"} whileInView="visible" viewport={{ once: true }} transition={{ duration: reduceMotion ? 0 : 0.6 }} className="mb-10 text-center">
        <h2 id="leave-title" className="text-4xl font-bold tracking-tight text-white md:text-5xl">Template <span className="mh-gradient-text">Surat Izin.</span></h2>
        <p className="mt-4 text-sm text-zinc-400 md:text-base">Buat surat permohonan izin MagangHub BPS Kabupaten Karangasem dan unduh dalam format Word atau PDF.</p>
      </motion.div>

      <div role="group" aria-label="Jenis surat izin" className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {leaveTypes.map(({ id, label, description, icon: Icon }) => (
          <button key={id} type="button" disabled={!!downloading} aria-pressed={form.type === id} onClick={() => update("type", id)}
            className={`relative flex items-center gap-3 rounded-2xl border p-4 text-left transition-colors sm:p-5 ${form.type === id ? "mh-border-strong mh-bg-soft mh-glow" : "mh-border-soft mh-border-hover bg-[#141316]"}`}>
            <span className={`mh-bg-soft flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${form.type === id ? "mh-text-light" : "text-zinc-400"}`}><Icon size={23} aria-hidden="true" /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-white">{label}</span>
              <span className="mt-1 block text-xs text-zinc-400">{description}</span>
            </span>
            {form.type === id && <CheckCircle2 className="mh-text shrink-0" size={18} aria-hidden="true" />}
          </button>
        ))}
      </div>

      <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="mh-border mh-glow min-w-0 rounded-2xl border bg-[#141316] p-4 sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="mh-text mh-bg-soft flex h-10 w-10 items-center justify-center rounded-xl"><FileText size={22} aria-hidden="true" /></div>
            <h3 className="text-xl font-bold text-white">Data surat</h3>
          </div>
          <form ref={formRef} onSubmit={(event) => { event.preventDefault(); void download("docx"); }}>
            <fieldset disabled={!!downloading || signatureLoading} className="min-w-0 space-y-5">
              <label className="block text-sm font-medium text-zinc-200">
                Pilih peserta magang
                <select className={`mt-2 ${leaveInputClass}`} value={form.memberId} onChange={(event) => selectMember(event.target.value)}>
                  <option value="">Isi identitas manual</option>
                  {members.map((member) => <option key={member.id} value={String(member.id)}>{member.name}</option>)}
                </select>
              </label>
              <label className="block text-sm font-medium text-zinc-200">
                Nama lengkap <span className="mh-text">*</span>
                <input required maxLength={120} className={`mt-2 ${leaveInputClass}`} value={form.name} onChange={(event) => update("name", event.target.value)} placeholder="Nama lengkap peserta" />
              </label>
              <label className="block text-sm font-medium text-zinc-200">
                Posisi magang <span className="mh-text">*</span>
                <input required maxLength={90} className={`mt-2 ${leaveInputClass}`} value={form.position} onChange={(event) => update("position", event.target.value)} placeholder="Contoh: Staf Umum" />
              </label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block min-w-0 text-sm font-medium text-zinc-200">
                  Tempat surat <span className="mh-text">*</span>
                  <input required maxLength={60} className={`mt-2 ${leaveInputClass}`} value={form.city} onChange={(event) => update("city", event.target.value)} placeholder="Amlapura" />
                </label>
                <label className="block min-w-0 text-sm font-medium text-zinc-200">
                  Tanggal surat <span className="mh-text">*</span>
                  <input required type="date" className={`mt-2 ${leaveInputClass}`} value={form.letterDate} onChange={(event) => update("letterDate", event.target.value)} />
                </label>
                <label className="block min-w-0 text-sm font-medium text-zinc-200">
                  Tanggal mulai izin <span className="mh-text">*</span>
                  <input required type="date" className={`mt-2 ${leaveInputClass}`} value={form.startDate} onChange={(event) => {
                    const startDate = event.target.value;
                    setForm((previous) => ({ ...previous, startDate, endDate: !previous.endDate || previous.endDate < startDate ? startDate : previous.endDate }));
                    setMessage(""); setError("");
                  }} />
                </label>
                <label className="block min-w-0 text-sm font-medium text-zinc-200">
                  Tanggal selesai izin <span className="mh-text">*</span>
                  <input required type="date" min={form.startDate || undefined} className={`mt-2 ${leaveInputClass}`} value={form.endDate} onChange={(event) => update("endDate", event.target.value)} />
                </label>
              </div>
              {form.type === "sakit" && (
                <div className="mh-bg-subtle mh-border rounded-xl border p-3 text-xs leading-relaxed text-zinc-300">
                  Alasan sakit menggunakan redaksi standar. Tidak perlu menuliskan diagnosis atau informasi medis pribadi.
                </div>
              )}
              {form.type === "kegiatan" && (
                <div className="space-y-3">
                  <label className="block text-sm font-medium text-zinc-200">
                    Alasan izin <span className="mh-text">*</span>
                    <textarea
                      required
                      rows={4}
                      maxLength={240}
                      className={`mt-2 resize-y ${leaveInputClass}`}
                      value={form.activityReason}
                      onChange={(event) => update("activityReason", event.target.value)}
                      placeholder="Contoh: keperluan mengikuti upacara keagamaan bersama keluarga"
                      aria-describedby="leave-activity-reason-help"
                    />
                    <span className="mt-1 block text-right text-xs font-normal text-zinc-500">{form.activityReason.length}/240</span>
                  </label>
                  <div id="leave-activity-reason-help" className="mh-bg-subtle mh-border rounded-xl border p-3 text-xs leading-relaxed text-zinc-300">
                    Isi lanjutan kalimat “sehubungan dengan”, misalnya:
                    <ul className="mt-2 list-disc space-y-1 pl-4">
                      <li>keperluan mengikuti upacara keagamaan</li>
                      <li>keperluan menghadiri upacara pernikahan keluarga</li>
                      <li>keikutsertaan saya dalam seminar yang diselenggarakan oleh Universitas Udayana</li>
                    </ul>
                  </div>
                </div>
              )}
              {form.type === "khusus" && (
                <label className="block text-sm font-medium text-zinc-200">
                  Alasan izin <span className="mh-text">*</span>
                  <textarea required rows={3} maxLength={240} className={`mt-2 resize-y ${leaveInputClass}`} value={form.reason} onChange={(event) => update("reason", event.target.value)} placeholder="Contoh: keperluan keluarga di luar kota" aria-describedby="leave-special-reason-help" />
                  <span className="mt-1 block text-right text-xs font-normal text-zinc-500">{form.reason.length}/240</span>
                  <span id="leave-special-reason-help" className="mt-2 block text-xs font-normal leading-relaxed text-zinc-400">Isi alasan sebagai lanjutan kalimat “sehubungan dengan”.</span>
                </label>
              )}
              <div className="mh-border-soft rounded-xl border bg-[#09090B]/60 p-4">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="leave-signature-file" className="text-sm font-semibold text-zinc-200">Tanda tangan <span className="text-xs font-normal text-zinc-500">(opsional)</span></label>
                  {signature && <span className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-emerald-400"><CheckCircle2 size={14} aria-hidden="true" /> Terpasang</span>}
                </div>
                <p id="leave-signature-help" className="mt-2 text-xs leading-relaxed text-zinc-400">Unggah gambar tanda tangan milik sendiri, sebaiknya PNG transparan. PNG atau JPG/JPEG, maksimal 5 MB.</p>
                <input
                  id="leave-signature-file"
                  ref={signatureInputRef}
                  type="file"
                  accept="image/png,image/jpeg,.png,.jpg,.jpeg"
                  aria-describedby="leave-signature-help"
                  className="sr-only"
                  onChange={(event) => { const file = event.currentTarget.files?.[0]; if (file) void uploadSignature(file); }}
                />
                <button type="button" onClick={() => signatureInputRef.current?.click()} disabled={signatureLoading || !!downloading} className="mh-social mt-3 flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold disabled:opacity-50">
                  <Upload size={17} aria-hidden="true" />
                  {signatureLoading ? "Memproses gambar..." : signature ? "Ganti tanda tangan" : "Unggah tanda tangan"}
                </button>
                {signature && (
                  <div className="mt-3 flex min-w-0 items-center gap-3 rounded-lg border border-white/10 p-2.5">
                    <div className="relative flex h-14 w-24 shrink-0 items-center justify-center overflow-hidden rounded-md bg-white p-1">
                      <Image src={signature.dataUrl} alt="Gambar tanda tangan terpilih" width={signature.width} height={signature.height} unoptimized className="h-full w-full object-contain" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-zinc-200" title={signature.name}>{signature.name}</p>
                      <button type="button" onClick={clearSignature} className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-red-300 hover:text-red-200"><Trash2 size={13} aria-hidden="true" /> Hapus</button>
                    </div>
                  </div>
                )}
                {signatureError && <p role="alert" className="mt-2 text-xs leading-relaxed text-red-300">{signatureError}</p>}
                <p className="mt-3 text-xs leading-relaxed text-zinc-500">Gambar hanya digunakan dalam pratinjau dan file surat yang kamu unduh.</p>
              </div>
            </fieldset>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button type="submit" disabled={!!downloading || signatureLoading} className="mh-bg-solid flex min-w-0 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-[#09090B] transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-60">
                <FileDown size={18} aria-hidden="true" /> {downloading === "docx" ? "Membuat Word..." : "Unduh Word"}
              </button>
              <button type="button" disabled={!!downloading || signatureLoading} onClick={() => void download("pdf")} className="mh-social flex min-w-0 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-60">
                <Download size={18} aria-hidden="true" /> {downloading === "pdf" ? "Membuat PDF..." : "Unduh PDF"}
              </button>
            </div>
            <button type="button" disabled={!!downloading} onClick={() => { clearSignature(); setForm(emptyLeaveForm(leaveToday())); setMessage(""); setError(""); }} className="mh-hover-text mt-4 flex items-center gap-2 text-sm text-zinc-400 disabled:opacity-50">
              <RotateCcw size={15} aria-hidden="true" /> Reset formulir
            </button>
            {error && <p role="alert" className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
            {message && <p role="status" className="mt-4 text-sm text-emerald-400">{message}</p>}
            <p className="mt-4 text-xs leading-relaxed text-zinc-500">Data diolah langsung di browser. Surat tidak dikirim ke server dan belum merupakan persetujuan izin dari mentor.</p>
          </form>
        </div>

        <div className="mh-border min-w-0 overflow-hidden rounded-2xl border bg-[#141316]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-4 sm:px-5">
            <div className="flex items-center gap-2"><FileText className="mh-text" size={18} aria-hidden="true" /><h3 className="font-semibold text-white">Pratinjau surat</h3></div>
            <span className="text-xs text-zinc-400">Times New Roman · 12 pt</span>
          </div>
          <div className="bg-[#242328] p-3 sm:p-5">
            <LeavePreview letter={letter} />
          </div>
          <p className="px-4 py-3 text-xs leading-relaxed text-zinc-400 sm:px-5">Periksa identitas, tanggal, redaksi, dan tanda tangan sebelum mengunduh. Jika tidak mengunggah gambar, tanda tangan dapat diisi secara manual setelah surat dibuat.</p>
        </div>
      </div>
    </section>
  );
}


export default function HomePage() {
  const [activeSection, setActiveSection] =
    useState("home");
  const [scrolled, setScrolled] = useState(false);

  const [themeIndex, setThemeIndex] =
    useState(0);

  const reduceMotion = useReducedMotion();

  const currentTheme = THEMES[themeIndex];

  // ========================================
  // AUTOMATIC THEME CHANGE
  // ========================================

  useEffect(() => {
    if (reduceMotion) return;

    const timer = window.setInterval(() => {
      setThemeIndex((previous) =>
        (previous + 1) % THEMES.length
      );
    }, THEME_INTERVAL);

    return () => {
      window.clearInterval(timer);
    };
  }, [reduceMotion]);

  // ========================================
  // GLOBAL THEME VARIABLES
  // ========================================

  const themeStyles = {
    "--mh-primary": currentTheme.primary,
    "--mh-light": currentTheme.light,
    "--mh-dark": currentTheme.dark,
  } as CSSProperties;

  // ========================================
  // SCROLL SECTION DETECTION
  // ========================================

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
      const position =
        window.scrollY +
        Math.max(96, window.innerHeight * 0.35);

      let currentSection = "home";

      navigation.forEach((item) => {
        const section =
          document.getElementById(item.id);

        if (!section) return;

        const sectionTop =
          section.getBoundingClientRect().top +
          window.scrollY;

        if (position >= sectionTop) {
          currentSection = item.id;
        }
      });

      const isBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 20;

      if (isBottom) {
        currentSection = "others";
      }

      setActiveSection(currentSection);
    };

    handleScroll();

    window.addEventListener(
      "scroll",
      handleScroll,
      { passive: true }
    );

    window.addEventListener(
      "resize",
      handleScroll
    );

    return () => {
      window.removeEventListener(
        "scroll",
        handleScroll
      );

      window.removeEventListener(
        "resize",
        handleScroll
      );
    };
  }, []);

  // ========================================
  // SCROLL TO SECTION
  // ========================================

  const scrollToSection = (id: string) => {
    setActiveSection(id);

    if (id === "home") {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      return;
    }

    document.getElementById(id)?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <main
      style={themeStyles}
      className="magang-theme relative min-h-screen overflow-x-hidden bg-[#09090B] pb-28 text-white"
    >
      <DynamicThemeStyles />

      {/* ========================================
          GLOBAL BACKGROUND
      ======================================== */}

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
      >
        {/* DYNAMIC GRID PATTERN */}

        <div className="mh-grid-pattern absolute inset-0 opacity-[0.035]" />

        {/* LEFT AMBIENT LIGHT */}

        <div className="mh-bg-subtle absolute -left-40 top-0 h-[450px] w-[450px] rounded-full blur-[120px]" />

        {/* RIGHT AMBIENT LIGHT */}

        <div className="mh-bg-dark absolute -right-40 top-[40%] h-[450px] w-[450px] rounded-full blur-[120px]" />

        {/* BOTTOM AMBIENT LIGHT */}

        <div className="mh-bg-subtle absolute bottom-0 left-1/3 h-[400px] w-[400px] rounded-full blur-[150px]" />
      </div>

      {/* ========================================
          HEADER
      ======================================== */}

      <header className={`fixed inset-x-0 top-0 z-40 border-b transition-colors duration-300 ${scrolled ? "mh-border bg-[#09090B]/90 backdrop-blur-xl" : "border-transparent bg-transparent"}`}>
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6 lg:px-10">
        <button
          type="button"
          onClick={() => scrollToSection("home")}
          className="flex min-w-0 items-center gap-3 text-left"
        >
          <Image
            src="/logo.png"
            alt="Logo MagangHub"
            width={56}
            height={56}
            className="h-11 w-11 shrink-0 object-contain sm:h-14 sm:w-14"
            priority
          />

          <div className="min-w-0">
            <h1 className="text-lg font-bold tracking-tight text-white sm:text-2xl">
              MagangHub
            </h1>

            <p className="text-[10px] leading-tight tracking-wide text-zinc-400 sm:text-xs">
              Badan Pusat Statistik Kabupaten Karangasem
            </p>
          </div>
        </button>

        <Link
          href={LOGIN_ROUTE}
          className="mh-social inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold sm:px-5"
        >
          <LogIn size={18} aria-hidden="true" />
          Login
        </Link>
        </div>
      </header>

      {/* ========================================
          HERO SECTION
      ======================================== */}

      <section
        id="home"
        className="relative isolate z-10 flex min-h-[100svh] w-full items-center justify-center overflow-hidden px-6 pb-32 pt-36 lg:px-10"
      >
        <HeroChartBackground />

        <motion.div
          initial={
            reduceMotion
              ? false
              : { opacity: 0, y: 30 }
          }
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.8,
            ease: "easeOut",
          }}
          className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center text-center"
        >
          {/* BATCH BADGE */}
  
          <div className="mh-border mh-bg-subtle mb-6 inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-2 sm:px-4">
            <span className="relative flex h-2 w-2">
              <span className="mh-bg-solid absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 motion-reduce:animate-none" />
  
              <span className="mh-bg-solid relative inline-flex h-2 w-2 rounded-full" />
            </span>
  
            <span className="mh-text-light font-mono text-[10px] sm:text-xs">
              BATCH 2
            </span>
          </div>

          {/* HERO TITLE */}

          <h2 className="text-[clamp(3rem,8vw,7rem)] font-extrabold leading-[1.1] tracking-[-0.05em] text-white">
            MagangHub
          </h2>

          {/* DYNAMIC SUBTITLE */}

          <h3 className="mh-gradient-text mt-3 text-[clamp(1.6rem,4.5vw,3.8rem)] font-bold leading-tight tracking-tight">
            BPS Kabupaten Karangasem
          </h3>

          {/* HERO DESCRIPTION */}

          <p className="mx-auto mt-8 max-w-3xl text-sm leading-8 text-zinc-400 sm:text-base md:text-lg md:leading-9">
            Perjalanan kami sebagai generasi muda
            dalam belajar, berkolaborasi, dan
            berkontribusi melalui program MagangHub.
            Membangun pengalaman, mengembangkan
            potensi, dan menciptakan karya yang
            bermakna.
          </p>
        </motion.div>
      </section>

      {/* ========================================
          TEAM SECTION
      ======================================== */}

      <section
        id="team"
        className="relative z-10 mx-auto max-w-7xl scroll-mt-24 px-6 py-24 lg:px-10"
      >
        {/* DYNAMIC BACKGROUND GLOW */}

        <div
          aria-hidden="true"
          className="mh-bg-soft pointer-events-none absolute left-1/2 top-1/2 h-[350px] w-[350px] max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full blur-[140px]"
        />

        {/* SECTION TITLE */}

        <motion.div
          variants={fadeUp}
          initial={reduceMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true }}
          transition={{
            duration: reduceMotion ? 0 : 0.6,
          }}
          className="relative mb-8 text-center"
        >
          <h2 className="text-4xl font-bold tracking-tight text-white md:text-5xl">
            Our Amazing{" "}

            <span className="mh-gradient-text">
              Team.
            </span>
          </h2>

          <p className="mt-4 text-sm text-zinc-400 md:text-base">
            Profil anggota MagangHub BPS Kabupaten
            Karangasem.
          </p>
        </motion.div>

        <div className="relative">
          <TeamCarousel />
        </div>
      </section>

      <LeadershipSection />

      <ActivitiesSection />

      {/* LAINNYA — kalender, template surat izin, dan dokumentasi */}
      <div id="others" className="scroll-mt-24" role="region" aria-label="Lainnya">
        <CalendarSection />

        <LeaveTemplateSection />

        <DocumentationSection />
      </div>

      {/* ========================================
          FOOTER
      ======================================== */}

      <footer className="relative z-10 mx-auto max-w-7xl px-6 pb-10 pt-6 lg:px-10">
        <div className="mh-border-soft flex flex-col items-center justify-between gap-5 border-t pt-8 text-center md:flex-row md:text-left">
          {/* FOOTER BRAND */}

          <div>
            <p className="text-lg font-bold text-white">
              Magang
              <span className="mh-text">
                Hub
              </span>
            </p>

            <p className="mt-1 text-xs text-zinc-500">
              BPS Kabupaten Karangasem
            </p>
          </div>

          {/* COPYRIGHT */}

          <p className="text-xs leading-6 text-zinc-500">
            © 2026 MagangHub Team.

            <br />

            Designed by Surya Pratama.
          </p>

          {/* BATCH */}

          <div className="mh-text flex items-center gap-2 font-mono text-[10px] tracking-wider">
            <span className="mh-bg-solid h-1.5 w-1.5 rounded-full" />

            BATCH 2
          </div>
        </div>
      </footer>

      {/* ========================================
          FLOATING BOTTOM NAVIGATION
      ======================================== */}

      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-3 pb-[max(16px,env(safe-area-inset-bottom))] sm:bottom-3 sm:px-6">
        <motion.nav
          initial={
            reduceMotion
              ? false
              : { opacity: 0, y: 50 }
          }
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.7,
            delay: reduceMotion ? 0 : 0.3,
          }}
          aria-label="Navigasi utama"
          className="mh-border pointer-events-auto relative flex w-full max-w-[480px] items-center justify-between gap-1 rounded-[22px] border bg-[#141316]/90 p-2 shadow-[0_10px_60px_rgba(0,0,0,0.7)] backdrop-blur-2xl"
        >
          {/* DYNAMIC TOP BORDER */}

          <div className="mh-top-line pointer-events-none absolute inset-x-10 top-0 h-px opacity-50" />

          {navigation.map((item) => {
            const Icon = item.icon;

            const isActive =
              activeSection === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  scrollToSection(item.id)
                }
                aria-current={
                  isActive
                    ? "location"
                    : undefined
                }
                className={`relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl px-0.5 py-3 transition-colors duration-300 sm:px-2 ${
                  isActive
                    ? "mh-text"
                    : "mh-hover-text text-zinc-500"
                }`}
              >
                {/* ACTIVE BACKGROUND */}

                {isActive && (
                  <motion.div
                    layoutId="active-navigation"
                    className="mh-border mh-bg-soft absolute inset-0 rounded-2xl border"
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : {
                            type: "spring",
                            stiffness: 400,
                            damping: 30,
                          }
                    }
                  />
                )}

                {/* NAVIGATION ICON */}

                <Icon
                  size={21}
                  strokeWidth={
                    isActive ? 2 : 1.7
                  }
                  className="relative z-10"
                />

                {/* NAVIGATION LABEL */}

                <span className="relative z-10 text-[10px] font-medium sm:text-xs">
                  {item.label}
                </span>

                {/* ACTIVE INDICATOR */}

                {isActive && (
                  <motion.span
                    layoutId="navigation-dot"
                    className="mh-bg-solid mh-glow-strong absolute -top-2 h-[3px] w-6 rounded-full"
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : {
                            type: "spring",
                            stiffness: 400,
                            damping: 30,
                          }
                    }
                  />
                )}
              </button>
            );
          })}
        </motion.nav>
      </div>
    </main>
  );
}