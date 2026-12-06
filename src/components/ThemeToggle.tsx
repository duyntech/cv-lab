"use client";

import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

type Theme = "light" | "dark" | "system";
const KEY = "cvlab:theme";
const ORDER: Theme[] = ["light", "dark", "system"];
const META = {
  light: { icon: Sun, label: "Giao diện sáng" },
  dark: { icon: Moon, label: "Giao diện tối" },
  system: { icon: Monitor, label: "Theo hệ thống" },
} as const;

function apply(theme: Theme) {
  const dark =
    theme === "dark" ||
    (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

/** Cycles light → dark → system. Styled for the dark sidebar. */
export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const [theme, setTheme] = useState<Theme>("system");

  useEffect(() => {
    const saved = (localStorage.getItem(KEY) as Theme | null) ?? "system";
    setTheme(ORDER.includes(saved) ? saved : "system");
  }, []);

  // Follow OS changes while in "system" mode
  useEffect(() => {
    if (theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => apply("system");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [theme]);

  function cycle() {
    const next = ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length];
    setTheme(next);
    localStorage.setItem(KEY, next);
    apply(next);
  }

  const { icon: Icon, label } = META[theme];

  return (
    <button
      onClick={cycle}
      title={`${label} (bấm để đổi)`}
      aria-label={`${label}, bấm để đổi giao diện`}
      className={`w-full flex items-center rounded-xl text-sm font-medium text-brand-200/70 hover:bg-white/8 hover:text-white transition-colors cursor-pointer ${
        compact ? "justify-center h-10" : "gap-3 px-3 py-2"
      }`}
    >
      <Icon className="w-[18px] h-[18px] shrink-0" />
      {!compact && <span className="truncate">{label}</span>}
    </button>
  );
}
