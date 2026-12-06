"use client";

import { useEffect, useRef, useState } from "react";

interface PageHeaderProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  /** Buttons on the right (wrap below the title on mobile) */
  actions?: React.ReactNode;
  /** Extra row inside the sticky bar, e.g. search + filters */
  toolbar?: React.ReactNode;
  /** Must match the page body width so edges line up */
  maxWidth?: "4xl" | "6xl";
}

const MAX_W = { "4xl": "max-w-4xl", "6xl": "max-w-6xl" } as const;

/**
 * Sticky page header. Sits under the mobile top bar (h-14) and at the very
 * top on desktop. Once the page scrolls it condenses (description hidden,
 * smaller title) and gains a border + shadow.
 */
export function PageHeader({ title, description, icon, actions, toolbar, maxWidth = "6xl" }: PageHeaderProps) {
  const [stuck, setStuck] = useState(false);
  const stuckRef = useRef(false);

  useEffect(() => {
    // Hysteresis (condense after 32px, expand below 4px) so the height change
    // of the header itself can't make it flicker on short pages.
    const onScroll = () => {
      const y = window.scrollY;
      const next = stuckRef.current ? y > 4 : y > 32;
      if (next !== stuckRef.current) {
        stuckRef.current = next;
        setStuck(next);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={`sticky top-14 lg:top-0 z-20 transition-[box-shadow,background-color,border-color] duration-200 border-b ${
          stuck
            ? "bg-white/85 backdrop-blur-md border-slate-200 shadow-sm shadow-brand-950/5"
            : "bg-slate-50 border-transparent"
        }`}
      >
        <div
          className={`${MAX_W[maxWidth]} mx-auto px-4 sm:px-6 lg:px-8 transition-[padding] duration-200 ${
            stuck ? "py-2.5" : "pt-4 sm:pt-6 lg:pt-8 pb-3"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              {icon && (
                <span
                  className={`shrink-0 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center transition-all ${
                    stuck ? "w-8 h-8 [&>svg]:w-4 [&>svg]:h-4" : "w-10 h-10 [&>svg]:w-5 [&>svg]:h-5"
                  }`}
                >
                  {icon}
                </span>
              )}
              <div className="min-w-0">
                <h1
                  className={`font-bold text-brand-950 truncate transition-all ${
                    stuck ? "text-base sm:text-lg" : "text-xl sm:text-2xl"
                  }`}
                >
                  {title}
                </h1>
                {description && !stuck && <p className="text-sm text-slate-500 mt-0.5">{description}</p>}
              </div>
            </div>
            {actions && (
              <div
                className={`flex-wrap items-center gap-2 w-full sm:w-auto ${stuck ? "hidden sm:flex" : "flex"}`}
              >
                {actions}
              </div>
            )}
          </div>
          {toolbar && <div className={`transition-[margin] ${stuck ? "mt-2.5" : "mt-4"}`}>{toolbar}</div>}
        </div>
      </header>
    </>
  );
}
