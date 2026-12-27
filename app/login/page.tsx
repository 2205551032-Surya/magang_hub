"use client";

import {
  useEffect,
  useState,
  type CSSProperties,
  type FormEvent,
} from "react";

import Image from "next/image";

import {
  motion,
  AnimatePresence,
} from "framer-motion";
import { useReducedMotion } from "../components/use-reduced-motion";

import {
  ArrowRight,
  UserRound,
  LockKeyhole,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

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

// API autentikasi admin tunggal di server.
const AUTH_CONFIG = {
  enabled: true,
  endpoint: "/api/auth/login",
  redirect: "/dashboard",
};

// ========================================
// LOGIN STYLES
// ========================================

function LoginStyles() {
  return (
    <style>{`
      @property --login-primary {
        syntax: "<color>";
        inherits: true;
        initial-value: #F97316;
      }

      @property --login-light {
        syntax: "<color>";
        inherits: true;
        initial-value: #FDBA74;
      }

      @property --login-dark {
        syntax: "<color>";
        inherits: true;
        initial-value: #C2410C;
      }

      .login-theme {
        color-scheme: dark;

        transition:
          --login-primary 1200ms ease-in-out,
          --login-light 1200ms ease-in-out,
          --login-dark 1200ms ease-in-out;
      }

      .login-theme ::selection {
        background: var(--login-primary);
        color: #09090B;
      }

      .login-theme :focus-visible {
        outline: 2px solid var(--login-primary);
        outline-offset: 4px;
      }

      /* TEXT */

      .login-text {
        color: var(--login-primary);
      }

      .login-text-light {
        color: var(--login-light);
      }

      .login-gradient-text {
        background: linear-gradient(
          120deg,
          var(--login-primary),
          var(--login-light)
        );

        background-clip: text;
        -webkit-background-clip: text;
        color: transparent;
        -webkit-text-fill-color: transparent;
      }

      /* BACKGROUND */

      .login-background {
        background:
          radial-gradient(
            ellipse at top right,
            color-mix(
              in srgb,
              var(--login-primary) 12%,
              transparent
            ),
            transparent 45%
          ),
          radial-gradient(
            ellipse at bottom left,
            color-mix(
              in srgb,
              var(--login-dark) 10%,
              transparent
            ),
            transparent 45%
          ),
          #09090B;
      }

      .login-grid {
        background-image:
          linear-gradient(
            var(--login-primary) 1px,
            transparent 1px
          ),
          linear-gradient(
            90deg,
            var(--login-primary) 1px,
            transparent 1px
          );

        background-size: 48px 48px;
        opacity: 0.035;

        mask-image: radial-gradient(
          ellipse at center,
          black,
          transparent 80%
        );
      }

      .login-soft {
        background-color: color-mix(
          in srgb,
          var(--login-primary) 10%,
          transparent
        );
      }

      /* BORDER */

      .login-border {
        border-color: color-mix(
          in srgb,
          var(--login-primary) 25%,
          transparent
        );
      }

      .login-card {
        border-color: color-mix(
          in srgb,
          var(--login-primary) 24%,
          transparent
        );

        box-shadow:
          0 25px 80px rgba(0, 0, 0, 0.5),
          0 0 60px color-mix(
            in srgb,
            var(--login-primary) 5%,
            transparent
          );
      }

      .login-top-line {
        background: linear-gradient(
          90deg,
          transparent,
          var(--login-primary),
          var(--login-light),
          transparent
        );
      }

      /* FORM INPUT */

      .login-input {
        background: #09090B;
        border: 1px solid #303036;

        transition:
          border-color 300ms ease,
          box-shadow 300ms ease;
      }

      .login-input:focus-within {
        border-color: var(--login-primary);

        box-shadow: 0 0 0 3px color-mix(
          in srgb,
          var(--login-primary) 10%,
          transparent
        );
      }

      .login-input:focus-within .input-icon {
        color: var(--login-primary);
      }

      .login-input input:focus-visible {
        outline: none;
      }

      .login-input input:-webkit-autofill {
        -webkit-box-shadow:
          0 0 0 1000px #09090B inset;

        -webkit-text-fill-color: #FFFFFF;
        caret-color: #FFFFFF;
      }

      /* LOGIN BUTTON */

      .login-button {
        background: var(--login-primary);
        color: #09090B;

        box-shadow: 0 8px 28px color-mix(
          in srgb,
          var(--login-primary) 20%,
          transparent
        );

        transition:
          background-color 300ms ease,
          box-shadow 300ms ease,
          transform 300ms ease;
      }

      .login-button:hover:not(:disabled) {
        background: var(--login-light);

        box-shadow: 0 8px 35px color-mix(
          in srgb,
          var(--login-primary) 35%,
          transparent
        );

        transform: translateY(-2px);
      }

      .login-button:active:not(:disabled) {
        transform: translateY(0);
      }

      .login-checkbox {
        accent-color: var(--login-primary);
      }

      .login-back:hover {
        color: var(--login-primary);
      }

      /* ANIMATED CHART */

      .login-chart-bar {
        transform-box: fill-box;
        transform-origin: center bottom;

        animation:
          loginBarGrow 7s ease-in-out infinite;
      }

      .login-chart-line {
        stroke-dasharray: 1;
        stroke-dashoffset: 1;

        animation:
          loginLineDraw 9s ease-in-out infinite;
      }

      @keyframes loginBarGrow {
        0%, 100% {
          transform: scaleY(0.3);
          opacity: 0.03;
        }

        40%, 70% {
          transform: scaleY(1);
          opacity: 0.15;
        }
      }

      @keyframes loginLineDraw {
        0% {
          stroke-dashoffset: 1;
          opacity: 0;
        }

        20% {
          opacity: 0.3;
        }

        60%, 80% {
          stroke-dashoffset: 0;
          opacity: 0.3;
        }

        100% {
          stroke-dashoffset: 0;
          opacity: 0;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .login-theme {
          transition: none;
        }

        .login-chart-bar {
          animation: none;
          opacity: 0.08;
        }

        .login-chart-line {
          animation: none;
          stroke-dashoffset: 0;
          opacity: 0.15;
        }

        .login-button {
          transition: none;
        }

        .login-button:hover:not(:disabled) {
          transform: none;
        }
      }
    `}</style>
  );
}

// ========================================
// ANIMATED BACKGROUND
// ========================================

function LoginBackground() {
  const bars = [
    100, 170, 130, 240,
    190, 280, 220, 350,
    290, 410, 340, 470,
    400, 520, 450, 590,
  ];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* GRID PATTERN */}

      <div className="login-grid absolute inset-0" />

      {/* BAR CHART */}

      <svg
        viewBox="0 0 1440 650"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 h-[65%] w-full"
      >
        <defs>
          <linearGradient
            id="login-bar-gradient"
            x1="0%"
            y1="0%"
            x2="0%"
            y2="100%"
          >
            <stop
              offset="0%"
              stopColor="var(--login-primary)"
            />

            <stop
              offset="100%"
              stopColor="var(--login-dark)"
            />
          </linearGradient>
        </defs>

        {bars.map((height, index) => (
          <rect
            key={index}
            x={20 + index * 90}
            y={650 - height}
            width={55}
            height={height}
            rx={5}
            fill="url(#login-bar-gradient)"
            className="login-chart-bar"
            style={{
              animationDelay: `${index * 0.25}s`,
            }}
          />
        ))}

        {/* LINE CHART */}

        <path
          d="M-20 560 L100 490 L220 530 L340 420 L460 450 L580 340 L700 380 L820 260 L940 310 L1060 190 L1180 220 L1300 100 L1460 45"
          fill="none"
          stroke="var(--login-primary)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength="1"
          vectorEffect="non-scaling-stroke"
          className="login-chart-line"
        />
      </svg>

      {/* DARK OVERLAY */}

      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(9,9,11,0.75)_0%,transparent_85%)]" />

      {/* AMBIENT GLOW */}

      <div className="login-soft absolute -left-32 top-0 h-[400px] w-[400px] rounded-full blur-[150px]" />

      <div className="login-soft absolute -bottom-32 -right-32 h-[400px] w-[400px] rounded-full blur-[150px]" />
    </div>
  );
}

