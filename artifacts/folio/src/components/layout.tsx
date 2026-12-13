import type { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";

const TOP_TABS = [
  { href: "/", label: "Homepage" },
  { href: "/essays", label: "Essay Studio" },
  { href: "/counselor", label: "Counselor" },
  { href: "/caseworker", label: "Caseworker" },
];

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  const isActive = (href: string) =>
    href === "/" ? location === "/" : location.startsWith(href);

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
    </div>
  );
}
