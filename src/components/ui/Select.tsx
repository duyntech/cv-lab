"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";

export interface SelectOption<V extends string = string> {
  value: V;
  label: string;
  /** Secondary line shown in the dropdown only */
  hint?: string;
  icon?: React.ReactNode;
}

interface SelectProps<V extends string> {
  value: V;
  onChange: (value: V) => void;
  options: ReadonlyArray<SelectOption<V>>;
  size?: "sm" | "md";
  /** Text before the selected label on the trigger, e.g. "AI:" */
  prefix?: string;
  placeholder?: string;
  className?: string;
  /** Minimum dropdown width in px (defaults to trigger width) */
  menuMinWidth?: number;
  disabled?: boolean;
  title?: string;
  "aria-label"?: string;
}

const PANEL_MAX_H = 300;

export function Select<V extends string>({
  value,
  onChange,
  options,
  size = "md",
  prefix,
  placeholder = "Chọn...",
  className = "",
  menuMinWidth,
  disabled,
  title,
  "aria-label": ariaLabel,
}: SelectProps<V>) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [pos, setPos] = useState<{ left: number; top?: number; bottom?: number; width: number; maxH: number } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLUListElement>(null);
  const typeahead = useRef({ text: "", t: 0 });
  const listId = useId();

  const selectedIndex = options.findIndex((o) => o.value === value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : null;

  const place = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(Math.max(r.width, menuMinWidth ?? 0), vw - 16);
    const left = Math.min(Math.max(8, r.left), vw - width - 8);
    const below = vh - r.bottom - 8;
    const above = r.top - 8;
    if (below >= Math.min(PANEL_MAX_H, 200) || below >= above) {
      setPos({ left, top: r.bottom + 4, width, maxH: Math.min(PANEL_MAX_H, below - 4) });
    } else {
      setPos({ left, bottom: vh - r.top + 4, width, maxH: Math.min(PANEL_MAX_H, above - 4) });
    }
  }, [menuMinWidth]);

  useLayoutEffect(() => {
    if (open) place();
  }, [open, place]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      const t = e.target as Node;
      if (triggerRef.current?.contains(t) || panelRef.current?.contains(t)) return;
      setOpen(false);
    };
    const onScroll = (e: Event) => {
      // ignore scrolling inside the panel itself
      if (panelRef.current && e.target instanceof Node && panelRef.current.contains(e.target)) return;
      place();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [open, place]);

  // Keep the active option in view
  useEffect(() => {
    if (!open || active < 0) return;
    panelRef.current?.querySelector<HTMLElement>(`[data-idx="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  function openMenu() {
    if (disabled) return;
    setActive(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  }

  function choose(i: number) {
    const opt = options[i];
    if (!opt) return;
    onChange(opt.value);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (disabled) return;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openMenu();
      }
      return;
    }
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActive((a) => Math.min(options.length - 1, a + 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActive((a) => Math.max(0, a - 1));
        break;
      case "Home":
        e.preventDefault();
        setActive(0);
        break;
      case "End":
        e.preventDefault();
        setActive(options.length - 1);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        choose(active);
        break;
      case "Escape":
      case "Tab":
        setOpen(false);
        break;
      default:
        if (e.key.length === 1) {
          const now = Date.now();
          const ta = typeahead.current;
          ta.text = now - ta.t < 600 ? ta.text + e.key.toLowerCase() : e.key.toLowerCase();
          ta.t = now;
          const idx = options.findIndex((o) => o.label.toLowerCase().startsWith(ta.text));
          if (idx >= 0) setActive(idx);
        }
    }
  }

  const sizeCls = size === "sm" ? "h-[30px] pl-2.5 pr-2 text-xs gap-1.5" : "h-[38px] pl-3 pr-2.5 text-sm gap-2";

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={ariaLabel}
        title={title}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={onKeyDown}
        className={`group inline-flex items-center justify-between rounded-lg border bg-white text-left text-slate-800 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${sizeCls} ${
          open
            ? "border-brand-500 ring-2 ring-brand-500/25"
            : "border-slate-300 hover:border-brand-400"
        } ${className}`}
      >
        <span className="flex items-center gap-1.5 min-w-0">
          {selected?.icon}
          {prefix && <span className="text-slate-500 shrink-0">{prefix}</span>}
          <span className={`truncate ${selected ? "font-medium" : "text-slate-400"}`}>
            {selected?.label ?? placeholder}
          </span>
        </span>
        <ChevronDown
          className={`shrink-0 text-slate-400 group-hover:text-brand-600 transition-transform ${
            size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4"
          } ${open ? "rotate-180 text-brand-600" : ""}`}
        />
      </button>

      {open &&
        pos &&
        createPortal(
          <ul
            ref={panelRef}
            id={listId}
            role="listbox"
            tabIndex={-1}
            style={{
              position: "fixed",
              left: pos.left,
              top: pos.top,
              bottom: pos.bottom,
              width: pos.width,
              maxHeight: pos.maxH,
            }}
            className="z-[120] overflow-y-auto thin-scrollbar rounded-xl border border-slate-200 bg-white p-1 shadow-xl shadow-brand-950/10 animate-[popIn_.12s_ease-out]"
          >
            {options.map((o, i) => {
              const isSel = i === selectedIndex;
              const isActive = i === active;
              return (
                <li
                  key={o.value}
                  data-idx={i}
                  role="option"
                  aria-selected={isSel}
                  onMouseEnter={() => setActive(i)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(i)}
                  className={`flex items-center gap-2 rounded-lg px-2.5 cursor-pointer select-none ${
                    size === "sm" ? "py-1.5 text-xs" : "py-2 text-sm"
                  } ${isActive ? "bg-brand-50" : ""} ${isSel ? "text-brand-700 font-semibold" : "text-slate-700"}`}
                >
                  {o.icon && <span className="shrink-0">{o.icon}</span>}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{o.label}</span>
                    {o.hint && (
                      <span className="block truncate text-[11px] font-normal text-slate-500">{o.hint}</span>
                    )}
                  </span>
                  <Check className={`w-4 h-4 shrink-0 text-brand-600 ${isSel ? "opacity-100" : "opacity-0"}`} />
                </li>
              );
            })}
          </ul>,
          document.body
        )}
    </>
  );
}
