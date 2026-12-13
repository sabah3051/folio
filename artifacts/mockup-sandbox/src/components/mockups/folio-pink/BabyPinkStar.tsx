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
    orbShadow: "0 10px 22px -6px rgba(184, 104, 0, 0.48)",
    icon: Award,
  },
  {
    id: "programs",
    label: "Programs",
    orbGradient: "radial-gradient(circle at 32% 28%, #ffe3f2 0%, #f78bc2 48%, #c93b82 100%)",
    orbShadow: "0 10px 22px -6px rgba(201, 59, 130, 0.48)",
    icon: GraduationCap,
  },
  {
    id: "internships",
    label: "Internships",
    orbGradient: "radial-gradient(circle at 32% 28%, #9ef7d4 0%, #1cb383 50%, #0b6b4c 100%)",
    orbShadow: "0 10px 22px -6px rgba(11, 107, 76, 0.45)",
    icon: Briefcase,
  },
  {
    id: "fellowships",
    label: "Fellowships",
    orbGradient: "radial-gradient(circle at 32% 28%, #d4b8ff 0%, #7d4ee8 50%, #421d9e 100%)",
    orbShadow: "0 10px 22px -6px rgba(66, 29, 158, 0.48)",
    icon: Compass,
  },
  {
    id: "test-prep",
    label: "Test Preparation Programs",
    orbGradient: "radial-gradient(circle at 32% 28%, #ffdbf0 0%, #f47ab8 48%, #bd2d76 100%)",
    orbShadow: "0 10px 22px -6px rgba(189, 45, 118, 0.48)",
    icon: BookOpenCheck,
  },
  {
    id: "refugee-casework",
    label: "Refugee Asylum Casework Services",
    orbGradient: "radial-gradient(circle at 32% 28%, #ffc0c8 0%, #e04c63 50%, #94192e 100%)",
    orbShadow: "0 10px 22px -6px rgba(148, 25, 46, 0.46)",
    icon: ShieldCheck,
  },
  {
    id: "immigrant-casework",
    label: "Immigrant Casework Services",
    orbGradient: "radial-gradient(circle at 32% 28%, #a6f2b4 0%, #2fb852 50%, #126e2c 100%)",
    orbShadow: "0 10px 22px -6px rgba(18, 110, 44, 0.46)",
    icon: Globe2,
  },
  {
    id: "essay-assistant",
    label: "Essay Assistant",
    orbGradient: "radial-gradient(circle at 32% 28%, #ffe8f5 0%, #f997ca 46%, #d14189 100%)",
    orbShadow: "0 10px 22px -6px rgba(209, 65, 137, 0.5)",
    icon: PenTool,
  },
];

function AquaBabyPinkStarDisc() {
  return (
    <div className="relative mx-auto flex items-center justify-center select-none">
      <div
        className="pointer-events-none absolute -bottom-3 h-8 w-56 rounded-full blur-xl"
        style={{ background: "rgba(180, 75, 130, 0.22)" }}
      />

      <svg
        viewBox="0 0 360 360"
        className="h-[268px] w-[268px] md:h-[288px] md:w-[288px] drop-shadow-[0_12px_22px_rgba(140,45,95,0.2)]"
        aria-label="Folio Baby Pink Star Disc"
      >
        <defs>
          <radialGradient id="pinkDiscSurface" cx="42%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="56%" stopColor="#fdf7fa" />
            <stop offset="86%" stopColor="#f0e2ea" />
            <stop offset="96%" stopColor="#dfc9d6" />
            <stop offset="100%" stopColor="#b99cad" />
          </radialGradient>
          <linearGradient id="pinkDiscSheen" x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.88" />
            <stop offset="35%" stopColor="#ffdbf0" stopOpacity="0.22" />
            <stop offset="65%" stopColor="#ffffff" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#e8bfd6" stopOpacity="0.34" />
          </linearGradient>
          <radialGradient id="babyPinkStarMain" cx="38%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#ffeaf5" />
            <stop offset="28%" stopColor="#ffb3d9" />
            <stop offset="62%" stopColor="#f472b6" />
            <stop offset="100%" stopColor="#c72f7d" />
          </radialGradient>
          <linearGradient id="babyPinkStarGloss" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
            <stop offset="55%" stopColor="#ffe4f2" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#f472b6" stopOpacity="0.0" />
          </linearGradient>
          <filter id="pinkStarShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#9d1c60" floodOpacity="0.32" />
          </filter>
          <clipPath id="starGlossClip">
            <path d="M180 62 L212 132 L288 141 L231 193 L247 268 L180 231 L113 268 L129 193 L72 141 L148 132 Z" />
          </clipPath>
        </defs>

        {/* Brushed silver-pearl disc */}
        <circle cx="180" cy="180" r="168" fill="url(#pinkDiscSurface)" stroke="#c7aebd" strokeWidth="2.5" />
        <circle cx="180" cy="180" r="165" fill="url(#pinkDiscSheen)" />
        <circle cx="180" cy="180" r="161" fill="none" stroke="#ffffff" strokeOpacity="0.92" strokeWidth="1.5" />

        {/* Sculptural 3D Glossy Baby-Pink Star */}
        <g filter="url(#pinkStarShadow)">
          <path
            d="M180 62 L212 132 L288 141 L231 193 L247 268 L180 231 L113 268 L129 193 L72 141 L148 132 Z"
            fill="url(#babyPinkStarMain)"
            stroke="#b62670"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Inner glossy Aqua dome highlight */}
          <ellipse
            cx="180"
            cy="126"
            rx="96"
            ry="58"
            fill="url(#babyPinkStarGloss)"
            clipPath="url(#starGlossClip)"
          />
          {/* Crisp inner white rim */}
          <path
            d="M180 71 L208 134 L276 142 L225 189 L239 257 L180 224 L121 257 L135 189 L84 142 L152 134 Z"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.62"
            strokeWidth="2"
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
          border: "1px solid rgba(255,255,255,0.6)",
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
      <span className="mt-1.5 max-w-[152px] text-[12px] font-medium leading-tight text-[#232933] group-hover:text-[#c4327a] transition-colors">
        {service.label}
      </span>
    </button>
  );
}

export function BabyPinkStar() {
  const [level, setLevel] = useState<"undergraduate" | "graduate">("undergraduate");

  return (
    <div
      className="min-h-screen bg-white text-[#1c2129] flex flex-col"
      style={{ fontFamily: "'Inter', -apple-system, sans-serif" }}
    >
      {/* Baby-Pink Accented Brushed Aqua Top Bar */}
      <header className="w-full bg-white">
        <div
          className="w-full border-b border-[#d4b8c8]"
          style={{
            background:
              "linear-gradient(180deg, #fff9fc 0%, #f5e6ef 55%, #ebd5e2 100%)",
            boxShadow: "0 2px 5px rgba(140,45,95,0.08)",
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
                className="h-[28px] w-full rounded-full border border-[#cfa8be] bg-white pl-8 pr-[78px] text-[12px] text-[#1c2129] placeholder:text-[#9b8190] focus:border-[#f472b6] focus:outline-none"
                style={{ boxShadow: "inset 0 1px 3px rgba(140,45,95,0.1)" }}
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
      <main className="mx-auto flex w-full max-w-[980px] flex-1 flex-col items-center justify-center px-4 py-4">
        <h1
          className="text-center text-[44px] leading-[1.02] tracking-[-0.03em] text-[#11151b] font-normal select-none"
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
          <AquaBabyPinkStarDisc />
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

export default BabyPinkStar;