// ========================================
// LOGIN PAGE
// ========================================

export default function LoginPage() {
  const reduceMotion = useReducedMotion();

  // ========================================
  // STATE
  // ========================================

  const [themeIndex, setThemeIndex] = useState(0);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [rememberMe, setRememberMe] =
    useState(false);

  const [isLoading, setIsLoading] =
    useState(false);

  const [error, setError] = useState("");

  const currentTheme = THEMES[themeIndex];

  // ========================================
  // AUTOMATIC THEME CHANGE
  // ========================================

  useEffect(() => {
    if (reduceMotion) return;

    const timer = window.setInterval(() => {
      setThemeIndex(
        (previous) =>
          (previous + 1) % THEMES.length
      );
    }, THEME_INTERVAL);

    return () => {
      window.clearInterval(timer);
    };
  }, [reduceMotion]);

  // ========================================
  // DYNAMIC CSS VARIABLES
  // ========================================

  const themeStyles = {
    "--login-primary": currentTheme.primary,
    "--login-light": currentTheme.light,
    "--login-dark": currentTheme.dark,
  } as CSSProperties;

  // ========================================
  // LOGIN HANDLER
  // ========================================

  const handleLogin = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (isLoading) return;

    setError("");

    const normalizedUsername = username.trim();

    // VALIDATION

    if (!normalizedUsername) {
      setError("Silakan masukkan username.");
      return;
    }

    if (!password) {
      setError("Silakan masukkan password.");
      return;
    }

    // BACKEND BELUM TERSEDIA

    if (!AUTH_CONFIG.enabled) {
      setError(
        "Sistem autentikasi belum tersedia."
      );

      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(
        AUTH_CONFIG.endpoint,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          credentials: "same-origin",

          body: JSON.stringify({
            username: normalizedUsername,
            password,
            rememberMe,
          }),
        }
      );

      const data = await response
        .json()
        .catch(() => null);

      if (!response.ok || data?.success !== true) {
        setError(
          data?.message ||
            "Username atau password salah."
        );

        return;
      }

      // Backend harus membuat session yang valid
      // sebelum pengguna diarahkan ke dashboard.

      // Reload document so the dashboard always reads the new server session.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign(
        AUTH_CONFIG.redirect
      );
    } catch {
      setError(
        "Tidak dapat terhubung ke server. Silakan coba kembali."
      );
    } finally {
      setIsLoading(false);
    }
  };

  // ========================================
  // RENDER PAGE
  // ========================================

  return (
    <main
      style={themeStyles}
      className="login-theme login-background relative flex min-h-[100svh] flex-col overflow-hidden text-white"
    >
      <LoginStyles />

      <LoginBackground />

      {/* ========================================
          MAIN LOGIN CONTENT
      ======================================== */}

      <section className="relative z-10 flex flex-1 items-center justify-center px-5 py-10 sm:py-12">
        <motion.div
          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                  y: 25,
                }
          }
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.65,
            ease: "easeOut",
          }}
          className="w-full max-w-[420px]"
        >
          {/* ========================================
              BRAND LOGO
          ======================================== */}

          <div className="mb-8 flex flex-col items-center text-center">
            <Image
              src="/logo.png"
              alt="Logo MagangHub"
              width={105}
              height={80}
              priority
              className="h-[72px] w-auto object-contain"
            />

            <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
              MagangHub
            </h1>

            <p className="login-text-light mt-2 text-xs font-medium tracking-wide sm:text-sm">
              BPS Kabupaten Karangasem
            </p>
          </div>

          {/* ========================================
              LOGIN CARD
          ======================================== */}

          <div className="login-card relative overflow-hidden rounded-[28px] border bg-[#141316]/95 p-6 backdrop-blur-xl sm:p-8">
            {/* TOP DECORATIVE LINE */}

            <div
              aria-hidden="true"
              className="login-top-line absolute inset-x-6 top-0 h-px opacity-80"
            />

            {/* LOGIN TITLE */}

            <div className="mb-7 text-center">
              <div className="login-border login-soft login-text mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border">
                <LockKeyhole
                  size={23}
                  strokeWidth={1.8}
                />
              </div>

              <h2 className="text-2xl font-bold tracking-tight">
                Selamat Datang
              </h2>

              <p className="mt-2 text-sm leading-6 text-zinc-400">
                Silakan masuk untuk mengelola
                kegiatan MagangHub.
              </p>
            </div>

            {/* ========================================
                ERROR MESSAGE
            ======================================== */}

            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{
                    opacity: 0,
                    y: reduceMotion ? 0 : -8,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  exit={{
                    opacity: 0,
                  }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.2,
                  }}
                  role="alert"
                  className="mb-5 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm leading-6 text-red-400"
                >
                  <AlertCircle
                    size={18}
                    className="mt-1 shrink-0"
                  />

                  <span>{error}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ========================================
                LOGIN FORM
            ======================================== */}

            <form
              onSubmit={handleLogin}
              noValidate
              className="space-y-5"
            >
              {/* USERNAME */}

              <div>
                <label
                  htmlFor="username"
                  className="mb-2 block text-sm font-medium text-zinc-300"
                >
                  Username
                </label>

                <div className="login-input flex items-center gap-3 rounded-xl px-4">
                  <UserRound
                    size={18}
                    strokeWidth={1.7}
                    className="input-icon shrink-0 text-zinc-500 transition-colors"
                  />

                  <input
                    id="username"
                    name="username"
                    type="text"
                    autoComplete="username"
                    placeholder="Masukkan username"
                    value={username}
                    onChange={(event) => {
                      setUsername(event.target.value);

                      if (error) {
                        setError("");
                      }
                    }}
                    disabled={isLoading}
                    required
                    className="min-w-0 flex-1 bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-zinc-600 disabled:opacity-60"
                  />
                </div>
              </div>

              {/* PASSWORD */}

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-zinc-300"
                >
                  Password
                </label>

                <div className="login-input flex items-center gap-3 rounded-xl px-4">
                  <LockKeyhole
                    size={18}
                    strokeWidth={1.7}
                    className="input-icon shrink-0 text-zinc-500 transition-colors"
                  />

                  <input
                    id="password"
                    name="password"
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    autoComplete="current-password"
                    placeholder="Masukkan password"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);

                      if (error) {
                        setError("");
                      }
                    }}
                    disabled={isLoading}
                    required
                    className="min-w-0 flex-1 bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-zinc-600 disabled:opacity-60"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword(
                        (previous) => !previous
                      )
                    }
                    aria-label={
                      showPassword
                        ? "Sembunyikan password"
                        : "Tampilkan password"
                    }
                    aria-pressed={showPassword}
                    className="login-back flex shrink-0 items-center justify-center rounded p-1 text-zinc-500 transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              {/* REMEMBER ME */}

              <div className="flex items-center justify-between">
                <label className="flex cursor-pointer select-none items-center gap-2.5">
                  <input
                    type="checkbox"
                    name="rememberMe"
                    checked={rememberMe}
                    disabled={isLoading}
                    onChange={(event) =>
                      setRememberMe(
                        event.target.checked
                      )
                    }
                    className="login-checkbox h-4 w-4 cursor-pointer rounded"
                  />

                  <span className="text-xs text-zinc-400">
                    Ingat saya
                  </span>
                </label>
              </div>

              {/* LOGIN BUTTON */}

              <button
                type="submit"
                disabled={isLoading}
                aria-busy={isLoading}
                className="login-button flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <LoaderCircle
                      size={19}
                      className="animate-spin motion-reduce:animate-none"
                    />

                    Memproses...
                  </>
                ) : (
                  <>
                    Masuk

                    <ArrowRight
                      size={18}
                      strokeWidth={2}
                    />
                  </>
                )}
              </button>
            </form>

            {/* ========================================
                INTERNAL ACCESS INFORMATION
            ======================================== */}

            <div className="mt-7 border-t border-white/[0.07] pt-5">
              <div className="flex items-center justify-center gap-2 text-xs text-zinc-500">
                <ShieldCheck
                  size={15}
                  strokeWidth={1.7}
                  className="login-text opacity-70"
                />

                Khusus administrator MagangHub
              </div>
            </div>
          </div>

          {/* ========================================
              HELP INFORMATION
          ======================================== */}
        </motion.div>
      </section>
    </main>
  );
}
