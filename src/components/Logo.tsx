import { useId } from "react";

interface LogoMarkProps {
  size?: number;
  className?: string;
}

/** CV-Lab mark: a document with a folded corner + an AI sparkle badge. */
export function LogoMark({ size = 36, className }: LogoMarkProps) {
  const uid = useId().replace(/:/g, "");
  const bg = `cvlab-bg-${uid}`;
  const badge = `cvlab-badge-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bg} x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#53A7D8" />
          <stop offset="0.55" stopColor="#2D82B5" />
          <stop offset="1" stopColor="#015C92" />
        </linearGradient>
        <linearGradient id={badge} x1="23" y1="23" x2="35" y2="35" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#2D82B5" />
          <stop offset="1" stopColor="#015C92" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="10" fill={`url(#${bg})`} />
      {/* document */}
      <path
        d="M12 8h10.5L29 14.5V30a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2Z"
        fill="#FFFFFF"
      />
      <path d="M22.5 8v4.5a2 2 0 0 0 2 2H29Z" fill="#BCE6FF" />
      {/* text lines */}
      <rect x="13" y="17" width="9" height="2" rx="1" fill="#2D82B5" />
      <rect x="13" y="21" width="11" height="2" rx="1" fill="#88CDF6" />
      <rect x="13" y="25" width="6" height="2" rx="1" fill="#88CDF6" />
      {/* AI sparkle badge */}
      <circle cx="29" cy="29" r="6.5" fill={`url(#${badge})`} stroke="#FFFFFF" strokeWidth="1.75" />
      <path
        d="M29 25.4c.35 2.05 1.55 3.25 3.6 3.6-2.05.35-3.25 1.55-3.6 3.6-.35-2.05-1.55-3.25-3.6-3.6 2.05-.35 3.25-1.55 3.6-3.6Z"
        fill="#BCE6FF"
      />
    </svg>
  );
}

interface LogoProps {
  size?: number;
  showText?: boolean;
  /** "light" = white text for dark backgrounds */
  tone?: "light" | "dark";
  className?: string;
}

export function Logo({ size = 36, showText = true, tone = "dark", className = "" }: LogoProps) {
  return (
    <div className={`flex items-center gap-2.5 min-w-0 ${className}`}>
      <LogoMark size={size} className="shrink-0 drop-shadow-sm" />
      {showText && (
        <div className="min-w-0 leading-tight">
          <div
            className={`font-extrabold tracking-tight text-[17px] ${
              tone === "light" ? "text-white" : "text-brand-900"
            }`}
          >
            CV<span className={tone === "light" ? "text-brand-300" : "text-brand-500"}>-Lab</span>
          </div>
          <div
            className={`text-[11px] truncate ${
              tone === "light" ? "text-brand-200/70" : "text-slate-500"
            }`}
          >
            Bilingual VI / EN Studio
          </div>
        </div>
      )}
    </div>
  );
}
