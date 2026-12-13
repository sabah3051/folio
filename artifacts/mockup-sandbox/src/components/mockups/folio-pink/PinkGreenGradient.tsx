import { useState } from "react";
import {
  Award,
  GraduationCap,
  Briefcase,
  Compass,
  BookOpenCheck,
  ShieldCheck,
  Globe2,
  PenTool,
  Search,
  Upload,
  Sparkles,
  SlidersHorizontal,
} from "lucide-react";
import "./_group.css";

interface ServiceItem {
  id: string;
  label: string;
  orbGradient: string;
  orbShadow: string;
  icon: typeof Award;
}

const SERVICES: ServiceItem[] = [
  {
    id: "scholarships",
    label: "Scholarships",
    orbGradient: "radial-gradient(circle at 32% 28%, #ffe999 0%, #f0ad1c 48%, #b86800 100%)",
    orbShadow: "0 10px 22px -6px rgba(184, 104, 0, 0.45)",
    icon: Award,
  },
  {
    id: "programs",
    label: "Programs",
    orbGradient: "radial-gradient(circle at 32% 28%, #ffe3f2 0%, #f78bc2 48%, #c93b82 100%)",
    orbShadow: "0 10px 22px -6px rgba(201, 59, 130, 0.45)",
    icon: GraduationCap,
  },
  {
    id: "internships",
    label: "Internships",
    orbGradient: "radial-gradient(circle at 32% 28%, #9ef7d4 0%, #1cb383 50%, #0b6b4c 100%)",
    orbShadow: "0 10px 22px -6px rgba(11, 107, 76, 0.42)",
    icon: Briefcase,
  },
  {
    id: "fellowships",
    label: "Fellowships",
    orbGradient: "radial-gradient(circle at 32% 28%, #d4b8ff 0%, #7d4ee8 50%, #421d9e 100%)",
    orbShadow: "0 10px 22px -6px rgba(66, 29, 158, 0.45)",
    icon: Compass,
  },
  {
    id: "test-prep",
    label: "Test Preparation Programs",
    orbGradient: "radial-gradient(circle at 32% 28%, #ffdbf0 0%, #f47ab8 48%, #bd2d76 100%)",
    orbShadow: "0 10px 22px -6px rgba(189, 45, 118, 0.45)",
    icon: BookOpenCheck,
  },
  {
    id: "refugee-casework",
    label: "Refugee Asylum Casework Services",
    orbGradient: "radial-gradient(circle at 32% 28%, #ffc0c8 0%, #e04c63 50%, #94192e 100%)",
    orbShadow: "0 10px 22px -6px rgba(148, 25, 46, 0.44)",
    icon: ShieldCheck,
  },
  {
    id: "immigrant-casework",
    label: "Immigrant Casework Services",
    orbGradient: "radial-gradient(circle at 32% 28%, #a6f2b4 0%, #2fb852 50%, #126e2c 100%)",
    orbShadow: "0 10px 22px -6px rgba(18, 110, 44, 0.44)",
    icon: Globe2,
  },
  {
    id: "essay-assistant",
    label: "Essay Assistant",
    orbGradient: "radial-gradient(circle at 32% 28%, #ffe8f5 0%, #f997ca 46%, #d14189 100%)",
    orbShadow: "0 10px 22px -6px rgba(209, 65, 137, 0.48)",
    icon: PenTool,
  },
];

function FloatingBabyPinkCrescentStar() {
  return (
    <div className="relative mx-auto flex items-center justify-center select-none">
      <div
        className="pointer-events-none absolute -bottom-2 h-8 w-48 rounded-full blur-xl"
        style={{ background: "rgba(196, 50, 122, 0.2)" }}
      />

      <svg
        viewBox="0 0 360 360"
        className="h-[268px] w-[268px] md:h-[296px] md:w-[296px]"
        aria-label="Folio Floating Baby Pink Crescent and Star"
      >
        <defs>
          <radialGradient id="pgCrescentMain" cx="30%" cy="28%" r="78%">
            <stop offset="0%" stopColor="#fff0f8" />
            <stop offset="28%" stopColor="#ffb8dd" />
            <stop offset="65%" stopColor="#f472b6" />
            <stop offset="100%" stopColor="#c42b79" />
          </radialGradient>
          <linearGradient id="pgCrescentGloss" x1="15%" y1="0%" x2="70%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
            <stop offset="48%" stopColor="#ffe0f0" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#f472b6" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="pgMiniStarMain" cx="35%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#fff2f9" />
            <stop offset="30%" stopColor="#ffc0e1" />
            <stop offset="66%" stopColor="#f472b6" />
            <stop offset="100%" stopColor="#c42b79" />
          </radialGradient>
          <filter id="pgFloatingShadow" x="-22%" y="-22%" width="144%" height="144%">
            <feDropShadow dx="0" dy="10" stdDeviation="9" floodColor="#8a1d56" floodOpacity="0.26" />
          </filter>
          <clipPath id="pgCrescentClip">
            <path d="M214 58 A124 124 0 1 0 282 252 A96 96 0 1 1 214 58 Z" />
          </clipPath>
        </defs>

        <g filter="url(#pgFloatingShadow)">
          <path
            d="M214 58 A124 124 0 1 0 282 252 A96 96 0 1 1 214 58 Z"
            fill="url(#pgCrescentMain)"
            stroke="#b62670"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <ellipse
            cx="132"
            cy="128"
            rx="105"
            ry="68"
            transform="rotate(-24 132 128)"
            fill="url(#pgCrescentGloss)"
            clipPath="url(#pgCrescentClip)"
          />
          <path
            d="M202 69 A116 116 0 0 0 88 232"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.65"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M242 118 L256 151 L292 155 L265 179 L273 214 L242 196 L211 214 L219 179 L192 155 L228 151 Z"
            fill="url(#pgMiniStarMain)"
            stroke="#b62670"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M242 125 L253 152 L282 155 L260 175 L266 204 L242 189 L218 204 L224 175 L202 155 L231 152 Z"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.7"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </div>
  );
}

