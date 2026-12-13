import { Link } from "wouter";
import { ArrowUpRight, PenLine } from "lucide-react";
import { useGetDashboardSummary, useGetStudentProfile } from "@workspace/api-client-react";
import { PageHeader, Skel, ErrorState, EmptyState, StatusChip, STATUS_META, ESSAY_TYPE_LABEL, CATEGORY_LABEL, PERSONA_META, fmtDate, daysUntil, btnEmber } from "@/components/bits";
import { cn } from "@/lib/utils";

function Ring({ value }: { value: number }) {
  const r = 70;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 180 180" className="h-44 w-44 -rotate-90">
      <circle cx="90" cy="90" r={r} fill="none" stroke="hsl(var(--sidebar-accent))" strokeWidth="10" />
      <circle cx="90" cy="90" r={r} fill="none" stroke="hsl(var(--sidebar-primary))" strokeWidth="10" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (c * Math.min(100, value)) / 100} style={{ transition: "stroke-dashoffset 1.4s cubic-bezier(.2,.7,.2,1)" }} />
    </svg>
  );
}

export default function Dashboard() {
  const { data, isLoading, isError, refetch } = useGetDashboardSummary();
  const { data: profile } = useGetStudentProfile();
  const first = profile?.fullName?.split(" ")[0];
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  if (isError) return <ErrorState onRetry={() => refetch()} />;

  return (
    <div>
      <PageHeader eyebrow={new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })} title={<>{greet}{first ? <>, <em className="text-[hsl(var(--ember))]">{first}</em></> : ""}.</>}>
        <Link href="/essays" className={btnEmber} data-testid="link-write"><PenLine className="h-4 w-4" />Open the studio</Link>
      </PageHeader>

      {isLoading || !data ? (
        <div className="grid gap-5 md:grid-cols-3"><Skel className="h-64 md:col-span-2" /><Skel className="h-64" /><Skel className="h-48" /><Skel className="h-48 md:col-span-2" /></div>
      ) : (
        <div className="grid gap-5 md:grid-cols-12">
          <section className="rise relative overflow-hidden rounded-3xl bg-sidebar p-7 text-sidebar-foreground md:col-span-7" data-testid="card-readiness">
            <span className="font-display pointer-events-none absolute -bottom-16 -right-6 text-[14rem] italic leading-none text-white/[0.03]">ready</span>
            <div className="flex flex-col items-center gap-8 sm:flex-row">
              <div className="relative">
                <Ring value={data.readinessScore} />
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display text-5xl font-light" data-testid="text-readiness">{Math.round(data.readinessScore)}</span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] opacity-60">readiness</span>
                </div>
              </div>
              <div className="flex-1 space-y-5">
                <p className="font-display text-2xl leading-snug">
                  {data.readinessScore >= 75 ? "You're nearly there. Polish, then let go." : data.readinessScore >= 40 ? "Steady progress. Keep the drafts moving." : "Every folio starts blank. Begin with one true sentence."}
                </p>
                <div className="grid grid-cols-3 gap-3 border-t border-sidebar-border pt-4 font-mono text-xs">
                  <div><p className="text-xl text-sidebar-foreground">{data.totalEssays}</p><p className="opacity-55">essays</p></div>
                  <div><p className="text-xl text-sidebar-foreground">{data.totalWordsWritten.toLocaleString()}</p><p className="opacity-55">words</p></div>
                  <div><p className="text-xl text-sidebar-foreground">{data.completedTasks}/{data.totalTasks}</p><p className="opacity-55">tasks</p></div>
                </div>
              </div>
            </div>
          </section>

          <section className="rise rounded-3xl border bg-card p-6 md:col-span-5" style={{ animationDelay: "80ms" }}>
            <h2 className="font-display text-xl">Essay pipeline</h2>
            <div className="mt-5 flex h-3 overflow-hidden rounded-full bg-muted">
              {(["brainstorming", "drafting", "revising", "polished"] as const).map((s) => (
                <div key={s} className={cn("h-full transition-all duration-700", STATUS_META[s].dot)} style={{ width: `${data.totalEssays ? (data.essaysByStatus[s] / data.totalEssays) * 100 : 0}%` }} />
              ))}
            </div>
            <ul className="mt-5 space-y-3">
              {(["brainstorming", "drafting", "revising", "polished"] as const).map((s) => (
                <li key={s} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2"><span className={cn("h-2 w-2 rounded-full", STATUS_META[s].dot)} />{STATUS_META[s].label}</span>
                  <span className="font-mono" data-testid={`text-status-${s}`}>{data.essaysByStatus[s]}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rise rounded-3xl border bg-card p-6 md:col-span-5" style={{ animationDelay: "140ms" }}>
            <div className="flex items-center justify-between"><h2 className="font-display text-xl">On the horizon</h2><Link href="/caseworker" className="text-xs text-muted-foreground hover:text-foreground" data-testid="link-all-tasks">All tasks</Link></div>
            {data.upcomingTasks.length === 0 ? (
              <p className="mt-6 text-sm text-muted-foreground">No deadlines pressing. A rare, quiet week.</p>
            ) : (
              <ul className="mt-4 divide-y">
                {data.upcomingTasks.slice(0, 6).map((t, i) => {
                  const d = daysUntil(t.dueDate);
                  return (
                    <li key={t.id} className="rise flex items-center gap-4 py-3" style={{ animationDelay: `${200 + i * 50}ms` }} data-testid={`row-upcoming-${t.id}`}>
                      <div className="w-12 text-center">
                        <p className="font-display text-2xl leading-none">{t.dueDate ? new Date(t.dueDate).getDate() : "—"}</p>
                        <p className="font-mono text-[10px] uppercase text-muted-foreground">{fmtDate(t.dueDate, { month: "short" })}</p>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm">{t.title}</p>
                        <p className="text-xs text-muted-foreground">{CATEGORY_LABEL[t.category]}{t.schoolName ? ` · ${t.schoolName}` : ""}</p>
                      </div>
                      {d !== null && <span className={cn("font-mono text-[11px]", d <= 7 ? "text-[hsl(var(--ember))]" : "text-muted-foreground")}>{d < 0 ? `${-d}d late` : `${d}d`}</span>}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="rise rounded-3xl border bg-card p-6 md:col-span-7" style={{ animationDelay: "200ms" }}>
            <div className="flex items-center justify-between"><h2 className="font-display text-xl">Recent pages</h2><Link href="/essays" className="text-xs text-muted-foreground hover:text-foreground" data-testid="link-all-essays">Studio</Link></div>
            {data.recentEssays.length === 0 ? (
              <div className="mt-4"><EmptyState title="Nothing on the desk yet" body="Start a personal statement and Folio will keep it here." /></div>
            ) : (
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {data.recentEssays.slice(0, 4).map((e, i) => (
                  <li key={e.id} className="rise" style={{ animationDelay: `${260 + i * 60}ms` }}>
                    <Link href={`/essays/${e.id}`} className="group block rounded-2xl border bg-background/60 p-4 transition hover:-translate-y-0.5 hover:shadow-md" data-testid={`link-recent-essay-${e.id}`}>
                      <div className="flex items-center justify-between"><StatusChip status={e.status} /><ArrowUpRight className="h-4 w-4 opacity-0 transition group-hover:opacity-60" /></div>
                      <p className="font-display mt-3 line-clamp-2 text-lg leading-tight">{e.title}</p>
                      <p className="mt-2 font-mono text-[11px] text-muted-foreground">{ESSAY_TYPE_LABEL[e.essayType]} · {e.wordCount}/{e.wordLimit}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rise rounded-3xl border bg-card p-6 md:col-span-12" style={{ animationDelay: "260ms" }}>
            <div className="flex items-center justify-between"><h2 className="font-display text-xl">Recent conversations</h2><Link href="/counselor" className="text-xs text-muted-foreground hover:text-foreground" data-testid="link-all-sessions">Counselor</Link></div>
            {data.recentSessions.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">No sessions yet. Your counselor is free whenever you are.</p>
            ) : (
              <div className="mt-4 flex flex-wrap gap-3">
                {data.recentSessions.slice(0, 6).map((s) => (
                  <Link key={s.id} href={`/counselor?session=${s.id}`} className="flex items-center gap-3 rounded-full border bg-background/60 py-1.5 pl-1.5 pr-4 text-sm transition hover:border-foreground/30" data-testid={`link-recent-session-${s.id}`}>
                    <span className={cn("flex h-7 w-7 items-center justify-center rounded-full font-display text-xs text-white", PERSONA_META[s.persona].tint)}>{PERSONA_META[s.persona].mono}</span>
                    <span className="max-w-[16rem] truncate">{s.title}</span>
                    <span className="font-mono text-[10px] text-muted-foreground">{fmtDate(s.updatedAt)}</span>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
