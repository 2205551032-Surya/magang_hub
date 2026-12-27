"use client";

import {
  useEffect,
  useState,
  useRef,
} from "react";

import {
  motion,
  AnimatePresence,
} from "framer-motion";
import { useReducedMotion } from "./components/use-reduced-motion";
import { DynamicThemeStyles, useMagangTheme } from "./components/magang-theme";
import { members } from "../lib/members";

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
  ChevronDown,
  Pause,
  Play,
  Camera,
  GraduationCap,
  BookOpen,
  Network,
  Ellipsis,
  LogIn,
  FolderOpen,
  Folder,
  ExternalLink,
  FileText,
  CalendarDays,
} from "lucide-react";

import { FaInstagram } from "react-icons/fa";

// ========================================
// CONFIGURATION
// ========================================

const CAROUSEL_INTERVAL = 3000;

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
// DOKUMENTASI MAGANGHUB — ARSIP BULANAN
// ========================================

// Folder utama dokumentasi. Izin akses mengikuti pengaturan berbagi Google Drive.
const DOCUMENTATION_DRIVE_URL = "https://drive.google.com/drive/folders/1H6TFn7v2pIyZAVXFAVzUmxOQ8OqPFtiI";

// Isi url masing-masing bulan dengan tautan folder Google Drive yang sebenarnya.
// Biarkan "" jika folder belum tersedia.
const DOCUMENTATION_MONTHS = [
  { id: "2026-09", month: "September", year: 2026, url: "" },
  { id: "2026-10", month: "Oktober", year: 2026, url: "" },
  { id: "2026-11", month: "November", year: 2026, url: "" },
  { id: "2026-12", month: "Desember", year: 2026, url: "" },
  { id: "2027-01", month: "Januari", year: 2027, url: "" },
  { id: "2027-02", month: "Februari", year: 2027, url: "" },
  { id: "2027-03", month: "Maret", year: 2027, url: "" },
];

const LOGIN_ROUTE = "/login";

function DocumentationSection() {
  const reduceMotion = useReducedMotion();
  const [expanded, setExpanded] = useState(false);
  const [activeMonth, setActiveMonth] = useState<string | null>(null);
  const driveUrl = DOCUMENTATION_DRIVE_URL.trim();

  function toggleDocumentation() {
    if (expanded) setActiveMonth(null);
    setExpanded(!expanded);
  }

  return (
    <section
      id="documentation"
      aria-labelledby="documentation-title"
      className="relative z-10 mx-auto max-w-5xl scroll-mt-24 px-4 py-24 sm:px-6"
    >
      <motion.div
        variants={fadeUp}
        initial={reduceMotion ? false : "hidden"}
        whileInView="visible"
        viewport={{ once: true }}
        transition={{ duration: reduceMotion ? 0 : 0.6 }}
        className="mb-10 text-center"
      >
        <h2 id="documentation-title" className="text-4xl font-bold tracking-tight text-white md:text-5xl">
          Dokumentasi <span className="mh-gradient-text">MagangHub.</span>
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-zinc-400 md:text-base">
          Akses kumpulan foto, video, dan dokumen kegiatan MagangHub BPS Kabupaten Karangasem.
        </p>
      </motion.div>

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: reduceMotion ? 0 : 0.45 }}
        className="mh-border mh-glow relative rounded-3xl border bg-[#141316]"
      >
        <div aria-hidden="true" className="mh-top-line pointer-events-none absolute inset-x-8 top-0 h-px" />
        <div aria-hidden="true" className="mh-bg-soft pointer-events-none absolute right-10 top-4 h-20 w-32 rounded-full blur-[65px]" />

        {/* Folder utama: subfolder bulan hanya muncul setelah panel dibuka. */}
        <h3>
          <button
            type="button"
            onClick={toggleDocumentation}
            aria-expanded={expanded}
            aria-controls="documentation-months"
            className="relative flex w-full items-center gap-3 rounded-3xl p-4 text-left sm:gap-5 sm:p-7"
          >
            <motion.span
              initial={false}
              animate={{ scale: expanded && !reduceMotion ? 1.04 : 1 }}
              transition={{ duration: reduceMotion ? 0 : 0.25 }}
              className="mh-border mh-bg-soft mh-text flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border sm:h-16 sm:w-16"
            >
              {expanded ? <FolderOpen size={29} aria-hidden="true" /> : <Folder size={29} aria-hidden="true" />}
            </motion.span>

            <span className="min-w-0 flex-1">
              <span className="block text-lg font-bold text-white sm:text-2xl">Folder Dokumentasi</span>
              <span className="mt-1 block text-xs font-normal leading-relaxed text-zinc-400 sm:text-sm">
                September 2026 – Maret 2027
              </span>
            </span>

            <span className="mh-text-light hidden text-sm font-semibold sm:block">
              {expanded ? "Tutup folder" : "Lihat dokumentasi"}
            </span>
            <motion.span
              initial={false}
              animate={{ rotate: expanded ? 180 : 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.3 }}
              className="mh-border mh-text flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border sm:h-11 sm:w-11"
            >
              <ChevronDown size={20} aria-hidden="true" />
            </motion.span>
          </button>
        </h3>

        <div id="documentation-months">
          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                key="monthly-folders"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.38, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-4 sm:px-7 sm:pb-7">
                  <div className="mh-border-soft flex flex-wrap items-center justify-between gap-2 border-t pb-4 pt-5">
                    <p className="text-sm font-medium text-zinc-300">Pilih bulan dokumentasi</p>
                    {driveUrl && (
                      <a
                        href={driveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mh-text-light inline-flex items-center gap-1.5 rounded-md text-xs font-semibold hover:underline sm:text-sm"
                      >
                        Buka folder utama <ExternalLink size={14} aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  <ul className="grid list-none grid-cols-1 items-start gap-3 sm:grid-cols-2">
                    {DOCUMENTATION_MONTHS.map((item, index) => {
                      const isOpen = activeMonth === item.id;
                      const url = item.url.trim();
                      const panelId = `documentation-${item.id}`;

                      return (
                        <motion.li
                          key={item.id}
                          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: reduceMotion ? 0 : 0.25, delay: reduceMotion ? 0 : index * 0.045 }}
                          className={`relative min-w-0 rounded-2xl border bg-[#09090B]/70 transition-colors ${isOpen ? "mh-border-strong" : "mh-border-soft mh-border-hover"}`}
                        >
                          <h4>
                            <button
                              type="button"
                              aria-expanded={isOpen}
                              aria-controls={panelId}
                              onClick={() => setActiveMonth((previous) => previous === item.id ? null : item.id)}
                              className="flex w-full items-center gap-3 rounded-2xl p-3.5 text-left sm:p-4"
                            >
                              <span className="mh-bg-soft mh-text flex h-11 w-11 shrink-0 items-center justify-center rounded-xl">
                                {isOpen ? <FolderOpen size={23} aria-hidden="true" /> : <Folder size={23} aria-hidden="true" />}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block text-sm font-semibold text-white sm:text-base">{item.month}</span>
                                <span className="mt-0.5 block text-xs font-normal text-zinc-400">{item.year}</span>
                              </span>
                              <motion.span
                                initial={false}
                                animate={{ rotate: isOpen ? 180 : 0 }}
                                transition={{ duration: reduceMotion ? 0 : 0.25 }}
                                className={isOpen ? "mh-text" : "text-zinc-500"}
                              >
                                <ChevronDown size={19} aria-hidden="true" />
                              </motion.span>
                            </button>
                          </h4>

                          <div id={panelId}>
                            <AnimatePresence initial={false}>
                              {isOpen && (
                                <motion.div
                                  key="month-details"
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: reduceMotion ? 0 : 0.28, ease: "easeInOut" }}
                                  className="overflow-hidden"
                                >
                                  <div className="mh-border-soft mx-3.5 border-t pb-4 pt-3 sm:mx-4">
                                    {url ? (
                                      <a
                                        href={url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mh-social flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold"
                                      >
                                        Buka Google Drive <ExternalLink size={15} aria-hidden="true" />
                                      </a>
                                    ) : (
                                      <p className="flex items-center gap-2 text-xs leading-relaxed text-zinc-400">
                                        <CalendarDays size={15} className="mh-text shrink-0" aria-hidden="true" />
                                        Tautan folder {item.month.toLowerCase()} belum ditambahkan.
                                      </p>
                                    )}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </motion.li>
                      );
                    })}
                  </ul>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </section>
  );
}


