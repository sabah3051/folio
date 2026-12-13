import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "wouter";
import { ArrowLeft, Check, Sparkles, Lightbulb, Wand2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useGetEssay, getGetEssayQueryKey, useUpdateEssay, useReviewEssay, useBrainstormEssay, getListEssaysQueryKey, getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";
import type { BrainstormResult, EssayDetail, EssayUpdate, EssayReview } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Skel, ErrorState, STATUS_META, ESSAY_TYPE_LABEL, fmtDate, countWords, btnEmber, field, labelCls } from "@/components/bits";
import { cn } from "@/lib/utils";

const FOCI = ["full critique", "opening hook", "authenticity & voice", "admissions impact"];

function Score({ label, v }: { label: string; v: number }) {
  return (
    <div>
      <div className="flex justify-between text-xs"><span className="text-muted-foreground">{label}</span><span className="font-mono">{v}/10</span></div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-[hsl(var(--ember))] transition-all duration-700" style={{ width: `${v * 10}%` }} /></div>
    </div>
  );
}

function ReviewCard({ r }: { r: EssayReview }) {
  return (
    <div className="rise space-y-4 rounded-2xl border bg-card p-5" data-testid={`card-review-${r.id}`}>
      <div className="flex items-start justify-between">
        <div><p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{r.focusArea} · {fmtDate(r.createdAt)}</p><p className="font-essay mt-2 text-[15px] leading-relaxed">{r.summary}</p></div>
        <div className="stamp ml-4 flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-full border-2 border-[hsl(var(--ember))] text-[hsl(var(--ember))]"><span className="font-display text-xl leading-none">{r.overallScore}</span><span className="font-mono text-[8px]">/10</span></div>
      </div>
      <div className="grid grid-cols-2 gap-3"><Score label="Voice" v={r.voiceScore} /><Score label="Narrative" v={r.narrativeScore} /><Score label="Specificity" v={r.specificityScore} /><Score label="Impact" v={r.impactScore} /></div>
      {r.strengths.length > 0 && <div><p className={labelCls}>Working</p><ul className="space-y-1.5 text-sm">{r.strengths.map((s, i) => <li key={i} className="flex gap-2"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[hsl(var(--sage))]" />{s}</li>)}</ul></div>}
      {r.improvements.length > 0 && <div><p className={labelCls}>Room to grow</p><ul className="space-y-1.5 text-sm">{r.improvements.map((s, i) => <li key={i} className="flex gap-2"><span className="mt-2 h-1 w-3 shrink-0 bg-[hsl(var(--ember))]" />{s}</li>)}</ul></div>}
      {r.lineSuggestions.length > 0 && (
        <div><p className={labelCls}>Line edits</p>
          <div className="space-y-3">{r.lineSuggestions.map((l, i) => (
            <div key={i} className="rounded-xl bg-background/70 p-3 text-sm">
              <p className="font-essay text-muted-foreground line-through decoration-[hsl(var(--ember)/0.6)]">{l.original}</p>
              <p className="font-essay mt-1.5">{l.suggestion}</p>
              <p className="mt-2 text-xs italic text-muted-foreground">{l.rationale}</p>
            </div>))}</div>
        </div>
      )}
    </div>
  );
}

export default function EssayEditor() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data, isLoading, isError, refetch } = useGetEssay(id, { query: { enabled: !!id, queryKey: getGetEssayQueryKey(id) } });
  const update = useUpdateEssay();
  const review = useReviewEssay();
  const brainstorm = useBrainstormEssay();

  const [title, setTitle] = useState("");
  const [prompt, setPrompt] = useState("");
  const [content, setContent] = useState("");
  const [school, setSchool] = useState("");
  const [limit, setLimit] = useState(650);
  const [status, setStatus] = useState("drafting");
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");
  const [tab, setTab] = useState<"review" | "brainstorm">("review");
  const [focus, setFocus] = useState(FOCI[0]);
  const [seed, setSeed] = useState("");
  const [ideas, setIdeas] = useState<BrainstormResult | null>(null);

  const initFor = useRef<number | null>(null);
  const lastSaved = useRef("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mutateRef = useRef(update.mutate);
  mutateRef.current = update.mutate;

  useEffect(() => {
    if (data && initFor.current !== id) {
      initFor.current = id;
      const e = data.essay;
      setTitle(e.title); setPrompt(e.prompt); setContent(e.content); setSchool(e.targetSchool ?? ""); setLimit(e.wordLimit); setStatus(e.status);
      lastSaved.current = JSON.stringify({ title: e.title, prompt: e.prompt, content: e.content, targetSchool: e.targetSchool ?? null, wordLimit: e.wordLimit, status: e.status });
    }
  }, [data, id]);

  useEffect(() => {
    if (initFor.current !== id) return;
    const payload: EssayUpdate = { title: title || "Untitled", prompt, content, targetSchool: school || null, wordLimit: Number(limit) || 0, status: status as EssayUpdate["status"] };
    const key = JSON.stringify(payload);
    if (key === lastSaved.current) return;
    if (timer.current) clearTimeout(timer.current);
    setSaveState("saving");
    timer.current = setTimeout(() => {
      lastSaved.current = key;
      mutateRef.current({ id, data: payload }, {
        onSuccess: (essay) => {
          setSaveState("saved");
          qc.setQueryData(getGetEssayQueryKey(id), (old: EssayDetail | undefined) => (old ? { ...old, essay } : old));
          qc.invalidateQueries({ queryKey: getListEssaysQueryKey() });
          qc.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
        },
        onError: () => { setSaveState("idle"); toast({ title: "Save failed", description: "We'll retry when you type again.", variant: "destructive" }); },
      });
    }, 900);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [title, prompt, content, school, limit, status, id, qc, toast]);

  const words = countWords(content);
  const pct = Math.min(100, (words / Math.max(1, limit)) * 100);
  const over = words > limit;

  const runReview = () => {
    review.mutate({ id, data: { focusArea: focus } }, {
      onSuccess: (r) => {
        qc.setQueryData(getGetEssayQueryKey(id), (old: EssayDetail | undefined) => (old ? { ...old, reviews: [r, ...old.reviews] } : old));
        qc.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
        toast({ title: `Reviewed: ${r.overallScore}/10`, description: "Your essayist left notes in the margin." });
      },
      onError: () => toast({ title: "Review didn't come through", variant: "destructive" }),
    });
  };

  const runBrainstorm = () => {
    brainstorm.mutate({ id, data: { seedIdea: seed || undefined } }, {
      onSuccess: (r) => setIdeas(r),
      onError: () => toast({ title: "Brainstorm failed", variant: "destructive" }),
    });
  };

  if (isError) return <ErrorState message="This essay may have been deleted." onRetry={() => refetch()} />;
  if (isLoading || !data) return <div className="grid gap-6 lg:grid-cols-[1fr_380px]"><Skel className="h-[70vh]" /><Skel className="h-96" /></div>;

  const reviews = [...data.reviews].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link href="/essays" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground" data-testid="link-back"><ArrowLeft className="h-4 w-4" />Studio</Link>
        <span className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground" data-testid="status-save">
          {saveState === "saving" ? <><span className="breathe h-2 w-2 rounded-full bg-[hsl(var(--gold))]" />Saving</> : saveState === "saved" ? <><Check className="stamp h-3.5 w-3.5 text-[hsl(var(--sage))]" />Saved</> : <>{ESSAY_TYPE_LABEL[data.essay.essayType]}</>}
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="rise rounded-3xl border bg-card shadow-md">
          <div className="space-y-4 border-b p-6 md:p-8">
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="font-display w-full bg-transparent text-3xl font-light outline-none md:text-4xl" placeholder="Untitled" data-testid="input-title" />
            <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={2} className="font-essay w-full resize-none bg-transparent text-[15px] italic text-muted-foreground outline-none" placeholder="Prompt" data-testid="input-prompt" />
            <div className="flex flex-wrap gap-2">
              {Object.keys(STATUS_META).map((s) => (
                <button key={s} onClick={() => setStatus(s)} data-testid={`button-status-${s}`} className={cn("flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition", status === s ? "border-primary bg-primary text-primary-foreground" : "hover:border-foreground/40")}>
                  <span className={cn("h-1.5 w-1.5 rounded-full", STATUS_META[s].dot)} />{STATUS_META[s].label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3 sm:max-w-md">
              <div><label className={labelCls}>Target school</label><input className={field} value={school} onChange={(e) => setSchool(e.target.value)} placeholder="Any" data-testid="input-school" /></div>
              <div><label className={labelCls}>Word limit</label><input type="number" className={field} value={limit} onChange={(e) => setLimit(Number(e.target.value))} data-testid="input-limit" /></div>
            </div>
          </div>
          <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Begin with a moment, not a summary..." className="font-essay ruled min-h-[60vh] w-full resize-y bg-transparent px-6 py-[10px] text-[19px] leading-[36px] outline-none md:px-8" data-testid="input-content" />
          <div className="sticky bottom-0 flex items-center gap-4 rounded-b-3xl border-t bg-card/95 px-6 py-3 backdrop-blur md:px-8">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"><div className={cn("h-full transition-all duration-300", over ? "bg-destructive" : "bg-[hsl(var(--ember))]")} style={{ width: `${pct}%` }} /></div>
            <span className={cn("font-mono text-xs", over && "text-destructive")} data-testid="text-word-count">{words} / {limit}</span>
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-8 lg:self-start">
          <div className="rise flex rounded-full border bg-card p-1">
            {(["review", "brainstorm"] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)} data-testid={`tab-${t}`} className={cn("flex-1 rounded-full py-2 text-sm capitalize transition", tab === t ? "bg-sidebar text-sidebar-foreground" : "text-muted-foreground")}>{t === "review" ? "Essayist review" : "Brainstorm"}</button>
            ))}
          </div>

          {tab === "review" ? (
            <div className="space-y-4">
              <div className="rise rounded-2xl bg-sidebar p-5 text-sidebar-foreground">
                <p className="font-display text-lg">Ask your essayist to read it.</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {FOCI.map((f) => <button key={f} onClick={() => setFocus(f)} data-testid={`button-focus-${f.replace(/\W+/g, "-")}`} className={cn("rounded-full border px-2.5 py-1 text-[11px] transition", focus === f ? "border-sidebar-primary bg-sidebar-primary text-white" : "border-sidebar-border text-sidebar-foreground/70 hover:text-sidebar-foreground")}>{f}</button>)}
                </div>
                <button className={cn(btnEmber, "mt-4 w-full")} onClick={runReview} disabled={review.isPending || words < 20} data-testid="button-review">
                  {review.isPending ? <><span className="breathe h-2 w-2 rounded-full bg-white" />Reading closely...</> : <><Sparkles className="h-4 w-4" />Request review</>}
                </button>
                {words < 20 && <p className="mt-2 text-center text-[11px] text-sidebar-foreground/50">Write at least 20 words first.</p>}
              </div>
              {review.isPending && <Skel className="h-48" />}
              {reviews.length === 0 && !review.isPending ? <p className="px-2 text-sm text-muted-foreground">No reviews yet. When you're ready, your essayist will score voice, narrative, specificity, and impact.</p> : reviews.map((r) => <ReviewCard key={r.id} r={r} />)}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rise rounded-2xl border bg-card p-5">
                <p className="font-display text-lg">Find the angle only you can write.</p>
                <textarea rows={3} className={cn(field, "font-essay mt-3 text-[15px]")} value={seed} onChange={(e) => setSeed(e.target.value)} placeholder="A memory, an object, a question you can't stop asking..." data-testid="input-seed" />
                <button className={cn(btnEmber, "mt-3 w-full")} onClick={runBrainstorm} disabled={brainstorm.isPending} data-testid="button-brainstorm">
                  {brainstorm.isPending ? <><span className="breathe h-2 w-2 rounded-full bg-white" />Thinking with you...</> : <><Lightbulb className="h-4 w-4" />Brainstorm angles</>}
                </button>
              </div>
              {brainstorm.isPending && <><Skel className="h-32" /><Skel className="h-32" /></>}
              {ideas?.angles.map((a, i) => (
                <div key={i} className="rise rounded-2xl border bg-card p-5" style={{ animationDelay: `${i * 80}ms` }} data-testid={`card-angle-${i}`}>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-[hsl(var(--ember))]">Angle {String(i + 1).padStart(2, "0")}</p>
                  <p className="font-display mt-1 text-xl">{a.title}</p>
                  <p className="font-essay mt-3 border-l-2 border-[hsl(var(--ember))] pl-3 text-[15px] italic">"{a.hook}"</p>
                  <p className="mt-3 text-sm text-muted-foreground">{a.arc}</p>
                  <p className="mt-2 text-xs"><span className="font-medium">Why it works: </span>{a.whyItWorks}</p>
                  <button onClick={() => { setContent((c) => (c.trim() ? c : a.hook)); toast({ title: "Hook placed on the page" }); }} disabled={!!content.trim()} className="mt-3 inline-flex items-center gap-1.5 text-xs text-[hsl(var(--ember))] disabled:opacity-40" data-testid={`button-use-hook-${i}`}><Wand2 className="h-3 w-3" />{content.trim() ? "Page already started" : "Start with this hook"}</button>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
