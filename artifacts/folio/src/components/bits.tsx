import type { ReactNode } from "react";
import { AlertTriangle, RotateCw } from "lucide-react";
import { cn } from "@/lib/utils";

export const ESSAY_TYPE_LABEL: Record<string, string> = {
  personal_statement: "Personal Statement",
  supplemental: "Supplemental",
  uc_piq: "UC PIQ",
  scholarship: "Scholarship",
};

export const STATUS_META: Record<string, { label: string; dot: string; chip: string }> = {
  brainstorming: {
    label: "Brainstorming",
    dot: "bg-[#d99000]",
    chip: "bg-[#fff6dc] text-[#8a5800] border border-[#f0d07a]",
  },
  drafting: {
    label: "Drafting",
    dot: "bg-[#f472b6]",
    chip: "bg-[#fff0f7] text-[#b53072] border border-[#f7bddb]",
  },
  revising: {
    label: "Revising",
    dot: "bg-[#6d42d9]",
    chip: "bg-[#f2ecff] text-[#4c24a8] border border-[#d0bfff]",
  },
  polished: {
    label: "Polished",
    dot: "bg-[#1f9e44]",
    chip: "bg-[#e6f9ec] text-[#116b2b] border border-[#a9e5bb]",
  },
};

export const CATEGORY_LABEL: Record<string, string> = {
  essay: "Essays",
  financial_aid: "Financial Aid",
  recommendations: "Recommendations",
  testing: "Testing",
  deadline: "Deadlines",
  campus_fit: "Campus Fit",
};

export const PERSONA_META: Record<string, { label: string; role: string; mono: string; tint: string }> = {
  counselor: { label: "College Counselor", role: "Lists, fit, strategy", mono: "Co", tint: "bg-[#f472b6]" },
  caseworker: { label: "Application Caseworker", role: "Deadlines, aid, logistics", mono: "Ca", tint: "bg-[#1f9e44]" },
  essayist: { label: "Personal Statement Essayist", role: "Voice, story, craft", mono: "Es", tint: "bg-[#6d42d9]" },
};

export function StatusChip({ status }: { status: string }) {
  const m = STATUS_META[status] ?? STATUS_META.drafting;
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium tracking-wide", m.chip)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", m.dot)} />
      {m.label}
    </span>
  );
}

export function PageHeader({ eyebrow, title, children }: { eyebrow: string; title: ReactNode; children?: ReactNode }) {
  return (
    <header className="rise mb-7 flex flex-col gap-4 border-b border-[#e8d5e0] pb-5 md:flex-row md:items-end md:justify-between">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#c4327a]">{eyebrow}</p>
        <h1 className="font-display mt-1 text-4xl font-normal leading-[1.04] tracking-[-0.02em] text-[#11151b] md:text-[46px]">
          {title}
        </h1>
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </header>
  );
}

export function Skel({ className }: { className?: string }) {
  return <div className={cn("skel", className)} />;
}

export function ErrorState({ message, onRetry }: { message?: string; onRetry: () => void }) {
  return (
    <div className="rise mx-auto flex max-w-md flex-col items-center rounded-xl border border-[#b7c2d0] bg-[#f8fafd] p-10 text-center shadow-sm">
      <AlertTriangle className="h-6 w-6 text-destructive" />
      <p className="font-display mt-4 text-2xl text-[#141921]">We couldn&apos;t load this page.</p>
      <p className="mt-2 text-sm text-muted-foreground">{message ?? "We couldn't reach your workspace. Nothing was lost."}</p>
      <button data-testid="button-retry" onClick={onRetry} className={cn(btnPrimary, "mt-6")}>
        <RotateCw className="h-3.5 w-3.5" /> Try again
      </button>
    </div>
  );
}

export function EmptyState({ title, body, action, mark }: { title: string; body: string; action?: ReactNode; mark?: string }) {
  return (
    <div className="rise relative overflow-hidden rounded-xl border border-[#e3cdd9] bg-[#fff9fc] px-8 py-14 text-center shadow-sm">
      <span className="font-display pointer-events-none absolute -right-4 -top-10 select-none text-[10rem] italic leading-none text-[#f472b6]/12">{mark ?? "f."}</span>
      <p className="font-display text-2xl text-[#141921]">{title}</p>
      <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">{body}</p>
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}

export const btnPrimary =
  "aqua-btn inline-flex items-center justify-center gap-2 rounded-full px-5 py-2 text-sm font-medium transition active:translate-y-[0.5px] disabled:opacity-50 disabled:pointer-events-none";
export const btnEmber =
  "aqua-btn inline-flex items-center justify-center gap-2 rounded-full px-5 py-2 text-sm font-medium transition active:translate-y-[0.5px] disabled:opacity-50 disabled:pointer-events-none";
export const btnGhost =
  "aqua-btn-silver inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition disabled:opacity-50";
export const field =
  "w-full rounded-lg border border-[#d4b8c8] bg-white px-3 py-2 text-sm text-[#1c2129] shadow-[inset_0_1px_2px_rgba(140,45,95,0.08)] outline-none transition focus:border-[#f472b6] focus:ring-2 focus:ring-[#f472b6]/25";
export const labelCls =
  "mb-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-[#7a5d6d]";

export function fmtDate(d: string | null | undefined, opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }) {
  if (!d) return "";
  const dt = new Date(d);
  return isNaN(dt.getTime()) ? "" : dt.toLocaleDateString(undefined, opts);
}

export function daysUntil(d: string | null | undefined) {
  if (!d) return null;
  const ms = new Date(d).getTime() - new Date().setHours(0, 0, 0, 0);
  return Math.round(ms / 86400000);
}

export function countWords(s: string) {
  const t = s.trim();
  return t ? t.split(/\s+/).length : 0;
}
