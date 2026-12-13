import { useEffect, useRef, useState } from "react";
import { Plus, Send, Trash2, ArrowLeft } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useListCounselorSessions, getListCounselorSessionsQueryKey, useCreateCounselorSession, useGetCounselorSession, getGetCounselorSessionQueryKey, useDeleteCounselorSession, useSendCounselorMessage, useListEssays, getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";
import type { CounselorSessionDetail, CounselorSessionInputPersona } from "@workspace/api-client-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { PageHeader, Skel, ErrorState, EmptyState, PERSONA_META, fmtDate, btnEmber, btnPrimary, field, labelCls } from "@/components/bits";
import { cn } from "@/lib/utils";

export default function Counselor() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const initial = Number(new URLSearchParams(window.location.search).get("session")) || null;
  const [activeId, setActiveId] = useState<number | null>(initial);
  const sessions = useListCounselorSessions();
  const { data: essays } = useListEssays();
  const detail = useGetCounselorSession(activeId ?? 0, { query: { enabled: !!activeId, queryKey: getGetCounselorSessionQueryKey(activeId ?? 0) } });
  const create = useCreateCounselorSession();
  const del = useDeleteCounselorSession();
  const send = useSendCounselorMessage();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", persona: "counselor", essayId: "" });
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [detail.data?.messages.length, pending]);

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: getListCounselorSessionsQueryKey() });
    qc.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
  };

  const startSession = () => {
    const title = form.title.trim() || `Talk with ${PERSONA_META[form.persona].label}`;
    create.mutate({ data: { title, persona: form.persona as CounselorSessionInputPersona, essayId: form.essayId ? Number(form.essayId) : null } }, {
      onSuccess: (s) => { invalidate(); setActiveId(s.id); setOpen(false); setForm({ title: "", persona: "counselor", essayId: "" }); },
      onError: () => toast({ title: "Couldn't start session", variant: "destructive" }),
    });
  };

  const remove = (id: number) => {
    del.mutate({ id }, { onSuccess: () => { invalidate(); if (activeId === id) setActiveId(null); toast({ title: "Conversation closed" }); } });
  };

  const submit = () => {
    const content = draft.trim();
    if (!content || !activeId) return;
    setPending(content); setDraft("");
    send.mutate({ id: activeId, data: { content } }, {
      onSuccess: (turn) => {
        qc.setQueryData(getGetCounselorSessionQueryKey(activeId), (old: CounselorSessionDetail | undefined) => old ? { ...old, messages: [...old.messages, turn.userMessage, turn.assistantMessage] } : old);
        invalidate();
      },
      onError: () => { setDraft(content); toast({ title: "Message didn't send", variant: "destructive" }); },
      onSettled: () => setPending(null),
    });
  };

  const active = detail.data?.session;
  const persona = active ? PERSONA_META[active.persona] : null;
  const linkedEssay = active?.essayId ? essays?.find((e) => e.id === active.essayId) : null;

  return (
    <div>
      <PageHeader eyebrow="Counselor" title={<>Pull up a <em>chair</em>.</>}>
        <button className={btnEmber} onClick={() => setOpen(true)} data-testid="button-new-session"><Plus className="h-4 w-4" />New conversation</button>
      </PageHeader>

      <div className="grid gap-5 md:grid-cols-[280px_1fr]">
        <aside className={cn("space-y-2", activeId && "hidden md:block")}>
          {sessions.isError ? <ErrorState onRetry={() => sessions.refetch()} /> : sessions.isLoading ? [0, 1, 2].map((i) => <Skel key={i} className="h-16" />) : (sessions.data ?? []).length === 0 ? (
            <p className="rounded-2xl border border-dashed p-5 text-sm text-muted-foreground">No conversations yet.</p>
          ) : (sessions.data ?? []).map((s, i) => (
            <div key={s.id} className="rise group relative" style={{ animationDelay: `${i * 40}ms` }}>
              <button onClick={() => setActiveId(s.id)} data-testid={`button-session-${s.id}`} className={cn("flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition", activeId === s.id ? "border-primary bg-card shadow-md" : "bg-card/50 hover:bg-card")}>
                <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display text-sm text-white", PERSONA_META[s.persona].tint)}>{PERSONA_META[s.persona].mono}</span>
                <span className="min-w-0 flex-1"><span className="block truncate text-sm">{s.title}</span><span className="font-mono text-[10px] text-muted-foreground">{fmtDate(s.updatedAt)}</span></span>
              </button>
              <button onClick={() => remove(s.id)} data-testid={`button-delete-session-${s.id}`} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-muted-foreground opacity-0 transition hover:text-destructive group-hover:opacity-100" aria-label="Delete"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          ))}
        </aside>

        <section className={cn("flex min-h-[70vh] flex-col overflow-hidden rounded-3xl border bg-card", !activeId && "hidden md:flex")}>
          {!activeId ? (
            <div className="flex flex-1 items-center justify-center p-8">
              <div className="w-full max-w-xl">
                <p className="font-display text-center text-3xl">Who would you like to talk to?</p>
                <div className="mt-8 grid gap-3">
                  {Object.entries(PERSONA_META).map(([k, p], i) => (
                    <button key={k} onClick={() => { setForm({ ...form, persona: k }); setOpen(true); }} data-testid={`button-persona-${k}`} className="rise flex items-center gap-4 rounded-2xl border bg-background/60 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md" style={{ animationDelay: `${i * 70}ms` }}>
                      <span className={cn("flex h-12 w-12 items-center justify-center rounded-full font-display text-lg text-white", p.tint)}>{p.mono}</span>
                      <span><span className="font-display block text-lg">{p.label}</span><span className="text-sm text-muted-foreground">{p.role}</span></span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : detail.isError ? <div className="p-8"><ErrorState onRetry={() => detail.refetch()} /></div> : detail.isLoading || !detail.data ? (
            <div className="space-y-4 p-6"><Skel className="h-10 w-1/2" /><Skel className="h-20 w-3/4" /><Skel className="ml-auto h-14 w-1/2" /></div>
          ) : (
            <>
              <header className="flex items-center gap-3 border-b px-5 py-4">
                <button className="md:hidden" onClick={() => setActiveId(null)} data-testid="button-back-sessions"><ArrowLeft className="h-4 w-4" /></button>
                <span className={cn("flex h-10 w-10 items-center justify-center rounded-full font-display text-white", persona!.tint)}>{persona!.mono}</span>
                <div className="min-w-0"><p className="truncate font-display text-lg">{active!.title}</p><p className="text-xs text-muted-foreground">{persona!.label}{linkedEssay ? ` · on "${linkedEssay.title}"` : ""}</p></div>
              </header>
              <div className="flex-1 space-y-5 overflow-y-auto p-5 md:p-8" style={{ maxHeight: "60vh" }}>
                {detail.data.messages.length === 0 && !pending && (
                  <EmptyState title="A quiet room" body={`Ask your ${persona!.label.toLowerCase()} anything — a school list, a deadline, a sentence that isn't working.`} mark="..." />
                )}
                {detail.data.messages.map((m, i) => (
                  <div key={m.id} className={cn("rise flex", m.role === "user" ? "justify-end" : "justify-start")} style={{ animationDelay: `${Math.min(i, 6) * 30}ms` }} data-testid={`message-${m.id}`}>
                    <div className={cn("max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-[15px] leading-relaxed", m.role === "user" ? "rounded-br-sm bg-primary text-primary-foreground" : "font-essay rounded-bl-sm bg-background text-[16px]")}>{m.content}</div>
                  </div>
                ))}
                {pending && (
                  <>
                    <div className="rise flex justify-end"><div className="max-w-[85%] rounded-2xl rounded-br-sm bg-primary/80 px-4 py-3 text-[15px] text-primary-foreground">{pending}</div></div>
                    <div className="flex gap-1.5 px-2"><span className="breathe h-2 w-2 rounded-full bg-[hsl(var(--ember))]" /><span className="breathe h-2 w-2 rounded-full bg-[hsl(var(--ember))]" style={{ animationDelay: ".15s" }} /><span className="breathe h-2 w-2 rounded-full bg-[hsl(var(--ember))]" style={{ animationDelay: ".3s" }} /></div>
                  </>
                )}
                <div ref={endRef} />
              </div>
              <div className="border-t p-4">
                <div className="flex items-end gap-2 rounded-2xl border bg-background/60 p-2 focus-within:border-[hsl(var(--ember))]">
                  <textarea rows={1} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } }} placeholder="Write to your counselor..." className="max-h-40 min-h-[40px] flex-1 resize-none bg-transparent px-2 py-2 text-sm outline-none" data-testid="input-message" />
                  <button onClick={submit} disabled={!draft.trim() || send.isPending} className="flex h-10 w-10 items-center justify-center rounded-full bg-[hsl(var(--ember))] text-white transition hover:scale-105 disabled:opacity-40" data-testid="button-send"><Send className="h-4 w-4" /></button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg bg-card">
          <DialogHeader><DialogTitle className="font-display text-2xl font-normal">Begin a conversation</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="grid gap-2">
              {Object.entries(PERSONA_META).map(([k, p]) => (
                <button key={k} onClick={() => setForm({ ...form, persona: k })} data-testid={`option-persona-${k}`} className={cn("flex items-center gap-3 rounded-xl border p-3 text-left transition", form.persona === k ? "border-primary bg-background" : "hover:border-foreground/30")}>
                  <span className={cn("flex h-8 w-8 items-center justify-center rounded-full font-display text-xs text-white", p.tint)}>{p.mono}</span>
                  <span className="text-sm"><span className="block">{p.label}</span><span className="text-xs text-muted-foreground">{p.role}</span></span>
                </button>
              ))}
            </div>
            <div><label className={labelCls}>Topic</label><input className={field} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Is my list too reach-heavy?" data-testid="input-session-title" /></div>
            <div><label className={labelCls}>Link an essay (optional)</label>
              <select className={field} value={form.essayId} onChange={(e) => setForm({ ...form, essayId: e.target.value })} data-testid="select-session-essay">
                <option value="">None</option>
                {(essays ?? []).map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}
              </select></div>
            <button className={cn(btnPrimary, "w-full")} onClick={startSession} disabled={create.isPending} data-testid="button-start-session">{create.isPending ? "Opening..." : "Start talking"}</button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
