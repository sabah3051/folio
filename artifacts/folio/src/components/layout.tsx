import { useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { LayoutGrid, PenLine, MessagesSquare, ListChecks, UserRound, Menu, X } from "lucide-react";
import { useGetStudentProfile } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/overview", label: "Overview", icon: LayoutGrid, n: "01" },
  { href: "/essays", label: "Essay Studio", icon: PenLine, n: "02" },
  { href: "/counselor", label: "Counselor", icon: MessagesSquare, n: "03" },
  { href: "/caseworker", label: "Caseworker", icon: ListChecks, n: "04" },
  { href: "/profile", label: "Profile", icon: UserRound, n: "05" },
];

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);
  const { data: profile } = useGetStudentProfile();
  const initials = (profile?.fullName ?? "").split(" ").map((s) => s[0]).join("").slice(0, 2).toUpperCase() || "F";

  const isActive = (h: string) => (h === "/" ? location === "/" : location.startsWith(h));

  const nav = (
    <nav className="flex flex-col gap-1">
      {NAV.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          onClick={() => setOpen(false)}
          data-testid={`link-nav-${item.label.toLowerCase().replace(/\s/g, "-")}`}
          className={cn(
            "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
            isActive(item.href) ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground/65 hover:text-sidebar-foreground hover:bg-sidebar-accent/50",
          )}
        >
          <span className={cn("absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r bg-sidebar-primary transition-opacity", isActive(item.href) ? "opacity-100" : "opacity-0")} />
          <item.icon className="h-4 w-4" />
          <span className="flex-1">{item.label}</span>
          <span className="font-mono text-[10px] opacity-40">{item.n}</span>
        </Link>
      ))}
    </nav>
  );

  const brand = (
    <Link href="/" className="flex items-baseline gap-1" data-testid="link-home">
      <span className="font-display text-3xl italic text-sidebar-foreground">Folio</span>
      <span className="h-2 w-2 rounded-full bg-sidebar-primary" />
    </Link>
  );

  const footer = (
    <Link href="/profile" className="flex items-center gap-3 rounded-xl border border-sidebar-border p-3 transition hover:bg-sidebar-accent/50" data-testid="link-profile-card">
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sidebar-primary font-display text-sm text-sidebar-primary-foreground">{initials}</span>
      <span className="min-w-0">
        <span className="block truncate text-sm text-sidebar-foreground">{profile?.fullName || "Your profile"}</span>
        <span className="block font-mono text-[10px] uppercase tracking-widest text-sidebar-foreground/50">Class of {profile?.graduationYear ?? "—"}</span>
      </span>
    </Link>
  );

  return (
    <div className="flex min-h-[100dvh]">
      <aside className="sticky top-0 hidden h-[100dvh] w-64 shrink-0 flex-col justify-between bg-sidebar p-5 md:flex">
        <div className="space-y-10">
          <div>
            {brand}
            <p className="mt-1 text-xs text-sidebar-foreground/50">A desk for your applications.</p>
          </div>
          {nav}
        </div>
        {footer}
      </aside>

      <div className="fixed inset-x-0 top-0 z-40 flex items-center justify-between bg-sidebar px-4 py-3 md:hidden">
        {brand}
        <button data-testid="button-menu" onClick={() => setOpen(!open)} className="text-sidebar-foreground">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <div className="fixed inset-x-0 top-14 z-40 space-y-4 bg-sidebar p-4 md:hidden">
          {nav}
          {footer}
        </div>
      )}

      <main key={location.split("/")[1]} className="rise min-w-0 flex-1 px-5 pb-16 pt-20 md:px-10 md:pt-10 lg:px-14">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
