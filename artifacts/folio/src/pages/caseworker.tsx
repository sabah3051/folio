import { useState } from "react";
import { Plus, Sparkles, Trash2, Pencil, Check, CircleDot } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useListCaseTasks, getListCaseTasksQueryKey, useCreateCaseTask, useUpdateCaseTask, useDeleteCaseTask, useGenerateCasePlan, getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";
import type { CaseTask, CaseTaskInputCategory, CaseTaskInputPriority, CaseTaskInputStatus } from "@workspace/api-client-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { PageHeader, Skel, ErrorState, EmptyState, CATEGORY_LABEL, fmtDate, daysUntil, btnEmber, btnPrimary, btnGhost, field, labelCls } from "@/components/bits";
import { cn } from "@/lib/utils";

const PRIORITY: Record<string, string> = { high: "bg-[hsl(var(--ember))]", medium: "bg-[hsl(var(--gold))]", low: "bg-[hsl(var(--sage))]" };
const blank = { title: "", description: "", category: "deadline", priority: "medium", status: "todo", dueDate: "", schoolName: "" };

export default function Caseworker() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [cat, setCat] = useState("");
  const [showDone, setShowDone] = useState(true);
  const { data, isLoading, isError, refetch } = useListCaseTasks();
  const create = useCreateCaseTask();
  const update = useUpdateCaseTask();
  const del = useDeleteCaseTask();
  const plan = useGenerateCasePlan();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<CaseTask | null>(null);
  const [form, setForm] = useState(blank);
  const [goal, setGoal] = useState("");
  const [justDone, setJustDone] = useState<number | null>(null);

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: getListCaseTasksQueryKey() });
    qc.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
  };

  const openNew = () => { setEditing(null); setForm(blank); setOpen(true); };
  const openEdit = (t: CaseTask) => {
    setEditing(t);
    setForm({ title: t.title, description: t.description, category: t.category, priority: t.priority, status: t.status, dueDate: t.dueDate ? t.dueDate.slice(0, 10) : "", schoolName: t.schoolName ?? "" });
    setOpen(true);
  };

  const save = () => {
    if (!form.title.trim()) return;
    const payload = { title: form.title, description: form.description, category: form.category as CaseTaskInputCategory, priority: form.priority as CaseTaskInputPriority, status: form.status as CaseTaskInputStatus, dueDate: form.dueDate || null, schoolName: form.schoolName || null };
    const opts = { onSuccess: () => { invalidate(); setOpen(false); toast({ title: editing ? "Task updated" : "Added to the checklist" }); }, onError: () => toast({ title: "Couldn't save task", variant: "destructive" as const }) };
    if (editing) update.mutate({ id: editing.id, data: payload }, opts);
    else create.mutate({ data: payload }, opts);
  };

  const toggle = (t: CaseTask) => {
    const next = t.status === "completed" ? "todo" : "completed";
    qc.setQueryData(getListCaseTasksQueryKey(), (old: CaseTask[] | undefined) => old?.map((x) => (x.id === t.id ? { ...x, status: next } : x)));
    if (next === "completed") { setJustDone(t.id); setTimeout(() => setJustDone(null), 900); }
    update.mutate({ id: t.id, data: { status: next } }, { onSettled: invalidate });
  };

  const cycleProgress = (t: CaseTask) => update.mutate({ id: t.id, data: { status: t.status === "in_progress" ? "todo" : "in_progress" } }, { onSuccess: invalidate });

  const remove = (id: number) => del.mutate({ id }, { onSuccess: () => { invalidate(); toast({ title: "Task removed" }); } });

  const generate = () => plan.mutate({ data: { goalFocus: goal || undefined } }, {
    onSuccess: (tasks) => { invalidate(); toast({ title: `${tasks.length} steps added`, description: "Your caseworker drafted a plan." }); setGoal(""); },
    onError: () => toast({ title: "Plan generation failed", variant: "destructive" }),
  });

  const all = data ?? [];
  const done = all.filter((t) => t.status === "completed").length;
  const filtered = all.filter((t) => (!cat || t.category === cat) && (showDone || t.status !== "completed"))
    .sort((a, b) => (a.status === "completed" ? 1 : 0) - (b.status === "completed" ? 1 : 0) || (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999"));

  return (
    <div>
      <PageHeader eyebrow="Caseworker Hub" title={<>The <em>logistics</em>, handled.</>}>
        <button className={btnPrimary} onClick={openNew} data-testid="button-new-task"><Plus className="h-4 w-4" />Add task</button>
      </PageHeader>

      <div className="mb-6 grid gap-4 md:grid-cols-[1fr_1.3fr]">
        <div className="rise rounded-3xl border bg-card p-6">
          <p className={labelCls}>Checklist progress</p>
          <p className="font-display text-5xl font-light" data-testid="text-progress">{done}<span className="text-2xl text-muted-foreground"> / {all.length}</span></p>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-[hsl(var(--sage))] transition-all duration-700" style={{ width: `${all.length ? (done / all.length) * 100 : 0}%` }} /></div>
        </div>
        <div className="rise rounded-3xl bg-sidebar p-6 text-sidebar-foreground" style={{ animationDelay: "60ms" }}>
          <p className="font-display text-xl">Ask your caseworker for a plan.</p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input className="flex-1 rounded-full border border-sidebar-border bg-sidebar-accent px-4 py-2.5 text-sm outline-none placeholder:text-sidebar-foreground/40 focus:border-sidebar-primary" value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="Early Action deadlines, fee waivers..." data-testid="input-goal" />
            <button className={btnEmber} onClick={generate} disabled={plan.isPending} data-testid="button-generate-plan">{plan.isPending ? <><span className="breathe h-2 w-2 rounded-full bg-white" />Drafting</> : <><Sparkles className="h-4 w-4" />Generate</>}</button>
          </div>
        </div>
      </div>

      <div className="rise mb-4 flex flex-wrap items-center gap-2">
        {["", ...Object.keys(CATEGORY_LABEL)].map((c) => (
          <button key={c || "all"} onClick={() => setCat(c)} data-testid={`filter-category-${c || "all"}`} className={cn("rounded-full border px-3 py-1 text-xs transition", cat === c ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-foreground/40")}>
            {c ? CATEGORY_LABEL[c] : "All"} <span className="ml-1 font-mono opacity-60">{c ? all.filter((t) => t.category === c).length : all.length}</span>
          </button>
        ))}
        <button onClick={() => setShowDone(!showDone)} className={cn(btnGhost, "ml-auto py-1 text-xs")} data-testid="button-toggle-done">{showDone ? "Hide completed" : "Show completed"}</button>
      </div>

      {isError ? <ErrorState onRetry={() => refetch()} /> : isLoading ? <div className="space-y-2">{[0, 1, 2, 3].map((i) => <Skel key={i} className="h-20" />)}</div> : filtered.length === 0 ? (
        <EmptyState title={all.length ? "Nothing in this drawer" : "Your checklist is empty"} body={all.length ? "Try another category." : "Add a task, or let the caseworker draft a plan from your profile."} mark="list" action={<button className={btnPrimary} onClick={openNew} data-testid="button-empty-add">Add the first task</button>} />
      ) : (
        <ul className="space-y-2">
          {filtered.map((t, i) => {
            const d = daysUntil(t.dueDate);
            const isDone = t.status === "completed";
            return (
              <li key={t.id} className={cn("rise group flex items-start gap-4 rounded-2xl border bg-card p-4 transition hover:shadow-md", isDone && "opacity-60")} style={{ animationDelay: `${i * 35}ms` }} data-testid={`row-task-${t.id}`}>
                <button onClick={() => toggle(t)} data-testid={`checkbox-task-${t.id}`} className={cn("mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition", isDone ? "border-[hsl(var(--sage))] bg-[hsl(var(--sage))]" : "border-input hover:border-[hsl(var(--sage))]")}>
                  {isDone && <Check className={cn("h-3.5 w-3.5 text-white", justDone === t.id && "stamp")} />}
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={cn("h-2 w-2 rounded-full", PRIORITY[t.priority])} title={`${t.priority} priority`} />
                    <p className={cn("text-[15px]", isDone && "line-through")}>{t.title}</p>
                    {t.status === "in_progress" && <span className="rounded-full bg-[hsl(var(--gold)/0.18)] px-2 py-0.5 text-[10px] uppercase tracking-wide">In progress</span>}
                  </div>
                  {t.description && <p className="mt-1 text-sm text-muted-foreground">{t.description}</p>}
                  <p className="mt-2 font-mono text-[11px] text-muted-foreground">{CATEGORY_LABEL[t.category]}{t.schoolName ? ` · ${t.schoolName}` : ""}{t.dueDate ? ` · due ${fmtDate(t.dueDate)}` : ""}{d !== null && !isDone ? <span className={cn(d <= 7 && "text-[hsl(var(--ember))]")}> ({d < 0 ? `${-d}d overdue` : `${d}d left`})</span> : null}</p>
                </div>
                <div className="flex gap-1 opacity-100 transition md:opacity-0 md:group-hover:opacity-100">
                  {!isDone && <button onClick={() => cycleProgress(t)} className="rounded-full p-2 text-muted-foreground hover:text-foreground" title="Toggle in progress" data-testid={`button-progress-task-${t.id}`}><CircleDot className="h-4 w-4" /></button>}
                  <button onClick={() => openEdit(t)} className="rounded-full p-2 text-muted-foreground hover:text-foreground" data-testid={`button-edit-task-${t.id}`}><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => remove(t.id)} className="rounded-full p-2 text-muted-foreground hover:text-destructive" data-testid={`button-delete-task-${t.id}`}><Trash2 className="h-4 w-4" /></button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg bg-card">
          <DialogHeader><DialogTitle className="font-display text-2xl font-normal">{editing ? "Edit task" : "New task"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><label className={labelCls}>Title</label><input className={field} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Request counselor recommendation" data-testid="input-task-title" /></div>
            <div><label className={labelCls}>Notes</label><textarea rows={2} className={field} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} data-testid="input-task-description" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className={labelCls}>Category</label><select className={field} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} data-testid="select-task-category">{Object.entries(CATEGORY_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
              <div><label className={labelCls}>Priority</label><select className={field} value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} data-testid="select-task-priority"><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></div>
              <div><label className={labelCls}>Due date</label><input type="date" className={field} value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} data-testid="input-task-due" /></div>
              <div><label className={labelCls}>Status</label><select className={field} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} data-testid="select-task-status"><option value="todo">To do</option><option value="in_progress">In progress</option><option value="completed">Completed</option></select></div>
            </div>
            <div><label className={labelCls}>School (optional)</label><input className={field} value={form.schoolName} onChange={(e) => setForm({ ...form, schoolName: e.target.value })} data-testid="input-task-school" /></div>
            <button className={cn(btnPrimary, "w-full")} onClick={save} disabled={create.isPending || update.isPending || !form.title.trim()} data-testid="button-save-task">{editing ? "Save changes" : "Add task"}</button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
