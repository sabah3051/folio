import type { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { ArrowLeft } from "lucide-react";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="flex min-h-[100dvh] flex-col bg-white text-[#1c2129]">
      {/* Clean Brushed-Silver Aqua Top Bar with Back to Homepage */}
      <header
        className="sticky top-0 z-40 w-full border-b border-[#9ea7b3]"
        style={{
          background:
            "linear-gradient(180deg, #f5f8fc 0%, #e0e6f0 55%, #d2dae6 100%)",
          boxShadow: "0 2px 5px rgba(0,0,0,0.08)",
        }}
      >
        <div className="mx-auto flex max-w-[980px] items-center justify-between px-4 py-2 sm:px-6">
          <Link
            href="/"
            data-testid="link-back-home"
            className="inline-flex h-[28px] items-center gap-1.5 rounded-full border border-[#96a3b3] px-3 text-[12px] font-medium text-[#2c3440] hover:text-[#0b5ec4] transition"
            style={{
              background: "linear-gradient(180deg, #ffffff 0%, #e4eaf2 100%)",
            }}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Homepage
          </Link>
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
