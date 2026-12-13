import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Plus, Trash2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useListEssays, getListEssaysQueryKey, useCreateEssay, useDeleteEssay, getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";
import type { ListEssaysParams, EssayInputEssayType } from "@workspace/api-client-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { PageHeader, Skel, ErrorState, EmptyState, StatusChip, STATUS_META, ESSAY_TYPE_LABEL, fmtDate, btnEmber, btnPrimary, field, labelCls } from "@/components/bits";
import { cn } from "@/lib/utils";

const DEFAULT_LIMITS: Record<string, number> = { personal_statement: 650, supplemental: 250, uc_piq: 350, scholarship: 500 };

export default function Essays() {
  const [status, setStatus] = useState<string>("");
  const [type, setType] = useState<string>("");
  const params: ListEssaysParams = {};
  if (status) params.status = status as ListEssaysParams["status"];
  if (type) params.essayType = type as ListEssaysParams["essayType"];
  const { data, isLoading, isError, refetch } = useListEssays(params);
  const qc = useQueryClient();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [open, setOpen] = useState(false);
  const [toDelete, setToDelete] = useState<number | null>(null);
  const [form, setForm] = useState({ title: "", essayType: "personal_statement", prompt: "", targetSchool: "", wordLimit: 650 });

  const create = useCreateEssay();
  const del = useDeleteEssay();

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: getListEssaysQueryKey() });
    qc.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
  };

  const submit = () => {
    if (!form.title.trim() || !form.prompt.trim()) return;
    create.mutate(
      { data: { title: form.title, essayType: form.essayType as EssayInputEssayType, prompt: form.prompt, targetSchool: form.targetSchool || null, wordLimit: Number(form.wordLimit), status: "brainstorming", content: "" } },
      {
        onSuccess: (e) => { invalidate(); setOpen(false); toast({ title: "A fresh page", description: "Your essay is on the desk." }); setLocation(`/essays/${e.id}`); },
        onError: () => toast({ title: "Couldn't create essay", variant: "destructive" }),
      },
    );
  };

  const confirmDelete = () => {
    if (toDelete == null) return;
    del.mutate({ id: toDelete }, { onSuccess: () => { invalidate(); toast({ title: "Essay removed" }); }, onSettled: () => setToDelete(null) });
  };

  const Pill = ({ active, onClick, children, id }: { active: boolean; onClick: () => void; children: React.ReactNode; id: string }) => (
    <button data-testid={id} onClick={onClick} className={cn("rounded-full border px-3 py-1 text-xs transition", active ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-foreground/40")}>{children}</button>
  );

  return (
    <div>
      <PageHeader eyebrow="Essay Studio" title={<>Every story you're <em>telling</em>.</>}>
        <button className={btnEmber} onClick={() => setOpen(true)} data-testid="button-new-essay"><Plus className="h-4 w-4" />New essay</button>
      </PageHeader>

      <div className="rise mb-6 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className={cn(labelCls, "mb-0 mr-2")}>Status</span>
          <Pill id="filter-status-all" active={!status} onClick={() => setStatus("")}>All</Pill>
          {Object.keys(STATUS_META).map((s) => <Pill key={s} id={`filter-status-${s}`} active={status === s} onClick={() => setStatus(s)}>{STATUS_META[s].label}</Pill>)}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={cn(labelCls, "mb-0 mr-2")}>Type</span>
          <Pill id="filter-type-all" active={!type} onClick={() => setType("")}>All</Pill>
          {Object.keys(ESSAY_TYPE_LABEL).map((t) => <Pill key={t} id={`filter-type-${t}`} active={type === t} onClick={() => setType(t)}>{ESSAY_TYPE_LABEL[t]}</Pill>)}
        </div>
      </div>

      {isError ? <ErrorState onRetry={() => refetch()} /> : isLoading || !data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2, 3, 4].map((i) => <Skel key={i} className="h-56" />)}</div>
      ) : data.length === 0 ? (
        <EmptyState title={status || type ? "Nothing matches that filter" : "The studio is quiet"} body={status || type ? "Try loosening the filters." : "Your first essay doesn't have to be good. It just has to exist."} action={<button className={btnPrimary} onClick={() => setOpen(true)} data-testid="button-empty-new">Begin an essay</button>} mark="draft" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((e, i) => {
            const pct = Math.min(100, (e.wordCount / Math.max(1, e.wordLimit)) * 100);
            return (
              <div key={e.id} className={cn("rise group relative", i === 0 && "lg:col-span-2")} style={{ animationDelay: `${i * 45}ms` }}>
                <Link href={`/essays/${e.id}`} className="ruled flex h-full min-h-56 flex-col rounded-2xl border bg-card p-5 transition hover:-translate-y-1 hover:shadow-lg" data-testid={`card-essay-${e.id}`}>
                  <div className="flex items-center gap-2"><StatusChip status={e.status} /><span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{ESSAY_TYPE_LABEL[e.essayType]}</span></div>
                  <h3 className="font-display mt-4 text-2xl leading-tight">{e.title}</h3>
                  <p className="font-essay mt-2 line-clamp-2 text-sm italic text-muted-foreground">{e.prompt}</p>
                  <div className="mt-auto pt-5">
                    <div className="h-1 overflow-hidden rounded-full bg-muted"><div className="h-full bg-[hsl(var(--ember))] transition-all" style={{ width: `${pct}%` }} /></div>
                    <div className="mt-2 flex justify-between font-mono text-[11px] text-muted-foreground"><span>{e.wordCount} / {e.wordLimit} words</span><span>{e.targetSchool ?? fmtDate(e.updatedAt)}</span></div>
                  </div>
                </Link>
                <button onClick={() => setToDelete(e.id)} data-testid={`button-delete-essay-${e.id}`} className="absolute right-3 top-3 rounded-full bg-card p-2 text-muted-foreground opacity-0 transition hover:text-destructive group-hover:opacity-100" aria-label="Delete essay"><Trash2 className="h-4 w-4" /></button>
              </div>
            );
          })}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg bg-card">
          <DialogHeader><DialogTitle className="font-display text-2xl font-normal">Start a new page</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><label className={labelCls}>Working title</label><input className={field} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="The night the power went out" data-testid="input-essay-title" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className={labelCls}>Type</label>
                <select className={field} value={form.essayType} onChange={(e) => setForm({ ...form, essayType: e.target.value, wordLimit: DEFAULT_LIMITS[e.target.value] })} data-testid="select-essay-type">
                  {Object.entries(ESSAY_TYPE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select></div>
              <div><label className={labelCls}>Word limit</label><input type="number" className={field} value={form.wordLimit} onChange={(e) => setForm({ ...form, wordLimit: Number(e.target.value) })} data-testid="input-word-limit" /></div>
            </div>
            <div><label className={labelCls}>Target school (optional)</label><input className={field} value={form.targetSchool} onChange={(e) => setForm({ ...form, targetSchool: e.target.value })} placeholder="Common App, Bowdoin, UC Davis..." data-testid="input-target-school" /></div>
            <div><label className={labelCls}>Prompt</label><textarea rows={4} className={cn(field, "font-essay text-base")} value={form.prompt} onChange={(e) => setForm({ ...form, prompt: e.target.value })} placeholder="Paste the prompt exactly as written." data-testid="input-prompt" /></div>
            <button className={cn(btnPrimary, "w-full")} disabled={create.isPending || !form.title.trim() || !form.prompt.trim()} onClick={submit} data-testid="button-create-essay">{create.isPending ? "Opening..." : "Open to a blank page"}</button>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={toDelete != null} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent className="bg-card">
          <AlertDialogHeader><AlertDialogTitle className="font-display font-normal text-2xl">Tear out this page?</AlertDialogTitle><AlertDialogDescription>The essay and its reviews will be permanently removed.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel data-testid="button-cancel-delete">Keep it</AlertDialogCancel><AlertDialogAction className="bg-destructive text-destructive-foreground" onClick={confirmDelete} data-testid="button-confirm-delete">Delete</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
