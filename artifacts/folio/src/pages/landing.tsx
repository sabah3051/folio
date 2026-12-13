import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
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
  CheckCircle2,
  MessagesSquare,
  Plus,
  X,
  Search,
  Upload,
  FileText,
  Sparkles,
  Loader2,
  Home,
  ArrowRight,
  SlidersHorizontal,
} from "lucide-react";
import {
  useCreateCounselorSession,
  useCreateCaseTask,
  useCreateEssay,
  useAnalyzeApplicantInsights,
  getListCounselorSessionsQueryKey,
  getListCaseTasksQueryKey,
  getListEssaysQueryKey,
  getGetDashboardSummaryQueryKey,
  type ApplicantInsightsResult,
  type CategoryInsight,
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

type ApplicantLevel = "undergraduate" | "graduate";

interface UploadedDoc {
  fileName: string;
  text: string | null;
  base64: string | null;
}

interface ServiceItem {
  id: string;
  label: string;
  shortLabel: string;
  tabHeading: string;
  side: "left" | "right";
  orbGradient: string;
  orbShadow: string;
  icon: typeof Award;
  persona: "counselor" | "caseworker" | "essayist";
  taskCategory: "essay" | "financial_aid" | "recommendations" | "testing" | "deadline" | "campus_fit";
  summaryUndergrad: string;
  summaryGrad: string;
  highlightsUndergrad: { name: string; detail: string }[];
  highlightsGrad: { name: string; detail: string }[];
  defaultTaskTitleUndergrad: string;
  defaultTaskTitleGrad: string;
  directRoute?: string;
  directRouteLabel?: string;
}

const SERVICES: ServiceItem[] = [
  {
    id: "scholarships",
    label: "Scholarships",
    shortLabel: "Scholarships",
    tabHeading: "Scholarships You Qualify For",
    side: "left",
    orbGradient: "radial-gradient(circle at 32% 28%, #ffc8e5 0%, #c4327a 52%, #8c1952 100%)",
    orbShadow: "0 10px 22px -6px rgba(196, 50, 122, 0.48)",
    icon: Award,
    persona: "caseworker",
    taskCategory: "financial_aid",
    summaryUndergrad:
      "Find merit, need-based, first-generation, and community scholarships for undergraduate study.",
    summaryGrad:
      "Discover tuition scholarships, departmental grants, and external funding for Master's, PhD, JD, MD, JD/PhD, MD/PhD, and MBA programs.",
    highlightsUndergrad: [
      { name: "QuestBridge National College Match", detail: "Full four-year scholarships for high-achieving, low-income seniors." },
      { name: "The Gates Scholarship", detail: "Last-dollar scholarship covering full cost of attendance for Pell-eligible students." },
      { name: "Jack Kent Cooke College Scholarship", detail: "Up to $55,000 per year plus personalized academic advising." },
    ],
    highlightsGrad: [
      { name: "Jack Kent Cooke Graduate Scholarship", detail: "Substantial multi-year funding for high-achieving graduate applicants." },
      { name: "AAUW Selected Professions & International Fellowships", detail: "Graduate tuition funding for underrepresented fields and international scholars." },
      { name: "Institutional Assistantships (RA / TA / GA)", detail: "Tuition remission plus living stipends directly through target departments." },
    ],
    defaultTaskTitleUndergrad: "Shortlist 5 undergraduate scholarships and note deadlines",
    defaultTaskTitleGrad: "Shortlist 5 graduate scholarships and departmental funding deadlines",
  },
  {
    id: "programs",
    label: "Programs",
    shortLabel: "Programs",
    tabHeading: "Programs You Should Apply To",
    side: "left",
    orbGradient: "radial-gradient(circle at 32% 28%, #ffc8e5 0%, #c4327a 52%, #8c1952 100%)",
    orbShadow: "0 10px 22px -6px rgba(196, 50, 122, 0.48)",
    icon: GraduationCap,
    persona: "counselor",
    taskCategory: "campus_fit",
    summaryUndergrad:
      "Explore free summer enrichment, bridge programs, pre-college academies, and college-access cohorts.",
    summaryGrad:
      "Identify post-baccalaureate bridges, pre-doctoral research cohorts, and funded graduate visit programs.",
    highlightsUndergrad: [
      { name: "LEDA Scholars Program", detail: "Free summer institute at Princeton with year-round college guidance." },
      { name: "MITES Summer & Semester", detail: "Tuition-free STEM immersion programs hosted by MIT." },
      { name: "Telluride Association Summer Seminar", detail: "Free six-week humanities and critical-thinking seminar." },
    ],
    highlightsGrad: [
      { name: "NSF REU & Post-Bacc Research Bridges", detail: "Funded research placements that strengthen PhD and Master's applications." },
      { name: "McNair Scholars & Leadership Alliance", detail: "Mentored graduate preparation for first-generation and underrepresented scholars." },
      { name: "Funded Graduate Preview Weekends", detail: "All-expenses-paid campus visits and application fee waivers at research universities." },
    ],
    defaultTaskTitleUndergrad: "Research 3 summer or bridge programs aligned with intended major",
    defaultTaskTitleGrad: "Shortlist 3 post-bacc or graduate preview programs with fee waivers",
  },
  {
    id: "internships",
    label: "Internships",
    shortLabel: "Internships",
    tabHeading: "Internships You Should Apply To",
    side: "left",
    orbGradient: "radial-gradient(circle at 32% 28%, #ffc8e5 0%, #c4327a 52%, #8c1952 100%)",
    orbShadow: "0 10px 22px -6px rgba(196, 50, 122, 0.48)",
    icon: Briefcase,
    persona: "counselor",
    taskCategory: "campus_fit",
    summaryUndergrad:
      "Discover paid high school and early-college internships in research labs, civic offices, clinics, and studios.",
    summaryGrad:
      "Target paid graduate research internships, policy placements, clinical rotations, and industry R&D roles.",
    highlightsUndergrad: [
      { name: "Bank of America Student Leaders", detail: "Paid 8-week nonprofit internship plus national leadership summit." },
      { name: "NASA OSTEM High School Internships", detail: "Paid research and engineering placements across NASA centers." },
      { name: "Local Municipal & Lab Placements", detail: "City council, public health, and university lab outreach templates." },
    ],
    highlightsGrad: [
      { name: "National Labs & DOE SULI / Graduate Internships", detail: "Paid research appointments at national laboratories and federal institutes." },
      { name: "Think Tank & Policy Research Internships", detail: "Paid policy analyst placements at Brookings, Urban Institute, and UN agencies." },
      { name: "Industry R&D & Clinical Fellowships", detail: "Summer research roles that directly reinforce your Statement of Purpose." },
    ],
    defaultTaskTitleUndergrad: "Prepare resume and apply to 2 summer internships",
    defaultTaskTitleGrad: "Tailor CV and apply to 2 graduate research or policy internships",
  },
  {
    id: "fellowships",
    label: "Fellowships",
    shortLabel: "Fellowships",
    tabHeading: "Fellowships You Should Apply To",
    side: "left",
    orbGradient: "radial-gradient(circle at 32% 28%, #ffc8e5 0%, #c4327a 52%, #8c1952 100%)",
    orbShadow: "0 10px 22px -6px rgba(196, 50, 122, 0.48)",
    icon: Compass,
    persona: "counselor",
    taskCategory: "deadline",
    summaryUndergrad:
      "Target leadership, civic, and research fellowships with mentorship, stipends, and cohort communities.",
    summaryGrad:
      "Pursue national and international graduate fellowships covering full tuition, stipends, and global research.",
    highlightsUndergrad: [
      { name: "Posse Foundation Leadership Fellowship", detail: "Full-tuition leadership scholarship with cohort support." },
      { name: "Civics Unplugged Fellowship", detail: "Civic innovation fellowship and micro-grants for student builders." },
      { name: "Rise Global Fellowship", detail: "Lifetime benefits including tuition support and mentorship for ages 15–17." },
    ],
    highlightsGrad: [
      { name: "NSF Graduate Research Fellowship (GRFP)", detail: "Three years of $37,000 stipend + cost-of-education allowance for STEM & social sciences." },
      { name: "Paul & Daisy Soros Fellowships for New Americans", detail: "Up to $90,000 for immigrants and children of immigrants pursuing any graduate degree." },
      { name: "Knight-Hennessy, Fulbright & Truman Fellowships", detail: "Premier funded graduate leadership and international study fellowships." },
    ],
    defaultTaskTitleUndergrad: "Review undergraduate fellowship eligibility and recommendation timelines",
    defaultTaskTitleGrad: "Map out NSF GRFP, Soros, and Fulbright fellowship deadlines",
  },
  {
    id: "test-prep",
    label: "Test Preparation Programs",
    shortLabel: "Test Prep",
    tabHeading: "Test Preparation Programs",
    side: "right",
    orbGradient: "radial-gradient(circle at 32% 28%, #ffc8e5 0%, #c4327a 52%, #8c1952 100%)",
    orbShadow: "0 10px 22px -6px rgba(196, 50, 122, 0.48)",
    icon: BookOpenCheck,
    persona: "caseworker",
    taskCategory: "testing",
    summaryUndergrad:
      "Access 100% free SAT, ACT, AP, and TOEFL/Duolingo English Test preparation, tutoring, and fee waivers.",
    summaryGrad:
      "Access free GRE, GMAT, LSAT, MCAT, and TOEFL preparation programs, official fee waivers, and study plans.",
    highlightsUndergrad: [
      { name: "Official SAT Prep on Khan Academy", detail: "Free personalized practice linked to College Board Bluebook exams." },
      { name: "Schoolhouse.world Free Tutoring", detail: "Live small-group SAT and AP bootcamps led by certified peer tutors." },
      { name: "SAT / ACT Fee Waivers", detail: "Covers up to two tests plus free score sends and application waivers." },
    ],
    highlightsGrad: [
      { name: "Khan Academy MCAT & LSAC LawHub Free Prep", detail: "Official free full-length practice exams and video lessons for MCAT and LSAT." },
      { name: "ETS GRE Fee Reduction & AAMC / LSAC Waivers", detail: "50%–100% fee waivers for GRE, MCAT, LSAT, and graduate application fees." },
      { name: "Free GRE / GMAT Study Cohorts", detail: "Structured 8-week quantitative and verbal prep plans using official ETS/GMAC sets." },
    ],
    defaultTaskTitleUndergrad: "Set up free Khan Academy & Schoolhouse SAT/ACT prep schedule",
    defaultTaskTitleGrad: "Apply for GRE/LSAT/MCAT fee waiver and set up free prep plan",
  },
  {
    id: "refugee-casework",
    label: "Refugee Asylum Casework Services",
    shortLabel: "Refugee Casework",
    tabHeading: "Refugee Asylum Casework Services",
    side: "right",
    orbGradient: "radial-gradient(circle at 32% 28%, #ffc8e5 0%, #c4327a 52%, #8c1952 100%)",
    orbShadow: "0 10px 22px -6px rgba(196, 50, 122, 0.48)",
    icon: ShieldCheck,
    persona: "caseworker",
    taskCategory: "financial_aid",
    summaryUndergrad:
      "Dedicated casework guidance for refugee and asylum-seeking students navigating credential evaluation, residency, aid, and documentation.",
    summaryGrad:
      "Specialized graduate admissions casework for refugees and asylees: foreign degree verification, WES Gateway, assistantships, and fee waivers.",
    highlightsUndergrad: [
      { name: "FAFSA Eligible Noncitizen Guidance", detail: "Step-by-step verification for refugees, asylees, and humanitarian parolees." },
      { name: "Credential & Transcript Support", detail: "Navigating missing high school transcripts and free WES Gateway evaluations." },
      { name: "Resettlement & Higher-Ed Partners", detail: "Connect with IRC, HIAS, USAHello, and campus sanctuary advisors." },
    ],
    highlightsGrad: [
      { name: "WES Gateway & Foreign Degree Equivalency", detail: "Alternative credential evaluation when original university transcripts are inaccessible." },
      { name: "Graduate Application & English Test Waivers", detail: "Requesting humanitarian fee waivers for graduate portals and TOEFL/IELTS." },
      { name: "Refugee Scholar Networks", detail: "Connect with IIE Scholar Rescue, Presidents' Alliance, and campus resettlement advisors." },
    ],
    defaultTaskTitleUndergrad: "Gather refugee/asylee aid documentation & transcript evaluation plan",
    defaultTaskTitleGrad: "Prepare WES Gateway evaluation and graduate humanitarian fee waivers",
  },
  {
    id: "immigrant-casework",
    label: "Immigrant Casework Services",
    shortLabel: "Immigrant Casework",
    tabHeading: "Immigrant Casework Services",
    side: "right",
    orbGradient: "radial-gradient(circle at 32% 28%, #ffc8e5 0%, #c4327a 52%, #8c1952 100%)",
    orbShadow: "0 10px 22px -6px rgba(196, 50, 122, 0.48)",
    icon: Globe2,
    persona: "caseworker",
    taskCategory: "financial_aid",
    summaryUndergrad:
      "Practical admissions and financial-aid casework for first-generation, mixed-status, DACA, TPS, and immigrant families.",
    summaryGrad:
      "Graduate funding, fellowship eligibility, and status-inclusive institutional support for DACA, TPS, first-gen, and immigrant applicants.",
    highlightsUndergrad: [
      { name: "State Aid & In-State Tuition Maps", detail: "Check state-level aid (CADAA, NYS DREAM, TASFA) and institutional policies." },
      { name: "TheDream.US & Immigrants Rising", detail: "Scholarships and college-access guides open regardless of immigration status." },
      { name: "Family Financial Aid Translation", detail: "Plain-language checklists for CSS Profile, tax forms, and fee waivers." },
    ],
    highlightsGrad: [
      { name: "Status-Inclusive Graduate Fellowships", detail: "Curated list of fellowships (Soros, institutional grants) open to DACA and immigrant scholars." },
      { name: "Immigrants Rising Graduate Guide", detail: "Funding graduate school without federal loans via fellowships, stipends, and grants." },
      { name: "Mixed-Status & International Tax / Aid Checklists", detail: "Navigating institutional aid forms, I-20 / F-1 sponsorship, and fee waivers." },
    ],
    defaultTaskTitleUndergrad: "Verify state financial aid & institutional scholarship eligibility",
    defaultTaskTitleGrad: "Audit status-inclusive graduate fellowships and institutional funding",
  },
  {
    id: "essay-assistant",
    label: "Essay Assistant",
    shortLabel: "Essay Assistant",
    tabHeading: "Essay Assistant",
    side: "right",
    orbGradient: "radial-gradient(circle at 32% 28%, #ffc8e5 0%, #c4327a 52%, #8c1952 100%)",
    orbShadow: "0 10px 22px -6px rgba(196, 50, 122, 0.48)",
    icon: PenTool,
    persona: "essayist",
    taskCategory: "essay",
    summaryUndergrad:
      "Brainstorm authentic angles, draft Common App personal statements and supplements, and receive structured AI essayist rubric reviews.",
    summaryGrad:
      "Craft compelling Statements of Purpose, Personal History Statements, and fellowship essays with AI rubric critiques and line-level edits.",
    highlightsUndergrad: [
      { name: "Personal Statement Studio", detail: "Focused writing desk with Common App prompts, word-limit tracking, and auto-save." },
      { name: "Rubric & Line-Level Critique", detail: "Honest feedback on voice, narrative arc, specificity, and admissions impact." },
      { name: "Narrative Hook Brainstorming", detail: "Generate three distinct story angles grounded in your real experiences." },
    ],
    highlightsGrad: [
      { name: "Statement of Purpose & Personal History Studio", detail: "Align your research trajectory, faculty fit, and personal motivation." },
      { name: "Fellowship & Research Proposal Critique", detail: "Rubric scoring on intellectual clarity, specificity, and scholarly voice." },
      { name: "Angle & Narrative Arc Brainstorming", detail: "Connect your resume and transcript highlights into a cohesive graduate narrative." },
    ],
    defaultTaskTitleUndergrad: "Draft and review Common App Personal Statement in Essay Studio",
    defaultTaskTitleGrad: "Draft and review Graduate Statement of Purpose in Essay Studio",
    directRoute: "/essays",
    directRouteLabel: "Open Essay Studio",
  },
];

const SESSION_STORAGE_KEY = "folio_uploaded_insights_v1";

const AGE_RANGES = ["Any", "Under 16", "16–18", "19–22", "23–29", "30+"] as const;

const UNDERGRAD_FIELDS = [
  "Any / Undecided",
  "Computer Science & Data",
  "Engineering",
  "Biology & Pre-Med",
  "Mathematics & Physical Sciences",
  "Economics & Business",
  "Political Science & Pre-Law",
  "Psychology & Social Sciences",
  "Humanities, History & Arts",
  "Environmental & Climate Studies",
  "Education & Public Service",
] as const;

const GRADUATE_FIELDS = [
  "Any",
  "STEM & Engineering",
  "Computer Science & Data",
  "Medicine & Health",
  "Law & Public Policy",
  "Business & Economics",
  "Humanities & Arts",
  "Social Sciences & Education",
  "Environmental & Climate",
] as const;

const GRADUATE_DEGREES = [
  "Any / Undecided",
  "Master's (MA / MS / MPA)",
  "PhD / Doctorate",
  "MD / DO (Medical)",
  "JD (Law)",
  "JD/PhD (Joint Law & Doctorate)",
  "MD/PhD (Joint Medical & Doctorate)",
  "MBA (Business)",
  "MPH / Clinical Health",
  "MFA / Design",
] as const;

function FloatingBabyPinkCrescentStar() {
  return (
    <div className="relative mx-auto flex items-center justify-center select-none">
      <div
        className="pointer-events-none absolute -bottom-2 h-8 w-48 rounded-full blur-xl"
        style={{ background: "rgba(219, 61, 140, 0.22)" }}
      />

      <svg
        viewBox="0 0 360 360"
        className="h-[236px] w-[236px] sm:h-[268px] sm:w-[268px] md:h-[296px] md:w-[296px]"
        aria-label="Folio Floating Baby Pink Crescent and Star"
      >
        <defs>
          <radialGradient id="crescentMain" cx="30%" cy="28%" r="78%">
            <stop offset="0%" stopColor="#fff3f9" />
            <stop offset="29%" stopColor="#ffc4e3" />
            <stop offset="65%" stopColor="#f688c0" />
            <stop offset="100%" stopColor="#cf438a" />
          </radialGradient>
          <linearGradient id="crescentGloss" x1="15%" y1="0%" x2="70%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.93" />
            <stop offset="48%" stopColor="#ffe4f2" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#f688c0" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="miniStarMain" cx="35%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#fff5fa" />
            <stop offset="31%" stopColor="#ffc9e6" />
            <stop offset="67%" stopColor="#f688c0" />
            <stop offset="100%" stopColor="#cf438a" />
          </radialGradient>
          <filter id="floatingPinkShadow" x="-22%" y="-22%" width="144%" height="144%">
            <feDropShadow dx="0" dy="10" stdDeviation="9" floodColor="#b43878" floodOpacity="0.25" />
          </filter>
          <clipPath id="crescentClip">
            <path d="M214 58 A124 124 0 1 0 282 252 A96 96 0 1 1 214 58 Z" />
          </clipPath>
        </defs>

        <g filter="url(#floatingPinkShadow)">
          <path
            d="M214 58 A124 124 0 1 0 282 252 A96 96 0 1 1 214 58 Z"
            fill="url(#crescentMain)"
            stroke="#c03b7f"
            strokeWidth="3.1"
            strokeLinejoin="round"
          />
          <ellipse
            cx="132"
            cy="128"
            rx="105"
            ry="68"
            transform="rotate(-24 132 128)"
            fill="url(#crescentGloss)"
            clipPath="url(#crescentClip)"
          />
          <path
            d="M202 69 A116 116 0 0 0 88 232"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.68"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M242 118 L256 151 L292 155 L265 179 L273 214 L242 196 L211 214 L219 179 L192 155 L228 151 Z"
            fill="url(#miniStarMain)"
            stroke="#c03b7f"
            strokeWidth="2.7"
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

function ServiceBubble({
  service,
  hasInsight,
  onSelect,
}: {
  service: ServiceItem;
  hasInsight: boolean;
  onSelect: (s: ServiceItem) => void;
}) {
  const Icon = service.icon;

  return (
    <button
      type="button"
      onClick={() => onSelect(service)}
      data-testid={`bubble-${service.id}`}
      className="group relative flex flex-col items-center text-center transition-transform duration-200 hover:-translate-y-1 focus:outline-none"
    >
      <span
        className="relative flex h-[54px] w-[54px] sm:h-[58px] sm:w-[58px] items-center justify-center rounded-full transition-shadow duration-200 group-hover:scale-105"
        style={{
          background: service.orbGradient,
          boxShadow: `${service.orbShadow}, inset 0 2px 3px rgba(255,255,255,0.85), inset 0 -5px 9px rgba(0,0,0,0.28)`,
          border: "1px solid rgba(255,255,255,0.55)",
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
        <Icon className="relative z-10 h-6 w-6 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]" />
        {hasInsight && (
          <span
            title="Personalized insights ready"
            className="absolute -right-1 -top-1 z-20 flex h-4 w-4 items-center justify-center rounded-full border border-white bg-[#f472b6] shadow"
          >
            <Sparkles className="h-2.5 w-2.5 text-white" />
          </span>
        )}
      </span>

      <span className="mt-1.5 max-w-[152px] text-[12px] font-medium leading-tight text-[#11151b] group-hover:text-[#c4327a] transition-colors">
        {service.label}
      </span>
    </button>
  );
}

async function readUploadedFile(file: File): Promise<UploadedDoc> {
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".txt") || lower.endsWith(".md") || lower.endsWith(".csv")) {
    const text = await file.text();
    return { fileName: file.name, text, base64: null };
  }
  const base64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
  return { fileName: file.name, text: null, base64 };
}

export default function Landing() {
  const [, setLocation] = useLocation();
  const [applicantLevel, setApplicantLevel] = useState<ApplicantLevel>("undergraduate");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchMenuOpen, setSearchMenuOpen] = useState(false);
  const [ageRange, setAgeRange] = useState<string>("Any");
  const [undergradField, setUndergradField] = useState<string>("Any / Undecided");
  const [fieldOfStudy, setFieldOfStudy] = useState<string>("Any");
  const [gradDegree, setGradDegree] = useState<string>("Any / Undecided");
  const [includeRefugeeCasework, setIncludeRefugeeCasework] = useState(false);
  const [includeImmigrantCasework, setIncludeImmigrantCasework] = useState(false);
  const [resumeDoc, setResumeDoc] = useState<UploadedDoc | null>(null);
  const [transcriptDoc, setTranscriptDoc] = useState<UploadedDoc | null>(null);
  const [insights, setInsights] = useState<ApplicantInsightsResult | null>(null);
  const [tabsOpen, setTabsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<string>("home");
  const [activeService, setActiveService] = useState<ServiceItem | null>(null);

  const searchHoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resumeInputRef = useRef<HTMLInputElement | null>(null);
  const transcriptInputRef = useRef<HTMLInputElement | null>(null);

  const openSearchMenu = () => {
    if (searchHoverTimer.current) clearTimeout(searchHoverTimer.current);
    setSearchMenuOpen(true);
  };

  const scheduleCloseSearchMenu = () => {
    if (searchHoverTimer.current) clearTimeout(searchHoverTimer.current);
    searchHoverTimer.current = setTimeout(() => setSearchMenuOpen(false), 180);
  };

  const activeFilterCount =
    (ageRange !== "Any" ? 1 : 0) +
    (applicantLevel === "undergraduate"
      ? undergradField !== "Any / Undecided"
        ? 1
        : 0
      : (fieldOfStudy !== "Any" ? 1 : 0) +
        (gradDegree !== "Any / Undecided" ? 1 : 0)) +
    (includeRefugeeCasework ? 1 : 0) +
    (includeImmigrantCasework ? 1 : 0);

  const buildCombinedQuery = (rawQuery: string) => {
    const parts: string[] = [];
    if (rawQuery.trim()) parts.push(rawQuery.trim());
    if (ageRange !== "Any") parts.push(`Age range: ${ageRange}`);
    if (applicantLevel === "undergraduate") {
      if (undergradField !== "Any / Undecided") {
        parts.push(`Undergraduate field of study: ${undergradField}`);
      }
    } else {
      if (fieldOfStudy !== "Any") parts.push(`Graduate field of interest: ${fieldOfStudy}`);
      if (gradDegree !== "Any / Undecided") {
        parts.push(`Interested graduate degree: ${gradDegree}`);
      }
    }
    const casework: string[] = [];
    if (includeRefugeeCasework) casework.push("Refugee Asylum Casework Services");
    if (includeImmigrantCasework) casework.push("Immigrant Casework Services");
    if (casework.length > 0) {
      parts.push(`Requested casework support: ${casework.join(", ")}`);
    }
    return parts.join(" | ");
  };

  const { toast } = useToast();
  const qc = useQueryClient();

  const createSession = useCreateCounselorSession();
  const createTask = useCreateCaseTask();
  const createEssay = useCreateEssay();
  const analyzeInsights = useAnalyzeApplicantInsights();

  // Restore generated tabs if user navigates back from Essay Studio / Counselor
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as {
          insights: ApplicantInsightsResult;
          applicantLevel: ApplicantLevel;
          resumeFileName?: string | null;
          transcriptFileName?: string | null;
          activeTab?: string;
        };
        if (parsed.insights) {
          setInsights(parsed.insights);
          setApplicantLevel(parsed.applicantLevel ?? "undergraduate");
          if (parsed.resumeFileName) {
            setResumeDoc({ fileName: parsed.resumeFileName, text: null, base64: null });
          }
          if (parsed.transcriptFileName) {
            setTranscriptDoc({ fileName: parsed.transcriptFileName, text: null, base64: null });
          }
          setTabsOpen(true);
          setActiveTab(parsed.activeTab ?? "scholarships");
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const persistSession = (
    nextInsights: ApplicantInsightsResult,
    nextLevel: ApplicantLevel,
    nextResumeName: string | null,
    nextTranscriptName: string | null,
    nextTab: string,
  ) => {
    try {
      sessionStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify({
          insights: nextInsights,
          applicantLevel: nextLevel,
          resumeFileName: nextResumeName,
          transcriptFileName: nextTranscriptName,
          activeTab: nextTab,
        }),
      );
    } catch {
      // ignore storage errors
    }
  };

  const runAnalysis = (
    nextResume: UploadedDoc | null,
    nextTranscript: UploadedDoc | null,
    level: ApplicantLevel = applicantLevel,
    query: string = searchQuery,
  ) => {
    setTabsOpen(true);
    setActiveTab("scholarships");

    const effectiveLevel: ApplicantLevel = level;
    const combinedQuery = buildCombinedQuery(query);

    analyzeInsights.mutate(
      {
        data: {
          applicantLevel: effectiveLevel,
          query: combinedQuery,
          resumeFileName: nextResume?.fileName ?? null,
          resumeText: nextResume?.text ?? null,
          resumeBase64: nextResume?.base64 ?? null,
          transcriptFileName: nextTranscript?.fileName ?? null,
          transcriptText: nextTranscript?.text ?? null,
          transcriptBase64: nextTranscript?.base64 ?? null,
        },
      },
      {
        onSuccess: (result) => {
          setInsights(result);
          setTabsOpen(true);
          const firstTab = result.categories[0]?.serviceId ?? "scholarships";
          setActiveTab(firstTab);
          persistSession(
            result,
            level,
            nextResume?.fileName ?? null,
            nextTranscript?.fileName ?? null,
            firstTab,
          );
        },
        onError: () => {
          toast({
            title: "Analysis failed",
            description: "Could not generate insights right now. Please try again.",
            variant: "destructive",
          });
        },
      },
    );
  };

  const handleFileChange = async (
    kind: "resume" | "transcript",
    file: File | undefined,
  ) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please upload a file smaller than 10 MB.",
        variant: "destructive",
      });
      return;
    }
    try {
      const doc = await readUploadedFile(file);
      const nextResume = kind === "resume" ? doc : resumeDoc;
      const nextTranscript = kind === "transcript" ? doc : transcriptDoc;

      if (kind === "resume") {
        setResumeDoc(doc);
      } else {
        setTranscriptDoc(doc);
      }

      if (nextResume && nextTranscript) {
        toast({
          title: "Resume & Transcript uploaded",
          description: "Opening your personalized tabs for every service...",
        });
        runAnalysis(nextResume, nextTranscript);
      } else {
        toast({
          title: kind === "resume" ? "Resume attached" : "Transcript attached",
          description:
            kind === "resume"
              ? "Now upload your transcript to automatically open your personalized tabs."
              : "Now upload your resume to automatically open your personalized tabs.",
        });
      }
    } catch {
      toast({
        title: "Could not read file",
        description: "Please try another PDF or text file.",
        variant: "destructive",
      });
    }
  };

  const handleAnalyzeSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    runAnalysis(resumeDoc, transcriptDoc);
  };

  const handleClearTabs = () => {
    setTabsOpen(false);
    setActiveTab("home");
    setInsights(null);
    setResumeDoc(null);
    setTranscriptDoc(null);
    try {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const getInsightForService = (serviceId: string): CategoryInsight | undefined =>
    insights?.categories.find((c) => c.serviceId === serviceId);

  const handleSelectBubble = (service: ServiceItem) => {
    if (tabsOpen) {
      setActiveTab(service.id);
      if (insights) {
        persistSession(
          insights,
          applicantLevel,
          resumeDoc?.fileName ?? null,
          transcriptDoc?.fileName ?? null,
          service.id,
        );
      }
      return;
    }
    setActiveService(service);
  };

  const handleStartSession = (service: ServiceItem) => {
    const levelLabel = applicantLevel === "graduate" ? "Graduate" : "Undergraduate";
    createSession.mutate(
      {
        data: {
          title: `${levelLabel} — ${service.label}`,
          persona: service.persona,
        },
      },
      {
        onSuccess: (s) => {
          qc.invalidateQueries({ queryKey: getListCounselorSessionsQueryKey() });
          qc.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
          toast({
            title: "Session started",
            description: `Opened a ${service.persona} thread for ${service.label}.`,
          });
          setActiveService(null);
          setLocation(`/counselor?session=${s.id}`);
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

  const handleStartEssayFromRec = (title: string, fitReason: string, nextStep: string) => {
    const isGrad = applicantLevel === "graduate";
    createEssay.mutate(
      {
        data: {
          title,
          essayType: isGrad ? "personal_statement" : "personal_statement",
          prompt: `${fitReason} — ${nextStep}`,
          targetSchool: isGrad ? "Graduate Applications" : "Common App",
          wordLimit: isGrad ? 1000 : 650,
          status: "brainstorming",
          content: "",
        },
      },
      {
        onSuccess: (essay) => {
          qc.invalidateQueries({ queryKey: getListEssaysQueryKey() });
          qc.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
          toast({
            title: "Essay opened in Essay Studio",
            description: title,
          });
          setLocation(`/essays/${essay.id}`);
        },
        onError: () => {
          toast({
            title: "Could not create essay",
            description: "Please try again.",
            variant: "destructive",
          });
        },
      },
    );
  };

  const handleAddTask = (
    title: string,
    description: string,
    category: ServiceItem["taskCategory"],
  ) => {
    createTask.mutate(
      {
        data: {
          title,
          description,
          category,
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
            description: title,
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

  const activeTabService =
    activeTab !== "home" ? SERVICES.find((s) => s.id === activeTab) ?? null : null;
  const activeTabInsight = activeTabService
    ? getInsightForService(activeTabService.id)
    : undefined;

  return (
    <div
      className="relative min-h-[100dvh] overflow-x-hidden text-[#1c2129] flex flex-col"
      style={{
        background:
          "linear-gradient(125deg, #dff5e6 0%, #f3f7ee 28%, #fce6f1 58%, #e4f6ea 100%)",
      }}
    >
      {/* Seamless Full-Bleed Soft & Blurry Green + Pink Mesh Blend */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute -left-[10%] top-[5%] h-[85%] w-[68%] rounded-full blur-[130px]"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(164, 229, 187, 0.58) 0%, rgba(196, 240, 211, 0.34) 50%, rgba(255,255,255,0) 78%)",
          }}
        />
        <div
          className="absolute -right-[10%] top-[10%] h-[85%] w-[68%] rounded-full blur-[135px]"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(252, 185, 220, 0.62) 0%, rgba(255, 214, 236, 0.36) 50%, rgba(255,255,255,0) 78%)",
          }}
        />
        <div
          className="absolute left-[18%] top-[34%] h-[58%] w-[64%] rounded-full blur-[140px]"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(255, 204, 230, 0.45) 0%, rgba(212, 244, 223, 0.35) 55%, rgba(255,255,255,0) 80%)",
          }}
        />
        <div
          className="absolute -bottom-[12%] left-[25%] h-[60%] w-[62%] rounded-full blur-[135px]"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(176, 234, 198, 0.52) 0%, rgba(253, 206, 230, 0.28) 55%, rgba(255,255,255,0) 80%)",
          }}
        />
      </div>

      {/* Top Aqua Search + Resume & Transcript Upload Bar (no static tabs above) */}
      <header className="sticky top-0 z-40 w-full">
        <div
          className="w-full border-b border-[#d9c3cf]/80 backdrop-blur-md"
          style={{
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.82) 0%, rgba(247,235,242,0.72) 100%)",
            boxShadow: "0 2px 8px rgba(120, 60, 95, 0.07)",
          }}
        >
          <form
            onSubmit={handleAnalyzeSubmit}
            className="mx-auto flex max-w-[1040px] flex-wrap items-center justify-center gap-2 px-3 py-2"
          >
            {/* Undergrad / Graduate Segmented Pill */}
            <div
              className="inline-flex rounded-full border border-[#96a3b3] p-[2px] text-[11px] font-semibold"
              style={{
                background: "linear-gradient(180deg, #ebd6e2 0%, #fbf2f7 100%)",
              }}
              role="group"
              aria-label="Applicant level"
            >
              <button
                type="button"
                data-testid="toggle-undergraduate"
                onClick={() => {
                  setApplicantLevel("undergraduate");
                  setGradDegree("Any / Undecided");
                }}
                className={`rounded-full px-2.5 py-0.5 transition ${
                  applicantLevel === "undergraduate"
                    ? "text-white shadow-sm"
                    : "text-[#384352] hover:text-[#c4327a]"
                }`}
                style={
                  applicantLevel === "undergraduate"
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
                data-testid="toggle-graduate"
                onClick={() => setApplicantLevel("graduate")}
                className={`rounded-full px-2.5 py-0.5 transition ${
                  applicantLevel === "graduate"
                    ? "text-white shadow-sm"
                    : "text-[#384352] hover:text-[#c4327a]"
                }`}
                style={
                  applicantLevel === "graduate"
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

            {/* Classic Aqua Pill Search Input with Hover Options Panel */}
            <div
              className="relative flex-1 min-w-[220px] max-w-[360px]"
              onMouseEnter={openSearchMenu}
              onMouseLeave={scheduleCloseSearchMenu}
            >
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748b]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={openSearchMenu}
                data-testid="input-insights-search"
                placeholder={
                  applicantLevel === "graduate"
                    ? "Search grad fellowships, funding, GRE..."
                    : "Search scholarships, programs, internships..."
                }
                className="h-[28px] w-full rounded-full border border-[#8f9cae] bg-white pl-8 pr-[78px] text-[12px] text-[#1c2129] placeholder:text-[#7c8796] focus:border-[#f472b6] focus:outline-none"
                style={{
                  boxShadow: "inset 0 1px 3px rgba(0,0,0,0.12)",
                }}
              />
              <button
                type="button"
                onClick={() => setSearchMenuOpen((prev) => !prev)}
                data-testid="button-search-options"
                className={`absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium transition ${
                  activeFilterCount > 0
                    ? "bg-[#fdf0f6] text-[#c4327a]"
                    : "bg-[#f1f5f9] text-[#475569] hover:text-[#c4327a]"
                }`}
              >
                <SlidersHorizontal className="h-2.5 w-2.5" />
                {activeFilterCount > 0 ? activeFilterCount : "Options"}
              </button>

              {searchMenuOpen && (
                <div
                  data-testid="popover-search-options"
                  onMouseEnter={openSearchMenu}
                  onMouseLeave={scheduleCloseSearchMenu}
                  className="absolute left-0 top-[calc(100%+6px)] z-50 w-[340px] sm:w-[410px] rounded-xl border border-[#9aa7b8] bg-white p-4 text-left shadow-[0_14px_34px_rgba(15,35,65,0.22)]"
                >
                  <div className="mb-3 flex items-center justify-between border-b border-[#e5ebf2] pb-2">
                    <span className="text-[11.5px] font-semibold uppercase tracking-wider text-[#c4327a]">
                      Search & Eligibility Options
                    </span>
                    {activeFilterCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setAgeRange("Any");
                          setUndergradField("Any / Undecided");
                          setFieldOfStudy("Any");
                          setGradDegree("Any / Undecided");
                          setIncludeRefugeeCasework(false);
                          setIncludeImmigrantCasework(false);
                        }}
                        className="text-[11px] font-medium text-[#64748b] hover:text-[#c4327a] hover:underline"
                      >
                        Reset
                      </button>
                    )}
                  </div>

                  <div className="space-y-3.5">
                    {/* Age Range */}
                    <div>
                      <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-[#475569]">
                        Age Range
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {AGE_RANGES.map((range) => {
                          const selected = ageRange === range;
                          return (
                            <button
                              key={range}
                              type="button"
                              data-testid={`option-age-${range}`}
                              onClick={() => setAgeRange(range)}
                              className={`rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium transition ${
                                selected
                                  ? "border-[#db3d8c] text-white shadow-sm"
                                  : "border-[#cbd5e1] bg-[#f8fafc] text-[#334155] hover:border-[#94a3b8]"
                              }`}
                              style={
                                selected
                                  ? {
                                      background:
                                        "linear-gradient(180deg, #ffbddf 0%, #f472b6 55%, #db3d8c 100%)",
                                    }
                                  : undefined
                              }
                            >
                              {range}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Undergrad Field of Study vs Graduate Field & Degree */}
                    {applicantLevel === "undergraduate" ? (
                      <div>
                        <label
                          htmlFor="search-undergrad-field-select"
                          className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#475569]"
                        >
                          Undergrad Field of Study
                        </label>
                        <select
                          id="search-undergrad-field-select"
                          data-testid="select-undergrad-field"
                          value={undergradField}
                          onChange={(e) => setUndergradField(e.target.value)}
                          className="h-[30px] w-full rounded-lg border border-[#b6c2d1] bg-[#fcfdff] px-2 text-[12px] text-[#1c2129] focus:border-[#f472b6] focus:outline-none"
                        >
                          {UNDERGRAD_FIELDS.map((f) => (
                            <option key={f} value={f}>
                              {f}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="search-field-select"
                            className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#475569]"
                          >
                            Field of Interest
                          </label>
                          <select
                            id="search-field-select"
                            data-testid="select-field-of-study"
                            value={fieldOfStudy}
                            onChange={(e) => setFieldOfStudy(e.target.value)}
                            className="h-[30px] w-full rounded-lg border border-[#b6c2d1] bg-[#fcfdff] px-2 text-[12px] text-[#1c2129] focus:border-[#f472b6] focus:outline-none"
                          >
                            {GRADUATE_FIELDS.map((f) => (
                              <option key={f} value={f}>
                                {f}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="search-grad-degree-select"
                            className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#475569]"
                          >
                            Graduate Degree
                          </label>
                          <select
                            id="search-grad-degree-select"
                            data-testid="select-graduate-degree"
                            value={gradDegree}
                            onChange={(e) => setGradDegree(e.target.value)}
                            className="h-[30px] w-full rounded-lg border border-[#b6c2d1] bg-[#fcfdff] px-2 text-[12px] text-[#1c2129] focus:border-[#f472b6] focus:outline-none"
                          >
                            {GRADUATE_DEGREES.map((deg) => (
                              <option key={deg} value={deg}>
                                {deg}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    )}

                    {/* Casework Services Checkboxes */}
                    <div className="rounded-lg border border-[#e2e8f0] bg-[#f8fafd] p-2.5">
                      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-[#475569]">
                        Casework Services
                      </p>
                      <div className="space-y-2">
                        <label className="flex cursor-pointer items-center gap-2 text-[12.5px] text-[#1e293b]">
                          <input
                            type="checkbox"
                            data-testid="checkbox-refugee-casework"
                            checked={includeRefugeeCasework}
                            onChange={(e) => setIncludeRefugeeCasework(e.target.checked)}
                            className="h-3.5 w-3.5 rounded border-[#94a3b8] accent-[#f472b6]"
                          />
                          <span>Refugee Asylum Casework Services</span>
                        </label>
                        <label className="flex cursor-pointer items-center gap-2 text-[12.5px] text-[#1e293b]">
                          <input
                            type="checkbox"
                            data-testid="checkbox-immigrant-casework"
                            checked={includeImmigrantCasework}
                            onChange={(e) => setIncludeImmigrantCasework(e.target.checked)}
                            className="h-3.5 w-3.5 rounded border-[#94a3b8] accent-[#f472b6]"
                          />
                          <span>Immigrant Casework Services</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Hidden File Inputs */}
            <input
              ref={resumeInputRef}
              type="file"
              accept=".pdf,.txt,.md,.doc,.docx"
              className="hidden"
              onChange={(e) => {
                handleFileChange("resume", e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <input
              ref={transcriptInputRef}
              type="file"
              accept=".pdf,.txt,.md,.csv"
              className="hidden"
              onChange={(e) => {
                handleFileChange("transcript", e.target.files?.[0]);
                e.target.value = "";
              }}
            />

            {/* Resume Upload Pill */}
            {resumeDoc ? (
              <span className="inline-flex h-[28px] items-center gap-1 rounded-full border border-[#f472b6]/40 bg-[#fff0f7] px-2.5 text-[11.5px] font-medium text-[#b53072]">
                <FileText className="h-3 w-3 shrink-0" />
                <span className="max-w-[100px] truncate">{resumeDoc.fileName}</span>
                <button
                  type="button"
                  onClick={() => setResumeDoc(null)}
                  aria-label="Remove resume"
                  className="ml-0.5 hover:text-[#94192e]"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ) : (
              <button
                type="button"
                data-testid="button-upload-resume"
                onClick={() => resumeInputRef.current?.click()}
                className="inline-flex h-[28px] items-center gap-1 rounded-full border border-[#96a3b3] px-2.5 text-[11.5px] font-medium text-[#2c3440] hover:text-[#c4327a] transition"
                style={{
                  background: "linear-gradient(180deg, #ffffff 0%, #f6e7f0 100%)",
                }}
              >
                <Upload className="h-3 w-3" />
                Resume
              </button>
            )}

            {/* Transcript Upload Pill */}
            {transcriptDoc ? (
              <span className="inline-flex h-[28px] items-center gap-1 rounded-full border border-[#f472b6]/40 bg-[#fff0f7] px-2.5 text-[11.5px] font-medium text-[#b53072]">
                <FileText className="h-3 w-3 shrink-0" />
                <span className="max-w-[100px] truncate">{transcriptDoc.fileName}</span>
                <button
                  type="button"
                  onClick={() => setTranscriptDoc(null)}
                  aria-label="Remove transcript"
                  className="ml-0.5 hover:text-[#94192e]"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ) : (
              <button
                type="button"
                data-testid="button-upload-transcript"
                onClick={() => transcriptInputRef.current?.click()}
                className="inline-flex h-[28px] items-center gap-1 rounded-full border border-[#96a3b3] px-2.5 text-[11.5px] font-medium text-[#2c3440] hover:text-[#c4327a] transition"
                style={{
                  background: "linear-gradient(180deg, #ffffff 0%, #f6e7f0 100%)",
                }}
              >
                <Upload className="h-3 w-3" />
                Transcript
              </button>
            )}

            {/* Get Insights Aqua Button */}
            <button
              type="submit"
              disabled={analyzeInsights.isPending}
              data-testid="button-get-insights"
              className="inline-flex h-[28px] items-center gap-1.5 rounded-full px-3.5 text-[11.5px] font-semibold text-white transition hover:brightness-105 disabled:opacity-65"
              style={{
                background:
                  "linear-gradient(180deg, #ffc4e3 0%, #f472b6 52%, #db3d8c 100%)",
                boxShadow:
                  "0 2px 6px rgba(219, 61, 140, 0.35), inset 0 1px 1px rgba(255,255,255,0.75)",
              }}
            >
              {analyzeInsights.isPending ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="h-3 w-3" />
                  Get Insights
                </>
              )}
            </button>
          </form>
        </div>

        {/* Dynamic Icon Tabs — automatically opened when Resume + Transcript are uploaded */}
        {tabsOpen && (
          <div className="w-full border-b border-[#d4b8c8] bg-[#f4f7fb] pt-2">
            <div className="mx-auto flex max-w-[1160px] items-end gap-1 overflow-x-auto px-3">
              {/* Home Tab */}
              <button
                type="button"
                onClick={() => setActiveTab("home")}
                data-testid="dynamic-tab-home"
                className={`flex h-[32px] shrink-0 items-center gap-1.5 rounded-t-[8px] border border-b-0 border-[#d4b8c8] px-3 text-[12px] transition ${
                  activeTab === "home"
                    ? "font-semibold text-[#c4327a]"
                    : "font-medium text-[#2c3440] hover:text-[#c4327a]"
                }`}
                style={{
                  background:
                    activeTab === "home"
                      ? "linear-gradient(180deg, #ffffff 0%, #fff2f8 48%, #f8dce9 52%, #ffffff 100%)"
                      : "linear-gradient(180deg, #fcfdff 0%, #e7ecf2 48%, #cfd7e2 52%, #dfe5ee 100%)",
                  boxShadow:
                    activeTab === "home"
                      ? "inset 0 1px 0 #ffffff, inset 0 2px 0 rgba(244, 114, 182, 0.28)"
                      : "inset 0 1px 0 rgba(255,255,255,0.9)",
                }}
              >
                <Home className="h-3.5 w-3.5" />
                <span>Home</span>
              </button>

              {/* One Aqua Tab per Orbiting Icon */}
              {SERVICES.map((service) => {
                const Icon = service.icon;
                const isActive = activeTab === service.id;
                const catInsight = getInsightForService(service.id);
                const count = catInsight?.recommendations.length ?? 0;

                return (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(service.id);
                      if (insights) {
                        persistSession(
                          insights,
                          applicantLevel,
                          resumeDoc?.fileName ?? null,
                          transcriptDoc?.fileName ?? null,
                          service.id,
                        );
                      }
                    }}
                    data-testid={`dynamic-tab-${service.id}`}
                    className={`flex h-[32px] shrink-0 items-center gap-1.5 rounded-t-[8px] border border-b-0 border-[#d4b8c8] px-2.5 text-[12px] transition ${
                      isActive
                        ? "font-semibold text-[#c4327a]"
                        : "font-medium text-[#2c3440] hover:text-[#c4327a]"
                    }`}
                    style={{
                      background: isActive
                        ? "linear-gradient(180deg, #ffffff 0%, #fff2f8 48%, #f8dce9 52%, #ffffff 100%)"
                        : "linear-gradient(180deg, #fcfdff 0%, #e7ecf2 48%, #cfd7e2 52%, #dfe5ee 100%)",
                      boxShadow: isActive
                        ? "inset 0 1px 0 #ffffff, inset 0 2px 0 rgba(244, 114, 182, 0.28)"
                        : "inset 0 1px 0 rgba(255,255,255,0.9)",
                    }}
                  >
                    <span
                      className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full"
                      style={{ background: service.orbGradient }}
                    >
                      <Icon className="h-2.5 w-2.5 text-white" />
                    </span>
                    <span className="whitespace-nowrap">{service.shortLabel}</span>
                    {count > 0 && (
                      <span className="rounded-full bg-[#f472b6]/15 px-1.5 py-0.2 text-[10px] font-semibold text-[#c4327a]">
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}

              {/* Close tabs button */}
              <button
                type="button"
                onClick={handleClearTabs}
                title="Close personalized tabs"
                aria-label="Close personalized tabs"
                className="mb-1 ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#5c6775] hover:bg-[#dfe6f0] hover:text-[#1c2129]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content: Either the 2001 Apple Spiral Hub OR the Active Icon Tab Workspace */}
      {!tabsOpen || activeTab === "home" ? (
        <main className="relative z-10 mx-auto flex w-full max-w-[980px] flex-1 flex-col items-center justify-center px-4 pt-3 pb-4 sm:pt-5">
          <h1
            className="text-center text-[34px] sm:text-[42px] md:text-[46px] leading-[1.02] tracking-[-0.03em] text-[#11151b] font-medium select-none"
            style={{
              fontFamily: "'EB Garamond', Georgia, serif",
              transform: "scaleX(0.9)",
            }}
          >
            The center of your
            <br />
            academic journey.
          </h1>

          {/* Desktop: true circular orbit hugging the central disc */}
          <div className="relative mt-1 hidden lg:flex h-[425px] w-[760px] items-center justify-center">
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
                  <ServiceBubble
                    service={service}
                    hasInsight={Boolean(getInsightForService(service.id))}
                    onSelect={handleSelectBubble}
                  />
                </div>
              );
            })}
          </div>

          {/* Mobile / Tablet fallback */}
          <div className="mt-4 flex flex-col items-center gap-6 lg:hidden w-full">
            <FloatingBabyPinkCrescentStar />
            <div className="grid w-full grid-cols-2 gap-4 sm:grid-cols-4">
              {SERVICES.map((service) => (
                <ServiceBubble
                  key={service.id}
                  service={service}
                  hasInsight={Boolean(getInsightForService(service.id))}
                  onSelect={handleSelectBubble}
                />
              ))}
            </div>
          </div>
        </main>
      ) : (
        /* Personalized Full-Page Aqua Tab Workspace for the Active Icon */
        <main className="relative z-10 mx-auto w-full max-w-[980px] flex-1 px-4 py-7 sm:px-6">
          {/* Applicant Profile Synthesis Banner */}
          {insights && (
            <div className="mb-6 rounded-2xl border border-[#f7c9e0] bg-[#fff2f8] p-4 shadow-sm">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#c4327a]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  {insights.applicantLevel === "graduate"
                    ? "Graduate Applicant Profile"
                    : "Undergraduate Applicant Profile"}
                </span>
                {resumeDoc && (
                  <span className="rounded-full border border-[#cbd5e1] bg-white px-2.5 py-0.5 text-[11px] font-medium normal-case text-[#334155]">
                    Resume: {resumeDoc.fileName}
                  </span>
                )}
                {transcriptDoc && (
                  <span className="rounded-full border border-[#cbd5e1] bg-white px-2.5 py-0.5 text-[11px] font-medium normal-case text-[#334155]">
                    Transcript: {transcriptDoc.fileName}
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#1e293b]">
                {insights.profileSummary}
              </p>
            </div>
          )}

          {/* Loading State while AI analyzes the uploaded Resume & Transcript */}
          {analyzeInsights.isPending && (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-[#cfd7e2] bg-[#f8fafd] px-6 py-16 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-[#f472b6]" />
              <h2
                className="mt-4 text-3xl text-[#141921]"
                style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
              >
                Reading your resume & transcript...
              </h2>
              <p className="mt-2 max-w-md text-[13.5px] text-[#4b5563]">
                Matching your coursework, GPA, activities, and goals to scholarships, programs, internships, fellowships, test prep, casework, and essay angles.
              </p>
            </div>
          )}

          {/* Active Icon Tab Recommendations */}
          {!analyzeInsights.isPending && activeTabService && (() => {
            const Icon = activeTabService.icon;
            const isGrad = applicantLevel === "graduate";
            const fallbackHighlights = isGrad
              ? activeTabService.highlightsGrad
              : activeTabService.highlightsUndergrad;
            const isEssayTab = activeTabService.id === "essay-assistant";

            return (
              <div className="space-y-6">
                {/* Tab Header */}
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#dde3ec] pb-5">
                  <div className="flex items-start gap-4">
                    <span
                      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full"
                      style={{
                        background: activeTabService.orbGradient,
                        boxShadow: `${activeTabService.orbShadow}, inset 0 2px 3px rgba(255,255,255,0.85)`,
                      }}
                    >
                      <Icon className="h-7 w-7 text-white" />
                    </span>
                    <div>
                      <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#c4327a]">
                        {isGrad ? "Graduate Recommendations" : "Undergraduate Recommendations"}
                      </p>
                      <h1
                        className="mt-1 text-3xl sm:text-4xl leading-tight text-[#141921]"
                        style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                      >
                        {activeTabService.tabHeading}
                      </h1>
                      <p className="mt-1.5 max-w-2xl text-[13.5px] leading-relaxed text-[#475569]">
                        {activeTabInsight?.matchSummary ??
                          (isGrad
                            ? activeTabService.summaryGrad
                            : activeTabService.summaryUndergrad)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {isEssayTab && (
                      <button
                        type="button"
                        onClick={() => setLocation("/essays")}
                        data-testid="button-open-essay-studio"
                        className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12.5px] font-semibold text-white shadow-sm transition hover:brightness-105"
                        style={{
                          background:
                            "linear-gradient(180deg, #ffc4e3 0%, #f472b6 52%, #db3d8c 100%)",
                          boxShadow:
                            "0 3px 8px rgba(219, 61, 140, 0.35), inset 0 1px 1px rgba(255,255,255,0.7)",
                        }}
                      >
                        <PenTool className="h-3.5 w-3.5" />
                        Open Essay Studio
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={createSession.isPending}
                      onClick={() => handleStartSession(activeTabService)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#aeb9c7] px-4 py-2 text-[12.5px] font-medium text-[#27313f] transition hover:bg-[#f1f5f9]"
                      style={{
                        background: "linear-gradient(180deg, #ffffff 0%, #e5ebf2 100%)",
                      }}
                    >
                      <MessagesSquare className="h-3.5 w-3.5" />
                      Discuss with AI{" "}
                      {activeTabService.persona === "caseworker"
                        ? "Caseworker"
                        : activeTabService.persona === "essayist"
                          ? "Essayist"
                          : "Counselor"}
                    </button>
                  </div>
                </div>

                {/* Personalized AI Matches */}
                <div className="grid gap-4">
                  {activeTabInsight && activeTabInsight.recommendations.length > 0
                    ? activeTabInsight.recommendations.map((rec, idx) => (
                        <div
                          key={`${rec.name}-${idx}`}
                          data-testid={`rec-card-${activeTabService.id}-${idx}`}
                          className="rounded-2xl border border-[#cfd7e2] bg-white p-5 shadow-[0_2px_8px_rgba(15,35,65,0.05)] transition hover:border-[#9eb7d9]"
                        >
                          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                            <div className="space-y-1.5">
                              <div className="flex items-center gap-2">
                                <span
                                  className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold text-white"
                                  style={{ background: activeTabService.orbGradient }}
                                >
                                  {idx + 1}
                                </span>
                                <h3
                                  className="text-xl font-medium text-[#111827]"
                                  style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                                >
                                  {rec.name}
                                </h3>
                              </div>
                              <p className="text-[13.5px] leading-relaxed text-[#334155]">
                                {rec.fitReason}
                              </p>
                              <p className="text-[12.5px] font-medium text-[#c4327a]">
                                Next step: {rec.nextStep}
                              </p>
                            </div>

                            <div className="flex shrink-0 flex-wrap items-center gap-2">
                              {isEssayTab && (
                                <button
                                  type="button"
                                  disabled={createEssay.isPending}
                                  onClick={() =>
                                    handleStartEssayFromRec(
                                      rec.name,
                                      rec.fitReason,
                                      rec.nextStep,
                                    )
                                  }
                                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-semibold text-white shadow-sm transition hover:brightness-105 disabled:opacity-60"
                                  style={{
                                    background:
                                      "linear-gradient(180deg, #ffc4e3 0%, #f472b6 52%, #db3d8c 100%)",
                                  }}
                                >
                                  <PenTool className="h-3.5 w-3.5" />
                                  Draft in Studio
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={createTask.isPending}
                                onClick={() =>
                                  handleAddTask(
                                    rec.name,
                                    `${rec.fitReason} Next step: ${rec.nextStep}`,
                                    activeTabService.taskCategory,
                                  )
                                }
                                className="inline-flex items-center gap-1 rounded-full border border-[#aeb9c7] px-3.5 py-1.5 text-[12px] font-medium text-[#27313f] transition hover:bg-[#f8fafc] disabled:opacity-60"
                                style={{
                                  background:
                                    "linear-gradient(180deg, #ffffff 0%, #e5ebf2 100%)",
                                }}
                              >
                                <Plus className="h-3.5 w-3.5" />
                                Add to Checklist
                              </button>
                            </div>
                          </div>
                        </div>
                      ))
                    : fallbackHighlights.map((item, idx) => (
                        <div
                          key={item.name}
                          className="rounded-2xl border border-[#cfd7e2] bg-white p-5 shadow-sm"
                        >
                          <div className="flex items-start gap-2.5">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#f472b6]" />
                            <div>
                              <h3
                                className="text-xl text-[#111827]"
                                style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                              >
                                {idx + 1}. {item.name}
                              </h3>
                              <p className="mt-1 text-[13.5px] text-[#475569]">
                                {item.detail}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                </div>
              </div>
            );
          })()}
        </main>
      )}

      {/* Interactive Service Spotlight Modal (when clicking any of the 8 bubbles before uploading) */}
      {activeService && (() => {
        const isGrad = applicantLevel === "graduate";
        const summaryText = isGrad
          ? activeService.summaryGrad
          : activeService.summaryUndergrad;
        const highlights = isGrad
          ? activeService.highlightsGrad
          : activeService.highlightsUndergrad;
        const defaultTaskTitle = isGrad
          ? activeService.defaultTaskTitleGrad
          : activeService.defaultTaskTitleUndergrad;

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px]"
            onClick={() => setActiveService(null)}
          >
            <div
              className="relative w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-xl border border-[#9ba8b8] bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="flex items-center justify-between border-b border-[#b7c2d0] px-4 py-2.5 sticky top-0 z-10"
                style={{
                  background: "linear-gradient(180deg, #f8fafd 0%, #dce3ee 100%)",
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
                  {activeService.label} ({isGrad ? "Graduate" : "Undergraduate"})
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
                      {summaryText}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 rounded-lg border border-[#e2e7ef] bg-[#f8fafc] p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
                    {isGrad ? "Graduate Starting Points" : "Undergraduate Starting Points"}
                  </p>
                  {highlights.map((item) => (
                    <div key={item.name} className="flex items-start gap-2 text-[12.5px]">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#f472b6]" />
                      <div>
                        <span className="font-semibold text-[#1e293b]">{item.name}: </span>
                        <span className="text-[#475569]">{item.detail}</span>
                      </div>
                    </div>
                  ))}
                </div>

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
                          "linear-gradient(180deg, #ffc4e3 0%, #f472b6 52%, #db3d8c 100%)",
                        boxShadow:
                          "0 3px 8px rgba(219, 61, 140, 0.35), inset 0 1px 1px rgba(255,255,255,0.7)",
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
                        "linear-gradient(180deg, #ffc4e3 0%, #f472b6 52%, #db3d8c 100%)",
                      boxShadow:
                        "0 3px 8px rgba(219, 61, 140, 0.35), inset 0 1px 1px rgba(255,255,255,0.7)",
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
                    onClick={() =>
                      handleAddTask(
                        defaultTaskTitle,
                        summaryText,
                        activeService.taskCategory,
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#aeb9c7] px-3.5 py-2 text-[12.5px] font-medium text-[#27313f] transition hover:bg-[#f1f5f9] disabled:opacity-60"
                    style={{
                      background: "linear-gradient(180deg, #ffffff 0%, #e5ebf2 100%)",
                    }}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {createTask.isPending ? "Adding..." : "Add to Checklist"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
