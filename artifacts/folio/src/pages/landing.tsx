import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  Award,
  GraduationCap,
  Briefcase,
  Compass,
  BookOpenCheck,
  ShieldCheck,
  Globe2,
  PenTool,
  ArrowRight,
  CheckCircle2,
  MessagesSquare,
  Plus,
  X,
} from "lucide-react";
import {
  useGetDashboardSummary,
  useCreateCounselorSession,
  useCreateCaseTask,
  getListCounselorSessionsQueryKey,
  getListCaseTasksQueryKey,
  getGetDashboardSummaryQueryKey,
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

interface ServiceItem {
  id: string;
  label: string;
  shortLabel: string;
  side: "left" | "right";
  offsetClass: string;
  orbGradient: string;
  orbShadow: string;
  icon: typeof Award;
  persona: "counselor" | "caseworker" | "essayist";
  taskCategory: "essay" | "financial_aid" | "recommendations" | "testing" | "deadline" | "campus_fit";
  summary: string;
  highlights: { name: string; detail: string }[];
  defaultTaskTitle: string;
  directRoute?: string;
  directRouteLabel?: string;
}

const SERVICES: ServiceItem[] = [
  // Left arc (top to bottom)
  {
    id: "scholarships",
    label: "Search for Scholarships",
    shortLabel: "Scholarships",
    side: "left",
    offsetClass: "lg:translate-x-10",
    orbGradient: "radial-gradient(circle at 32% 28%, #ffe999 0%, #f0ad1c 48%, #b86800 100%)",
    orbShadow: "0 10px 22px -6px rgba(184, 104, 0, 0.55)",
    icon: Award,
    persona: "caseworker",
    taskCategory: "financial_aid",
    summary:
      "Find merit, need-based, first-generation, and community scholarships that match your background and intended major.",
    highlights: [
      { name: "QuestBridge National College Match", detail: "Full four-year scholarships for high-achieving, low-income seniors." },
      { name: "The Gates Scholarship", detail: "Last-dollar scholarship covering full cost of attendance for Pell-eligible students." },
      { name: "Jack Kent Cooke College Scholarship", detail: "Up to $55,000 per year plus personalized academic advising." },
    ],
    defaultTaskTitle: "Shortlist 5 target scholarships and note deadlines",
  },
  {
    id: "programs",
    label: "Programs to Apply To",
    shortLabel: "Programs",
    side: "left",
    offsetClass: "lg:-translate-x-5",
    orbGradient: "radial-gradient(circle at 32% 28%, #9be3ff 0%, #2492e8 50%, #0d4fa6 100%)",
    orbShadow: "0 10px 22px -6px rgba(13, 79, 166, 0.52)",
    icon: GraduationCap,
    persona: "counselor",
    taskCategory: "campus_fit",
    summary:
      "Explore free summer enrichment, bridge programs, pre-college academies, and college-access cohorts.",
    highlights: [
      { name: "LEDA Scholars Program", detail: "Free summer institute at Princeton with year-round college guidance." },
      { name: "MITES Summer & Semester", detail: "Tuition-free STEM immersion programs hosted by MIT." },
      { name: "Telluride Association Summer Seminar", detail: "Free six-week humanities and critical-thinking seminar." },
    ],
    defaultTaskTitle: "Research 3 summer or bridge programs aligned with intended major",
  },
  {
    id: "internships",
    label: "Internships to Apply To",
    shortLabel: "Internships",
    side: "left",
    offsetClass: "lg:-translate-x-5",
    orbGradient: "radial-gradient(circle at 32% 28%, #9ef7d4 0%, #1cb383 50%, #0b6b4c 100%)",
    orbShadow: "0 10px 22px -6px rgba(11, 107, 76, 0.5)",
    icon: Briefcase,
    persona: "counselor",
    taskCategory: "campus_fit",
    summary:
      "Discover paid high school and early-college internships in research labs, civic offices, clinics, and studios.",
    highlights: [
      { name: "Bank of America Student Leaders", detail: "Paid 8-week nonprofit internship plus national leadership summit." },
      { name: "NASA OSTEM High School Internships", detail: "Paid research and engineering placements across NASA centers." },
      { name: "Local Municipal & Lab Placements", detail: "City council, public health, and university lab outreach templates." },
    ],
    defaultTaskTitle: "Prepare resume and apply to 2 summer internships",
  },
  {
    id: "fellowships",
    label: "Fellowships to Apply To",
    shortLabel: "Fellowships",
    side: "left",
    offsetClass: "lg:translate-x-10",
    orbGradient: "radial-gradient(circle at 32% 28%, #d4b8ff 0%, #7d4ee8 50%, #421d9e 100%)",
    orbShadow: "0 10px 22px -6px rgba(66, 29, 158, 0.52)",
    icon: Compass,
    persona: "counselor",
    taskCategory: "deadline",
    summary:
      "Target leadership, civic, and research fellowships with mentorship, stipends, and cohort communities.",
    highlights: [
      { name: "Posse Foundation Leadership Fellowship", detail: "Full-tuition leadership scholarship with cohort support." },
      { name: "Civics Unplugged Fellowship", detail: "Civic innovation fellowship and micro-grants for student builders." },
      { name: "Rise Global Fellowship", detail: "Lifetime benefits including tuition support and mentorship for ages 15–17." },
    ],
    defaultTaskTitle: "Review fellowship eligibility and recommendation requirements",
  },
  // Right arc (top to bottom)
  {
    id: "test-prep",
    label: "Free Test Preparation Programs",
    shortLabel: "Test Prep",
    side: "right",
    offsetClass: "lg:-translate-x-10",
    orbGradient: "radial-gradient(circle at 32% 28%, #a6d8ff 0%, #2a7be0 50%, #103e8a 100%)",
    orbShadow: "0 10px 22px -6px rgba(16, 62, 138, 0.52)",
    icon: BookOpenCheck,
    persona: "caseworker",
    taskCategory: "testing",
    summary:
      "Access 100% free SAT, ACT, AP, and TOEFL/Duolingo English Test preparation, tutoring, and fee waivers.",
    highlights: [
      { name: "Official SAT Prep on Khan Academy", detail: "Free personalized practice linked to College Board Bluebook exams." },
      { name: "Schoolhouse.world Free Tutoring", detail: "Live small-group SAT and AP bootcamps led by certified peer tutors." },
      { name: "SAT / ACT Fee Waivers", detail: "Covers up to two tests plus free score sends and application waivers." },
    ],
    defaultTaskTitle: "Set up free Khan Academy & Schoolhouse test prep schedule",
  },
  {
    id: "refugee-casework",
    label: "Refugee Asylum Casework Services",
    shortLabel: "Refugee Casework",
    side: "right",
    offsetClass: "lg:translate-x-5",
    orbGradient: "radial-gradient(circle at 32% 28%, #ffc0c8 0%, #e04c63 50%, #94192e 100%)",
    orbShadow: "0 10px 22px -6px rgba(148, 25, 46, 0.5)",
    icon: ShieldCheck,
    persona: "caseworker",
    taskCategory: "financial_aid",
    summary:
      "Dedicated casework guidance for refugee and asylum-seeking students navigating credential evaluation, residency, aid, and documentation.",
    highlights: [
      { name: "FAFSA Eligible Noncitizen Guidance", detail: "Step-by-step verification for refugees, asylees, and humanitarian parolees." },
      { name: "Credential & Transcript Support", detail: "Navigating missing high school transcripts and free WES Gateway evaluations." },
      { name: "Resettlement & Higher-Ed Partners", detail: "Connect with IRC, HIAS, USAHello, and campus sanctuary advisors." },
    ],
    defaultTaskTitle: "Gather refugee/asylee aid documentation & transcript evaluation plan",
  },
  {
    id: "immigrant-casework",
    label: "Immigrant Casework Services",
    shortLabel: "Immigrant Casework",
    side: "right",
    offsetClass: "lg:translate-x-5",
    orbGradient: "radial-gradient(circle at 32% 28%, #a6f2b4 0%, #2fb852 50%, #126e2c 100%)",
    orbShadow: "0 10px 22px -6px rgba(18, 110, 44, 0.5)",
    icon: Globe2,
    persona: "caseworker",
    taskCategory: "financial_aid",
    summary:
      "Practical admissions and financial-aid casework for first-generation, mixed-status, DACA, TPS, and immigrant families.",
    highlights: [
      { name: "State Aid & In-State Tuition Maps", detail: "Check state-level aid (e.g., CADAA, NYS DREAM, TASFA) and institutional policies." },
      { name: "TheDream.US & Immigrants Rising", detail: "Scholarships and college-access guides open regardless of immigration status." },
      { name: "Family Financial Aid Translation", detail: "Plain-language checklists for CSS Profile, tax forms, and fee waivers." },
    ],
    defaultTaskTitle: "Verify state financial aid & institutional scholarship eligibility",
  },
  {
    id: "essay-assistant",
    label: "Essay Assistant",
    shortLabel: "Essay Assistant",
    side: "right",
    offsetClass: "lg:-translate-x-10",
    orbGradient: "radial-gradient(circle at 32% 28%, #99d6ff 0%, #1485e6 48%, #07468c 100%)",
    orbShadow: "0 10px 22px -6px rgba(7, 70, 140, 0.55)",
    icon: PenTool,
    persona: "essayist",
    taskCategory: "essay",
    summary:
      "Brainstorm authentic angles, draft personal statements and supplements, and receive structured AI essayist rubric reviews.",
    highlights: [
      { name: "Personal Statement Studio", detail: "Focused writing desk with Common App prompts, word-limit tracking, and auto-save." },
      { name: "Rubric & Line-Level Critique", detail: "Honest feedback on voice, narrative arc, specificity, and admissions impact." },
      { name: "Narrative Hook Brainstorming", detail: "Generate three distinct story angles grounded in your real experiences." },
    ],
    defaultTaskTitle: "Draft and review Common App Personal Statement in Essay Studio",
    directRoute: "/essays",
    directRouteLabel: "Open Essay Studio",
  },
];

const TOP_TABS = [
  { label: "Overview", href: "/overview" },
  { label: "Essay Studio", href: "/essays" },
  { label: "Counselor", href: "/counselor" },
  { label: "Caseworker", href: "/caseworker" },
  { label: "Profile", href: "/profile" },
];

function AquaSpiralDisc() {
  return (
    <div className="relative mx-auto flex items-center justify-center select-none">
      {/* Soft ground shadow under disc */}
      <div
        className="pointer-events-none absolute -bottom-3 h-8 w-56 rounded-full blur-xl"
        style={{ background: "rgba(30, 50, 75, 0.22)" }}
      />

      {/* Main glossy silver CD/disc */}
      <svg
        viewBox="0 0 360 360"
        className="h-[250px] w-[250px] sm:h-[290px] sm:w-[290px] md:h-[316px] md:w-[316px] drop-shadow-[0_12px_20px_rgba(20,35,55,0.22)]"
        aria-label="Folio Spiral Disc"
      >
        <defs>
          {/* Silver CD surface */}
          <radialGradient id="discSurface" cx="42%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="55%" stopColor="#f5f7fa" />
            <stop offset="86%" stopColor="#e2e7ee" />
            <stop offset="96%" stopColor="#cfd6e0" />
            <stop offset="100%" stopColor="#9aa5b4" />
          </radialGradient>

          {/* Subtle iridescent CD sheen */}
          <linearGradient id="discSheen" x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
            <stop offset="35%" stopColor="#d6ecff" stopOpacity="0.18" />
            <stop offset="65%" stopColor="#ffffff" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#c5d4e8" stopOpacity="0.35" />
          </linearGradient>

          {/* Iconic 2001 Aqua Blue gradient for the Spiral */}
          <linearGradient id="aquaSpiralMain" x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="#6ed4ff" />
            <stop offset="32%" stopColor="#1b8ef2" />
            <stop offset="68%" stopColor="#0859c6" />
            <stop offset="100%" stopColor="#043885" />
          </linearGradient>

          {/* Glossy specular highlight along the Spiral */}
          <linearGradient id="aquaSpiralGloss" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
            <stop offset="45%" stopColor="#b8ebff" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#3ba8ff" stopOpacity="0.0" />
          </linearGradient>

          {/* Inner CD hub ring */}
          <radialGradient id="hubRing" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="60%" stopColor="#dce4ee" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#99a8bb" stopOpacity="0.7" />
          </radialGradient>

          <filter id="spiralShadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#053273" floodOpacity="0.38" />
          </filter>
        </defs>

        {/* Outer disc circle */}
        <circle cx="180" cy="180" r="168" fill="url(#discSurface)" stroke="#a8b2bf" strokeWidth="2.5" />
        <circle cx="180" cy="180" r="165" fill="url(#discSheen)" />
        {/* Subtle inner rim */}
        <circle cx="180" cy="180" r="161" fill="none" stroke="#ffffff" strokeOpacity="0.9" strokeWidth="1.5" />

        {/* Classic serif label on left side of disc (like "Mac OS X") */}
        <text
          x="52"
          y="186"
          textAnchor="middle"
          fill="#1b222c"
          style={{
            fontFamily: "'EB Garamond', Georgia, serif",
            fontSize: "23px",
            letterSpacing: "-0.02em",
            fontWeight: 500,
          }}
        >
          Folio
        </text>

        {/* Glossy Aqua Blue Spiral in place of the X */}
        <g filter="url(#spiralShadow)" transform="translate(194, 180) scale(0.84) translate(-180, -180)">
          {/* Outer dark Aqua outline */}
          <path
            d="M 180 180
               C 180 166, 198 164, 204 176
               C 214 195, 192 218, 170 212
               C 140 204, 134 162, 155 138
               C 182 107, 234 114, 250 154
               C 270 202, 234 259, 178 264
               C 114 270, 68 214, 78 148
               C 89 76, 162 34, 232 58
               C 272 72, 298 104, 306 140"
            fill="none"
            stroke="#06347a"
            strokeWidth="23"
            strokeLinecap="round"
          />
          {/* Main Aqua blue body */}
          <path
            d="M 180 180
               C 180 166, 198 164, 204 176
               C 214 195, 192 218, 170 212
               C 140 204, 134 162, 155 138
               C 182 107, 234 114, 250 154
               C 270 202, 234 259, 178 264
               C 114 270, 68 214, 78 148
               C 89 76, 162 34, 232 58
               C 272 72, 298 104, 306 140"
            fill="none"
            stroke="url(#aquaSpiralMain)"
            strokeWidth="19"
            strokeLinecap="round"
          />
          {/* Glossy upper reflection line */}
          <path
            d="M 180 180
               C 180 166, 198 164, 204 176
               C 214 195, 192 218, 170 212
               C 140 204, 134 162, 155 138
               C 182 107, 234 114, 250 154
               C 270 202, 234 259, 178 264
               C 114 270, 68 214, 78 148
               C 89 76, 162 34, 232 58
               C 272 72, 298 104, 306 140"
            fill="none"
            stroke="url(#aquaSpiralGloss)"
            strokeWidth="7.5"
            strokeLinecap="round"
            transform="translate(0, -3)"
          />
        </g>

        {/* Transparent polycarbonate center hub ring (signature CD detail) */}
        <circle
          cx="180"
          cy="180"
          r="45"
          fill="rgba(255,255,255,0.28)"
          stroke="url(#hubRing)"
          strokeWidth="6"
        />
        <circle
          cx="180"
          cy="180"
          r="20"
          fill="#f4f6f9"
          stroke="#b8c2cf"
          strokeWidth="2"
        />
      </svg>

      {/* Glossy Aqua-Green Badge overlapping right edge (echoing "Version 10.1") */}
      <div
        className="absolute -right-2 top-[53%] -translate-y-1/2 flex h-[92px] w-[92px] sm:h-[104px] sm:w-[104px] flex-col items-center justify-center rounded-full text-white select-none"
        style={{
          background:
            "radial-gradient(circle at 38% 24%, #b9ff9e 0%, #39c92a 42%, #138a12 82%, #0a5c0a 100%)",
          boxShadow:
            "0 8px 18px rgba(10, 92, 10, 0.45), inset 0 2px 3px rgba(255,255,255,0.85), inset 0 -4px 8px rgba(4, 54, 4, 0.45)",
          border: "1.5px solid #1e7f1b",
        }}
      >
        {/* Top glass pill highlight */}
        <span
          className="pointer-events-none absolute top-[6px] h-[34%] w-[68%] rounded-full"
          style={{
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.1) 100%)",
          }}
        />
        <span className="relative z-10 text-[11px] font-medium tracking-wide text-white/95 drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]">
          Folio
        </span>
        <span
          className="relative z-10 -mt-1 text-[28px] sm:text-[32px] leading-none font-normal text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]"
          style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
        >
          1.0
        </span>
      </div>
    </div>
  );
}

