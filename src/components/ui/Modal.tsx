"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  icon?: React.ReactNode;
  /** Extra controls rendered in the header, before the close button */
  headerExtra?: React.ReactNode;
  footer?: React.ReactNode;
  size?: "md" | "lg" | "xl";
  /** Remove body padding (e.g. for an iframe) */
  bare?: boolean;
  children: React.ReactNode;
}

const SIZE = {
  md: "sm:max-w-lg",
  lg: "sm:max-w-3xl",
  xl: "sm:max-w-5xl",
};

/** Full-screen sheet on mobile, centered panel on ≥ sm. */
export function Modal({
  open,
  onClose,
  title,
  icon,
  headerExtra,
  footer,
  size = "lg",
  bare = false,
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-stretch sm:items-center justify-center sm:p-6">
      <div
        className="absolute inset-0 bg-brand-950/45 backdrop-blur-[2px] animate-[fadeIn_.15s_ease-out]"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        className={`relative w-full ${SIZE[size]} h-dvh sm:h-auto sm:max-h-[90dvh] flex flex-col bg-white sm:rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-[popIn_.18s_ease-out]`}
      >
        <header className="flex items-center gap-2 px-4 sm:px-5 py-3 border-b border-slate-200 shrink-0">
          {icon && <span className="text-brand-600 shrink-0">{icon}</span>}
          <h2 className="font-bold text-sm sm:text-base text-slate-900 min-w-0 flex-1 truncate">{title}</h2>
          {headerExtra}
          <button
            onClick={onClose}
            aria-label="Đóng"
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </header>
        <div className={`flex-1 min-h-0 overflow-y-auto thin-scrollbar ${bare ? "" : "p-4 sm:p-5"}`}>
          {children}
        </div>
        {footer && (
          <footer className="px-4 sm:px-5 py-3 border-t border-slate-200 bg-slate-50 shrink-0 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            {footer}
          </footer>
        )}
      </div>
    </div>
  );
}
