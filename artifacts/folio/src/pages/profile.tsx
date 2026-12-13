import { useEffect, useRef, useState } from "react";
import { X, Check } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useGetStudentProfile, getGetStudentProfileQueryKey, useUpdateStudentProfile, getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { PageHeader, Skel, ErrorState, btnEmber, field, labelCls } from "@/components/bits";
import { cn } from "@/lib/utils";

const TONES = ["Reflective", "Wry & funny", "Earnest", "Lyrical", "Direct", "Curious"];

export default function Profile() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data, isLoading, isError, refetch } = useGetStudentProfile();
  const update = useUpdateStudentProfile();
  const [f, setF] = useState({ fullName: "", graduationYear: new Date().getFullYear() + 1, intendedMajor: "", targetSchools: [] as string[], backgroundSummary: "", activitiesSummary: "", voiceTone: "", firstGenStatus: false, financialAidNeeded: false });
  const [school, setSchool] = useState("");
  const [saved, setSaved] = useState(false);
  const init = useRef(false);

  useEffect(() => {
    if (data && !init.current) {
      init.current = true;
      setF({ fullName: data.fullName, graduationYear: data.graduationYear, intendedMajor: data.intendedMajor, targetSchools: data.targetSchools, backgroundSummary: data.backgroundSummary, activitiesSummary: data.activitiesSummary, voiceTone: data.voiceTone, firstGenStatus: !!data.firstGenStatus, financialAidNeeded: !!data.financialAidNeeded });
    }
  }, [data]);

  const addSchool = () => { const s = school.trim(); if (s && !f.targetSchools.includes(s)) setF({ ...f, targetSchools: [...f.targetSchools, s] }); setSchool(""); };

  const save = () => {
    if (!f.fullName.trim()) { toast({ title: "Your name, please", variant: "destructive" }); return; }
    update.mutate({ data: { ...f, graduationYear: Number(f.graduationYear) } }, {
      onSuccess: (p) => {
        qc.setQueryData(getGetStudentProfileQueryKey(), p);
        qc.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
        setSaved(true); setTimeout(() => setSaved(false), 1800);
        toast({ title: "Profile saved", description: "Your counselors will use this context." });
      },
      onError: () => toast({ title: "Couldn't save profile", variant: "destructive" }),
    });
  };

  if (isError) return <ErrorState onRetry={() => refetch()} />;
  if (isLoading) return <div className="space-y-4"><Skel className="h-16 w-1/2" /><Skel className="h-96" /></div>;

  const Toggle = ({ on, onClick, label, sub, id }: { on: boolean; onClick: () => void; label: string; sub: string; id: string }) => (
    <button onClick={onClick} data-testid={id} className={cn("flex items-center justify-between rounded-2xl border p-4 text-left transition", on ? "border-[hsl(var(--ember))] bg-[hsl(var(--ember)/0.06)]" : "bg-card hover:border-foreground/30")}>
      <span><span className="block text-sm">{label}</span><span className="text-xs text-muted-foreground">{sub}</span></span>
      <span className={cn("relative h-6 w-11 rounded-full transition", on ? "bg-[hsl(var(--ember))]" : "bg-muted")}><span className={cn("absolute top-1 h-4 w-4 rounded-full bg-card shadow transition-transform", on ? "translate-x-6" : "translate-x-1")} /></span>
    </button>
  );

  return (
    <div>
      <PageHeader eyebrow="Student profile" title={<>Who's <em>holding</em> the pen.</>}>
        <button className={btnEmber} onClick={save} disabled={update.isPending} data-testid="button-save-profile">{saved ? <><Check className="stamp h-4 w-4" />Saved</> : update.isPending ? "Saving..." : "Save profile"}</button>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <section className="rise space-y-4 rounded-3xl bg-sidebar p-6 text-sidebar-foreground">
          <div className="flex items-center gap-4">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-sidebar-primary font-display text-2xl text-white">{f.fullName.split(" ").map((s) => s[0]).join("").slice(0, 2).toUpperCase() || "F"}</span>
            <div className="flex-1"><input className="font-display w-full bg-transparent text-2xl outline-none placeholder:text-sidebar-foreground/40" value={f.fullName} onChange={(e) => setF({ ...f, fullName: e.target.value })} placeholder="Your full name" data-testid="input-full-name" /><p className="font-mono text-[11px] uppercase tracking-widest opacity-50">Class of {f.graduationYear}</p></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="mb-1 block font-mono text-[10px] uppercase tracking-widest opacity-60">Grad year</label><input type="number" className="w-full rounded-lg border border-sidebar-border bg-sidebar-accent px-3 py-2 text-sm outline-none" value={f.graduationYear} onChange={(e) => setF({ ...f, graduationYear: Number(e.target.value) })} data-testid="input-grad-year" /></div>
            <div><label className="mb-1 block font-mono text-[10px] uppercase tracking-widest opacity-60">Intended major</label><input className="w-full rounded-lg border border-sidebar-border bg-sidebar-accent px-3 py-2 text-sm outline-none" value={f.intendedMajor} onChange={(e) => setF({ ...f, intendedMajor: e.target.value })} placeholder="Environmental Engineering" data-testid="input-major" /></div>
          </div>
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-widest opacity-60">Target schools</label>
            <div className="flex flex-wrap gap-1.5">
              {f.targetSchools.map((s) => <span key={s} className="rise inline-flex items-center gap-1 rounded-full bg-sidebar-accent px-3 py-1 text-xs">{s}<button onClick={() => setF({ ...f, targetSchools: f.targetSchools.filter((x) => x !== s) })} data-testid={`button-remove-school-${s}`}><X className="h-3 w-3 opacity-60 hover:opacity-100" /></button></span>)}
            </div>
            <input className="mt-2 w-full rounded-lg border border-sidebar-border bg-sidebar-accent px-3 py-2 text-sm outline-none" value={school} onChange={(e) => setSchool(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addSchool(); } }} placeholder="Type a school, press Enter" data-testid="input-add-school" />
          </div>
        </section>

        <section className="rise space-y-5" style={{ animationDelay: "80ms" }}>
          <div><label className={labelCls}>Background & story</label><textarea rows={5} className={cn(field, "font-essay text-base")} value={f.backgroundSummary} onChange={(e) => setF({ ...f, backgroundSummary: e.target.value })} placeholder="Where you're from, what shaped you, what you carry." data-testid="input-background" /></div>
          <div><label className={labelCls}>Activities</label><textarea rows={4} className={cn(field, "font-essay text-base")} value={f.activitiesSummary} onChange={(e) => setF({ ...f, activitiesSummary: e.target.value })} placeholder="Jobs, clubs, caretaking, obsessions." data-testid="input-activities" /></div>
          <div>
            <label className={labelCls}>Writing voice</label>
            <div className="mb-2 flex flex-wrap gap-1.5">{TONES.map((t) => <button key={t} onClick={() => setF({ ...f, voiceTone: t })} data-testid={`button-tone-${t.replace(/\W+/g, "-")}`} className={cn("rounded-full border px-3 py-1 text-xs transition", f.voiceTone === t ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-foreground/40")}>{t}</button>)}</div>
            <input className={field} value={f.voiceTone} onChange={(e) => setF({ ...f, voiceTone: e.target.value })} placeholder="Or describe it in your own words" data-testid="input-voice" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Toggle id="toggle-first-gen" on={f.firstGenStatus} onClick={() => setF({ ...f, firstGenStatus: !f.firstGenStatus })} label="First-generation" sub="First in family to attend college" />
            <Toggle id="toggle-aid" on={f.financialAidNeeded} onClick={() => setF({ ...f, financialAidNeeded: !f.financialAidNeeded })} label="Financial aid" sub="Plan for FAFSA, CSS & waivers" />
          </div>
        </section>
      </div>
    </div>
  );
}