function ServiceBubble({ service }: { service: ServiceItem }) {
  const Icon = service.icon;
  return (
    <button
      type="button"
      className="group relative flex flex-col items-center text-center transition-transform duration-200 hover:-translate-y-1 focus:outline-none"
    >
      <span
        className="relative flex h-[56px] w-[56px] items-center justify-center rounded-full transition-shadow duration-200 group-hover:scale-105"
        style={{
          background: service.orbGradient,
          boxShadow: `${service.orbShadow}, inset 0 2px 3px rgba(255,255,255,0.85), inset 0 -5px 9px rgba(0,0,0,0.25)`,
          border: "1px solid rgba(255,255,255,0.65)",
        }}
      >
        <span
          className="pointer-events-none absolute top-[4px] h-[42%] w-[74%] rounded-full"
          style={{
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.88) 0%, rgba(255,255,255,0.12) 100%)",
          }}
        />
        <span
          className="pointer-events-none absolute bottom-[4px] h-[22%] w-[52%] rounded-full blur-[2px]"
          style={{ background: "rgba(255,255,255,0.35)" }}
        />
        <Icon className="relative z-10 h-6 w-6 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.32)]" />
      </span>
      <span className="mt-1.5 max-w-[152px] text-[12px] font-medium leading-tight text-[#1e242c] group-hover:text-[#b52b70] transition-colors">
        {service.label}
      </span>
    </button>
  );
}