// ========================================
// AKSES TEMPLATE SURAT IZIN
// ========================================

function LeaveTemplateSection() {
  const reduceMotion = useReducedMotion();
  return (
    <section id="template-surat-izin" aria-labelledby="leave-title" className="relative z-10 mx-auto max-w-5xl scroll-mt-24 px-4 py-24 sm:px-6">
      <motion.div
        variants={fadeUp}
        initial={reduceMotion ? false : "hidden"}
        whileInView="visible"
        viewport={{ once: true }}
        transition={{ duration: reduceMotion ? 0 : 0.6 }}
        className="mb-10 text-center"
      >
        <h2 id="leave-title" className="text-4xl font-bold tracking-tight text-white md:text-5xl">
          Template <span className="mh-gradient-text">Surat Izin.</span>
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-zinc-400 md:text-base">
          Buat surat permohonan izin dan unduh dalam format Word atau PDF.
        </p>
      </motion.div>

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: reduceMotion ? 0 : 0.45 }}
        className="mh-border mh-glow relative overflow-hidden rounded-3xl border bg-[#141316] p-5 sm:p-8"
      >
        <div aria-hidden="true" className="mh-top-line absolute inset-x-8 top-0 h-px" />
        <div aria-hidden="true" className="mh-bg-soft pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full blur-[75px]" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="mh-border mh-bg-soft mh-text flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border">
            <FileText size={30} aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-xl font-bold text-white">Buat surat izin</h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              Pilih jenis izin, lengkapi identitas, dan periksa pratinjau sebelum mengunduh surat.
            </p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              {["Izin Sakit", "Izin Kegiatan", "Izin Khusus"].map((label) => (
                <span key={label} className="mh-border-soft rounded-md border px-2.5 py-1 text-zinc-300">{label}</span>
              ))}
            </div>
          </div>
          <Link
            href="/surat-izin"
            className="mh-bg-solid group inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold text-[#09090B] transition hover:brightness-110 sm:w-auto"
          >
            Buat surat <ChevronRight size={18} className="transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" aria-hidden="true" />
          </Link>
        </div>
      </motion.div>
    </section>
  );
}


export default function HomePage() {
  const [activeSection, setActiveSection] =
    useState("home");
  const [scrolled, setScrolled] = useState(false);

  const reduceMotion = useReducedMotion();
  const themeStyles = useMagangTheme(reduceMotion);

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