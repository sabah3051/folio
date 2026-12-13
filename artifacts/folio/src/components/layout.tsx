import type { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { ArrowRight } from "lucide-react";
import { useGetDashboardSummary } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

const TOP_TABS = [
  { href: "/", label: "Homepage" },
  { href: "/essays", label: "Essay Studio" },
  { href: "/counselor", label: "Counselor" },
  { href: "/caseworker", label: "Caseworker" },
];

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { data: summary } = useGetDashboardSummary();

  const isActive = (href: string) =>
    href === "/" ? location === "/" : location.startsWith(href);

  const todayFormatted = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date());

  return (
    <div className="flex min-h-[100dvh] flex-col bg-white text-[#1c2129]">
      {/* Classic 2001 Apple Aqua Tabbed Header (identical to Homepage) */}
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-sm pt-2 border-b border-[#9ea7b3] shadow-[0_2px_5px_rgba(0,0,0,0.06)]">
        <div className="mx-auto max-w-[960px] px-3">
          <nav
            aria-label="Primary navigation"
            className="grid grid-cols-2 sm:grid-cols-4 gap-[2px]"
          >
            {TOP_TABS.map((tab) => {
              const active = isActive(tab.href);
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  data-testid={`link-nav-${tab.label.toLowerCase().replace(/\s/g, "-")}`}
                  className={cn(
                    "flex h-[32px] items-center justify-center rounded-t-[8px] border border-b-0 border-[#9ea7b3] px-2 text-[12.5px] transition",
                    active
                      ? "font-semibold text-[#0b5ec4]"
                      : "font-medium text-[#2c3440] hover:text-[#0b5ec4]",
                  )}
                  style={{
                    background: active
                      ? "linear-gradient(180deg, #ffffff 0%, #f2f7fd 48%, #dde9f8 52%, #edf4fc 100%)"
                      : "linear-gradient(180deg, #fcfdff 0%, #e7ecf2 48%, #cfd7e2 52%, #dfe5ee 100%)",
                    boxShadow: active
                      ? "inset 0 1px 0 #ffffff, inset 0 2px 0 rgba(21, 123, 230, 0.25)"
                      : "inset 0 1px 0 rgba(255,255,255,0.9)",
                  }}
                >
                  {tab.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main
        key={location.split("/")[1]}
        className="rise min-w-0 flex-1 px-4 pb-12 pt-8 sm:px-6 md:px-10"
      >
        <div className="mx-auto max-w-[980px]">{children}</div>
      </main>

      {/* Classic 2001 Bottom Status Bar */}
      <footer className="mx-auto w-full max-w-[960px] px-4 pb-4">
        <div className="mb-1 text-right text-[11px] text-[#8a94a2]">
          {todayFormatted}
        </div>
        <div
          className="flex flex-wrap items-center justify-between gap-2 rounded-[4px] border border-[#96a4b8] px-3 py-1.5 text-[12px]"
          style={{
            background: "linear-gradient(180deg, #f6f9fc 0%, #e4ebf4 100%)",
          }}
        >
          <div className="flex items-center gap-3">
            <span
              className="rounded-[3px] px-2 py-0.5 text-[11px] font-semibold text-white"
              style={{
                background: "linear-gradient(180deg, #7498c6 0%, #4b72a6 100%)",
              }}
            >
              Folio Desk
            </span>
            <span className="text-[#26303d]">
              {summary
                ? `${summary.totalEssays} essays (${summary.totalWordsWritten} words) · ${summary.completedTasks}/${summary.totalTasks} casework tasks done · Readiness ${summary.readinessScore}%`
                : "Your personal undergraduate & graduate counselor, caseworker, and essayist."}
            </span>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1 font-medium text-[#0b5ec4] hover:underline"
          >
            Back to Homepage
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </footer>
    </div>
  );
}