export function PinkGreenGradient() {
  const [level, setLevel] = useState<"undergraduate" | "graduate">("undergraduate");

  return (
    <div
      className="relative min-h-screen overflow-hidden text-[#1c2129] flex flex-col"
      style={{
        fontFamily: "'Inter', -apple-system, sans-serif",
        background:
          "linear-gradient(135deg, #f3fbf4 0%, #fcf4f8 48%, #eef9f1 100%)",
      }}
    >
      {/* Soft & Blurry Green + Pink Atmospheric Gradient Clouds */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {/* Top-left soft sage / mint green cloud */}
        <div
          className="absolute -left-24 -top-20 h-[440px] w-[520px] rounded-full blur-[110px]"
          style={{
            background:
              "radial-gradient(circle, rgba(167, 232, 189, 0.72) 0%, rgba(198, 243, 212, 0.35) 55%, rgba(255,255,255,0) 80%)",
          }}
        />
        {/* Top-right soft baby-pink cloud */}
        <div
          className="absolute -right-24 -top-12 h-[460px] w-[540px] rounded-full blur-[115px]"
          style={{
            background:
              "radial-gradient(circle, rgba(251, 182, 216, 0.72) 0%, rgba(255, 214, 235, 0.38) 55%, rgba(255,255,255,0) 80%)",
          }}
        />
        {/* Bottom-left warm blush-pink cloud */}
        <div
          className="absolute -bottom-28 left-[10%] h-[420px] w-[520px] rounded-full blur-[120px]"
          style={{
            background:
              "radial-gradient(circle, rgba(253, 194, 224, 0.65) 0%, rgba(255, 224, 240, 0.3) 55%, rgba(255,255,255,0) 80%)",
          }}
        />
        {/* Bottom-right soft matcha / pistachio green cloud */}
        <div
          className="absolute -bottom-24 right-[6%] h-[440px] w-[540px] rounded-full blur-[120px]"
          style={{
            background:
              "radial-gradient(circle, rgba(158, 227, 184, 0.68) 0%, rgba(204, 245, 218, 0.32) 55%, rgba(255,255,255,0) 80%)",
          }}
        />
        {/* Gentle luminous pearl halo behind center so crescent & star read crisply */}
        <div
          className="absolute left-1/2 top-1/2 h-[380px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[90px]"
          style={{
            background:
              "radial-gradient(circle, rgba(255, 255, 255, 0.72) 0%, rgba(255, 255, 255, 0.2) 65%, rgba(255,255,255,0) 100%)",
          }}
        />
      </div>

      {/* Frosted Glass Aqua Top Bar */}
      <header className="relative z-20 w-full">
        <div
          className="w-full border-b border-[#d9c3cf]/80 backdrop-blur-md"
          style={{
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.82) 0%, rgba(247,235,242,0.72) 100%)",
            boxShadow: "0 2px 8px rgba(120, 60, 95, 0.07)",
          }}
        >
          <div className="mx-auto flex max-w-[1040px] flex-wrap items-center justify-center gap-2 px-3 py-2">
            {/* Undergrad / Graduate Toggle */}
            <div
              className="inline-flex rounded-full border border-[#cfa8be] p-[2px] text-[11px] font-semibold"
              style={{
                background: "linear-gradient(180deg, #ebd6e2 0%, #fbf2f7 100%)",
              }}
            >
              <button
                type="button"
                onClick={() => setLevel("undergraduate")}
                className={`rounded-full px-2.5 py-0.5 transition ${
                  level === "undergraduate"
                    ? "text-white shadow-sm"
                    : "text-[#4a3543] hover:text-[#c4327a]"
                }`}
                style={
                  level === "undergraduate"
                    ? {
                        background:
                          "linear-gradient(180deg, #ffbddf 0%, #f472b6 55%, #db3d8c 100%)",
                      }
                    : undefined
                }
              >
                Undergrad
              </button>
              <button
                type="button"
                onClick={() => setLevel("graduate")}
                className={`rounded-full px-2.5 py-0.5 transition ${
                  level === "graduate"
                    ? "text-white shadow-sm"
                    : "text-[#4a3543] hover:text-[#c4327a]"
                }`}
                style={
                  level === "graduate"
                    ? {
                        background:
                          "linear-gradient(180deg, #ffbddf 0%, #f472b6 55%, #db3d8c 100%)",
                      }
                    : undefined
                }
              >
                Graduate
              </button>
            </div>

            {/* Search Input */}
            <div className="relative flex-1 min-w-[220px] max-w-[360px]">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9a6b83]" />
              <input
                type="text"
                readOnly
                placeholder="Search scholarships, programs, internships..."
                className="h-[28px] w-full rounded-full border border-[#cfa8be] bg-white/95 pl-8 pr-[78px] text-[12px] text-[#1c2129] placeholder:text-[#9b8190] focus:border-[#f472b6] focus:outline-none"
                style={{ boxShadow: "inset 0 1px 3px rgba(140,45,95,0.09)" }}
              />
              <span className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-full bg-[#fdf0f6] px-2 py-0.5 text-[10.5px] font-medium text-[#b53072]">
                <SlidersHorizontal className="h-2.5 w-2.5" />
                Options
              </span>
            </div>

            {/* Upload Pills */}
            <button
              type="button"
              className="inline-flex h-[28px] items-center gap-1 rounded-full border border-[#cfa8be] px-2.5 text-[11.5px] font-medium text-[#3b2935] hover:text-[#c4327a]"
              style={{
                background: "linear-gradient(180deg, #ffffff 0%, #f6e7f0 100%)",
              }}
            >
              <Upload className="h-3 w-3" />
              Resume
            </button>
            <button
              type="button"
              className="inline-flex h-[28px] items-center gap-1 rounded-full border border-[#cfa8be] px-2.5 text-[11.5px] font-medium text-[#3b2935] hover:text-[#c4327a]"
              style={{
                background: "linear-gradient(180deg, #ffffff 0%, #f6e7f0 100%)",
              }}
            >
              <Upload className="h-3 w-3" />
              Transcript
            </button>

            {/* Baby-Pink Glossy Get Insights Button */}
            <button
              type="button"
              className="inline-flex h-[28px] items-center gap-1.5 rounded-full px-3.5 text-[11.5px] font-semibold text-white"
              style={{
                background:
                  "linear-gradient(180deg, #ffc4e3 0%, #f472b6 52%, #db3d8c 100%)",
                boxShadow:
                  "0 2px 7px rgba(219, 61, 140, 0.35), inset 0 1px 1px rgba(255,255,255,0.8)",
              }}
            >
              <Sparkles className="h-3 w-3" />
              Get Insights
            </button>
          </div>
        </div>
      </header>

      {/* Hero Composition */}
      <main className="relative z-10 mx-auto flex w-full max-w-[980px] flex-1 flex-col items-center justify-center px-4 py-4">
        <h1
          className="text-center text-[44px] leading-[1.02] tracking-[-0.03em] text-[#11151b] font-bold select-none"
          style={{
            fontFamily: "'EB Garamond', Georgia, serif",
            transform: "scaleX(0.9)",
          }}
        >
          The center of your
          <br />
          academic journey.
        </h1>

        <div className="relative mt-2 flex h-[425px] w-[760px] items-center justify-center">
          <FloatingBabyPinkCrescentStar />
          {SERVICES.map((service, idx) => {
            const anglesDeg = [-130, -163, 163, 130, -50, -17, 17, 50];
            const rad = (anglesDeg[idx] * Math.PI) / 180;
            const rx = 258;
            const ry = 195;
            const x = Math.round(Math.cos(rad) * rx);
            const y = Math.round(Math.sin(rad) * ry);
            return (
              <div
                key={service.id}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                style={{ marginLeft: `${x}px`, marginTop: `${y}px` }}
              >
                <ServiceBubble service={service} />
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}

export default PinkGreenGradient;