function ServiceBubble({
  service,
  onSelect,
}: {
  service: ServiceItem;
  onSelect: (s: ServiceItem) => void;
}) {
  const Icon = service.icon;

  return (
    <button
      type="button"
      onClick={() => onSelect(service)}
      data-testid={`bubble-${service.id}`}
      className={`group flex flex-col items-center text-center transition-transform duration-200 hover:-translate-y-1 focus:outline-none ${service.offsetClass}`}
    >
      {/* Glossy 2001 Aqua glass orb */}
      <span
        className="relative flex h-[56px] w-[56px] sm:h-[60px] sm:w-[60px] items-center justify-center rounded-full transition-shadow duration-200 group-hover:scale-105"
        style={{
          background: service.orbGradient,
          boxShadow: `${service.orbShadow}, inset 0 2px 3px rgba(255,255,255,0.85), inset 0 -5px 9px rgba(0,0,0,0.28)`,
          border: "1px solid rgba(255,255,255,0.55)",
        }}
      >
        {/* Top curved Aqua specular reflection */}
        <span
          className="pointer-events-none absolute top-[4px] h-[42%] w-[74%] rounded-full"
          style={{
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.88) 0%, rgba(255,255,255,0.12) 100%)",
          }}
        />
        {/* Bottom soft glow */}
        <span
          className="pointer-events-none absolute bottom-[4px] h-[22%] w-[52%] rounded-full blur-[2px]"
          style={{ background: "rgba(255,255,255,0.35)" }}
        />
        <Icon className="relative z-10 h-6 w-6 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]" />
      </span>

      <span className="mt-1.5 max-w-[152px] text-[12px] font-medium leading-tight text-[#232933] group-hover:text-[#0c5ec2] transition-colors">
        {service.label}
      </span>
    </button>
  );
}

