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
  brainstorming: { label: "Brainstorming", dot: "bg-[hsl(var(--gold))]", chip: "bg-[hsl(var(--gold)/0.16)] text-[hsl(36_60%_30%)]" },
  drafting: { label: "Drafting", dot: "bg-[hsl(var(--ember))]", chip: "bg-[hsl(var(--ember)/0.13)] text-[hsl(14_60%_38%)]" },
  revising: { label: "Revising", dot: "bg-[hsl(200_35%_50%)]", chip: "bg-[hsl(200_35%_50%/0.14)] text-[hsl(200_40%_30%)]" },
  polished: { label: "Polished", dot: "bg-[hsl(var(--sage))]", chip: "bg-[hsl(var(--sage)/0.16)] text-[hsl(152_30%_26%)]" },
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
  counselor: { label: "College Counselor", role: "Lists, fit, strategy", mono: "Co", tint: "bg-[hsl(var(--sage))]" },
  caseworker: { label: "Application Caseworker", role: "Deadlines, aid, logistics", mono: "Ca", tint: "bg-[hsl(var(--gold))]" },
  essayist: { label: "Personal Statement Essayist", role: "Voice, story, craft", mono: "Es", tint: "bg-[hsl(var(--ember))]" },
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
    <header className="rise mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[hsl(var(--ember))]">{eyebrow}</p>
        <h1 className="font-display mt-2 text-4xl font-light leading-[1.05] md:text-5xl">{title}</h1>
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
    <div className="rise mx-auto flex max-w-md flex-col items-center rounded-2xl border border-dashed border-[hsl(var(--destructive)/0.4)] bg-card p-10 text-center">
      <AlertTriangle className="h-6 w-6 text-destructive" />
      <p className="font-display mt-4 text-2xl">The page slipped out of the folder.</p>
      <p className="mt-2 text-sm text-muted-foreground">{message ?? "We couldn't reach your workspace. Nothing was lost."}</p>
      <button data-testid="button-retry" onClick={onRetry} className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm text-primary-foreground transition hover:-translate-y-0.5">
        <RotateCw className="h-3.5 w-3.5" /> Try again
      </button>
    </div>
  );
}

export function EmptyState({ title, body, action, mark }: { title: string; body: string; action?: ReactNode; mark?: string }) {
  return (
    <div className="rise relative overflow-hidden rounded-2xl border border-dashed border-input bg-card/60 px-8 py-14 text-center">
      <span className="font-display pointer-events-none absolute -right-4 -top-10 select-none text-[10rem] italic leading-none text-[hsl(var(--ember)/0.08)]">{mark ?? "f."}</span>
      <p className="font-display text-2xl">{title}</p>
      <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">{body}</p>
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}

export const btnPrimary = "inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-md transition hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:pointer-events-none";
export const btnEmber = "inline-flex items-center justify-center gap-2 rounded-full bg-[hsl(var(--ember))] px-5 py-2.5 text-sm font-medium text-[hsl(var(--accent-foreground))] shadow-md transition hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:pointer-events-none";
export const btnGhost = "inline-flex items-center justify-center gap-2 rounded-full border border-input bg-card px-4 py-2 text-sm transition hover:border-foreground/40 disabled:opacity-50";
export const field = "w-full rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none transition focus:border-[hsl(var(--ember))] focus:ring-2 focus:ring-[hsl(var(--ember)/0.15)]";
export const labelCls = "mb-1.5 block font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground";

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