export default function Landing() {
  const [, setLocation] = useLocation();
  const [activeService, setActiveService] = useState<ServiceItem | null>(null);
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data: summary } = useGetDashboardSummary();
  const createSession = useCreateCounselorSession();
  const createTask = useCreateCaseTask();

  const leftServices = SERVICES.filter((s) => s.side === "left");
  const rightServices = SERVICES.filter((s) => s.side === "right");

  const todayFormatted = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date());

  const handleStartSession = (service: ServiceItem) => {
    createSession.mutate(
      {
        data: {
          title: service.label,
          persona: service.persona,
        },
      },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getListCounselorSessionsQueryKey() });
          qc.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
          toast({
            title: "Session started",
            description: `Opened a ${service.persona} thread for ${service.label}.`,
          });
          setActiveService(null);
          setLocation("/counselor");
        },
        onError: () => {
          toast({
            title: "Could not start session",
            description: "Please try again.",
            variant: "destructive",
          });
        },
      },
    );
  };

  const handleAddTask = (service: ServiceItem) => {
    createTask.mutate(
      {
        data: {
          title: service.defaultTaskTitle,
          description: service.summary,
          category: service.taskCategory,
          priority: "medium",
          status: "todo",
        },
      },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getListCaseTasksQueryKey() });
          qc.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
          toast({
            title: "Added to Caseworker Checklist",
            description: service.defaultTaskTitle,
          });
        },
        onError: () => {
          toast({
            title: "Could not add task",
            description: "Please try again.",
            variant: "destructive",
          });
        },
      },
    );
  };

  return (
    <div className="min-h-[100dvh] bg-white text-[#1c2129] flex flex-col">
      {/* Classic 2001 Apple Aqua Tabbed Header */}
      <header className="w-full pt-2.5">
        <div className="mx-auto max-w-[960px] px-3">
          {/* Top Metallic Rounded Tabs */}
          <nav
            aria-label="Primary navigation"
            className="grid grid-cols-3 sm:grid-cols-6 gap-[2px]"
          >
            {/* Brand Spiral Tab */}
            <Link
              href="/"
              data-testid="tab-home"
              className="flex h-[34px] items-center justify-center rounded-t-[8px] border border-b-0 border-[#9ea7b3] px-2 transition"
              style={{
                background:
                  "linear-gradient(180deg, #ffffff 0%, #eef2f7 48%, #d7dfe9 52%, #e8edf4 100%)",
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.95)",
              }}
            >
              <svg viewBox="0 0 28 28" className="h-5 w-5" aria-hidden="true">
                <defs>
                  <linearGradient id="miniSpiral" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#6ed4ff" />
                    <stop offset="55%" stopColor="#1480e3" />
                    <stop offset="100%" stopColor="#07439c" />
                  </linearGradient>
                </defs>
                <path
                  d="M 14 14 C 14 12, 17 12, 17.5 14 C 18.5 16.8, 15 19.5, 12 18.5 C 8 17.2, 7.5 11.5, 10.8 8.5 C 14.8 4.8, 21.5 6.2, 23 11.8 C 24.5 17.6, 19.8 24, 13 24 C 6.8 24, 3.5 18.5, 4.8 12.2"
                  fill="none"
                  stroke="url(#miniSpiral)"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
              </svg>
            </Link>

            {TOP_TABS.map((tab) => (
              <Link
                key={tab.href}
                href={tab.href}
                data-testid={`tab-${tab.label.toLowerCase().replace(/\s+/g, "-")}`}
                className="flex h-[34px] items-center justify-center rounded-t-[8px] border border-b-0 border-[#9ea7b3] px-2 text-[12.5px] font-medium text-[#2c3440] hover:text-[#0b5ec4] transition"
                style={{
                  background:
                    "linear-gradient(180deg, #fcfdff 0%, #e7ecf2 48%, #cfd7e2 52%, #dfe5ee 100%)",
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.9)",
                }}
              >
                {tab.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Sub-navigation brushed silver strip */}
        <div
          className="w-full border-y border-[#9ea7b3]"
          style={{
            background:
              "linear-gradient(180deg, #f3f6fa 0%, #dde3ec 55%, #cfd7e3 100%)",
            boxShadow: "0 2px 5px rgba(0,0,0,0.08)",
          }}
        >
          <div className="mx-auto flex max-w-[960px] flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 py-1.5 text-[11.5px] font-medium text-[#303845]">
            {SERVICES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveService(s)}
                className="hover:text-[#0b5ec4] hover:underline transition-colors"
              >
                {s.shortLabel}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main 2001 Apple Hero Composition */}
      <main className="mx-auto flex w-full max-w-[980px] flex-1 flex-col items-center justify-center px-4 pt-3 pb-3 sm:pt-4">
        {/* Iconic Condensed Garamond Headline */}
        <h1
          className="text-center text-[36px] sm:text-[44px] md:text-[48px] leading-[1.02] tracking-[-0.03em] text-[#11151b] font-normal select-none"
          style={{
            fontFamily: "'EB Garamond', Georgia, serif",
            transform: "scaleX(0.9)",
          }}
        >
          The center of your
          <br />
          college journey.
        </h1>

        {/* Radial Disc + 8 Service Bubbles Layout */}
        <div className="mt-3 sm:mt-4 grid w-full grid-cols-1 items-center gap-6 lg:grid-cols-[1fr_auto_1fr] lg:gap-4">
          {/* Left 4 Bubbles */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-1 lg:gap-3.5">
            {leftServices.map((service) => (
              <ServiceBubble
                key={service.id}
                service={service}
                onSelect={setActiveService}
              />
            ))}
          </div>

          {/* Center Silver Disc with Aqua Spiral */}
          <div className="order-first lg:order-none py-1">
            <AquaSpiralDisc />
          </div>

          {/* Right 4 Bubbles */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-1 lg:gap-3.5">
            {rightServices.map((service) => (
              <ServiceBubble
                key={service.id}
                service={service}
                onSelect={setActiveService}
              />
            ))}
          </div>
        </div>
      </main>

      {/* Classic 2001 Timestamp + Bottom Status Ticker */}
      <footer className="mx-auto w-full max-w-[960px] px-4 pb-3">
        <div className="mb-1.5 text-right text-[11px] text-[#8a94a2]">
          {todayFormatted}
        </div>
        <div
          className="flex flex-wrap items-center justify-between gap-2 rounded-[4px] border border-[#96a4b8] px-3 py-1.5 text-[12px]"
          style={{
            background:
              "linear-gradient(180deg, #f6f9fc 0%, #e4ebf4 100%)",
          }}
        >
          <div className="flex items-center gap-3">
            <span
              className="rounded-[3px] px-2 py-0.5 text-[11px] font-semibold text-white"
              style={{
                background:
                  "linear-gradient(180deg, #7498c6 0%, #4b72a6 100%)",
              }}
            >
              Folio Desk
            </span>
            <span className="text-[#26303d]">
              {summary
                ? `${summary.totalEssays} essays (${summary.totalWordsWritten} words) · ${summary.completedTasks}/${summary.totalTasks} casework tasks done · Readiness ${summary.readinessScore}%`
                : "Your personal college counselor, caseworker, and essayist workspace."}
            </span>
          </div>
          <Link
            href="/overview"
            className="inline-flex items-center gap-1 font-medium text-[#0b5ec4] hover:underline"
          >
            Open Full Workspace
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </footer>

      {/* Interactive Service Spotlight Modal */}
      {activeService && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px]"
          onClick={() => setActiveService(null)}
        >
          <div
            className="relative w-full max-w-lg overflow-hidden rounded-xl border border-[#9ba8b8] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Classic Aqua Window Titlebar */}
            <div
              className="flex items-center justify-between border-b border-[#b7c2d0] px-4 py-2.5"
              style={{
                background:
                  "linear-gradient(180deg, #f8fafd 0%, #dce3ee 100%)",
              }}
            >
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveService(null)}
                  aria-label="Close"
                  className="h-3 w-3 rounded-full bg-[#ff5f56] border border-[#d63e36] hover:brightness-95"
                />
                <span className="h-3 w-3 rounded-full bg-[#ffbd2e] border border-[#d99a14]" />
                <span className="h-3 w-3 rounded-full bg-[#27c93f] border border-[#199e2d]" />
              </div>
              <span className="text-[12.5px] font-semibold text-[#2a3340]">
                {activeService.label}
              </span>
              <button
                type="button"
                onClick={() => setActiveService(null)}
                className="text-[#5c6775] hover:text-[#1c2129]"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-start gap-3.5">
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full"
                  style={{
                    background: activeService.orbGradient,
                    boxShadow: `${activeService.orbShadow}, inset 0 2px 3px rgba(255,255,255,0.8)`,
                  }}
                >
                  <activeService.icon className="h-6 w-6 text-white" />
                </span>
                <div>
                  <h2
                    className="text-2xl leading-tight text-[#141921]"
                    style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                  >
                    {activeService.label}
                  </h2>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#4b5563]">
                    {activeService.summary}
                  </p>
                </div>
              </div>

              <div className="space-y-2 rounded-lg border border-[#e2e7ef] bg-[#f8fafc] p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
                  Curated Starting Points
                </p>
                {activeService.highlights.map((item) => (
                  <div key={item.name} className="flex items-start gap-2 text-[12.5px]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1b8ef2]" />
                    <div>
                      <span className="font-semibold text-[#1e293b]">{item.name}: </span>
                      <span className="text-[#475569]">{item.detail}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {activeService.directRoute && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = activeService.directRoute!;
                      setActiveService(null);
                      setLocation(target);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12.5px] font-medium text-white shadow-sm transition hover:brightness-105"
                    style={{
                      background:
                        "linear-gradient(180deg, #52b7ff 0%, #157be6 52%, #0d62c9 100%)",
                      boxShadow:
                        "0 3px 8px rgba(13, 98, 201, 0.35), inset 0 1px 1px rgba(255,255,255,0.7)",
                    }}
                  >
                    <PenTool className="h-3.5 w-3.5" />
                    {activeService.directRouteLabel}
                  </button>
                )}

                <button
                  type="button"
                  disabled={createSession.isPending}
                  onClick={() => handleStartSession(activeService)}
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12.5px] font-medium text-white shadow-sm transition hover:brightness-105 disabled:opacity-60"
                  style={{
                    background:
                      "linear-gradient(180deg, #52b7ff 0%, #157be6 52%, #0d62c9 100%)",
                    boxShadow:
                      "0 3px 8px rgba(13, 98, 201, 0.35), inset 0 1px 1px rgba(255,255,255,0.7)",
                  }}
                >
                  <MessagesSquare className="h-3.5 w-3.5" />
                  {createSession.isPending
                    ? "Starting..."
                    : `Chat with AI ${
                        activeService.persona === "caseworker"
                          ? "Caseworker"
                          : activeService.persona === "essayist"
                            ? "Essayist"
                            : "Counselor"
                      }`}
                </button>

                <button
                  type="button"
                  disabled={createTask.isPending}
                  onClick={() => handleAddTask(activeService)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#aeb9c7] px-3.5 py-2 text-[12.5px] font-medium text-[#27313f] transition hover:bg-[#f1f5f9] disabled:opacity-60"
                  style={{
                    background:
                      "linear-gradient(180deg, #ffffff 0%, #e5ebf2 100%)",
                  }}
                >
                  <Plus className="h-3.5 w-3.5" />
                  {createTask.isPending ? "Adding..." : "Add to Checklist"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
