"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FileText,
  Sparkles,
  LayoutTemplate,
  Settings,
  Shield,
  LogOut,
  ShieldCheck,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
} from "lucide-react";
import { Logo, LogoMark } from "@/components/Logo";
import { DialogProvider } from "@/components/ui/Dialog";
import { ThemeToggle } from "@/components/ThemeToggle";

interface AppShellProps {
  user: {
    id: string;
    username: string;
    fullName: string;
    role: string;
    totpEnabled: boolean;
  };
  children: React.ReactNode;
}

const COLLAPSE_KEY = "cvlab:sidebar-collapsed";

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function AppShell({ user, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Restore desktop collapse preference
  useEffect(() => {
    setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "1");
  }, []);

  // Close mobile drawer on navigation
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Lock body scroll + Esc to close while the mobile drawer is open
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  function toggleCollapsed() {
    setCollapsed((c) => {
      const next = !c;
      localStorage.setItem(COLLAPSE_KEY, next ? "1" : "0");
      return next;
    });
  }

  const navItems = [
    { href: "/", label: "CV của tôi", icon: FileText },
    { href: "/cvs/new-ai", label: "Tạo CV bằng AI", icon: Sparkles },
    { href: "/templates", label: "Thư viện Mẫu", icon: LayoutTemplate },
    { href: "/settings", label: "Cài đặt & AI / 2FA", icon: Settings },
    ...(user.role === "ADMIN"
      ? [{ href: "/admin", label: "Quản trị Admin", icon: Shield }]
      : []),
  ];

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  /** Sidebar body, shared by desktop & mobile. `compact` = icon-only. */
  const renderSidebar = (compact: boolean, mobile: boolean) => (
    <div className="flex flex-col h-full">
      <div
        className={`h-16 flex items-center border-b border-white/10 shrink-0 ${
          compact ? "justify-center px-2" : "justify-between px-4"
        }`}
      >
        <Link href="/" title="CV-Lab" className="min-w-0">
          {compact ? <LogoMark size={36} /> : <Logo size={36} tone="light" />}
        </Link>
        {mobile && (
          <button
            onClick={() => setMobileOpen(false)}
            aria-label="Đóng menu"
            className="p-2 -mr-1 rounded-lg text-brand-200 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className={`flex-1 p-3 space-y-1 ${compact ? "overflow-visible" : "overflow-y-auto no-scrollbar"}`}>
        {!compact && (
          <div className="px-3 pt-1 pb-2 text-[10px] font-semibold uppercase tracking-widest text-brand-300/60">
            Không gian làm việc
          </div>
        )}
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              title={compact ? item.label : undefined}
              aria-current={active ? "page" : undefined}
              className={`group relative flex items-center rounded-xl text-sm font-medium transition-colors ${
                compact ? "justify-center h-11 w-11 mx-auto" : "gap-3 px-3 py-2.5"
              } ${
                active
                  ? "bg-brand-500 text-white shadow-md shadow-brand-950/40"
                  : "text-brand-100/80 hover:bg-white/8 hover:text-white"
              }`}
            >
              {active && !compact && (
                <span className="absolute -left-3 top-2 bottom-2 w-1 rounded-r-full bg-brand-300" />
              )}
              <Icon className="w-[18px] h-[18px] shrink-0" />
              {!compact && <span className="truncate">{item.label}</span>}
              {compact && (
                <span className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 whitespace-nowrap rounded-md bg-brand-600 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 -translate-x-1 shadow-lg shadow-brand-950/30 transition-all duration-150 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 z-50 before:absolute before:right-full before:top-1/2 before:-translate-y-1/2 before:border-4 before:border-transparent before:border-r-brand-600 before:content-['']">
                  {item.label}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10 space-y-1 shrink-0">
        <div
          className={`flex items-center rounded-xl ${compact ? "justify-center py-1.5" : "gap-2.5 px-2 py-2"}`}
          title={compact ? `${user.fullName} (@${user.username})` : undefined}
        >
          <div className="relative w-9 h-9 shrink-0 rounded-full bg-brand-200 text-brand-800 flex items-center justify-center text-xs font-bold">
            {initials(user.fullName)}
            {user.totpEnabled && (
              <span
                title="2FA đang bật"
                className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-emerald-500 ring-2 ring-brand-950 flex items-center justify-center"
              >
                <ShieldCheck className="w-2.5 h-2.5 text-white" />
              </span>
            )}
          </div>
          {!compact && (
            <div className="min-w-0">
              <div className="text-sm font-semibold text-white truncate">{user.fullName}</div>
              <div className="text-[11px] text-brand-200/70 truncate">
                @{user.username} • <span className="uppercase">{user.role}</span>
              </div>
            </div>
          )}
        </div>

        <button
          onClick={handleLogout}
          title={compact ? "Đăng xuất" : undefined}
          className={`w-full flex items-center rounded-xl text-sm font-medium text-brand-100/80 hover:bg-red-500/15 hover:text-red-200 transition-colors cursor-pointer ${
            compact ? "justify-center h-10" : "gap-3 px-3 py-2"
          }`}
        >
          <LogOut className="w-[18px] h-[18px] shrink-0" />
          {!compact && <span>Đăng xuất</span>}
        </button>

        <ThemeToggle compact={compact} />

        {!mobile && (
          <button
            onClick={toggleCollapsed}
            title={compact ? "Mở rộng thanh bên" : "Thu gọn thanh bên"}
            aria-label={compact ? "Mở rộng thanh bên" : "Thu gọn thanh bên"}
            className={`w-full flex items-center rounded-xl text-sm font-medium text-brand-200/70 hover:bg-white/8 hover:text-white transition-colors cursor-pointer ${
              compact ? "justify-center h-10" : "gap-3 px-3 py-2"
            }`}
          >
            {compact ? (
              <PanelLeftOpen className="w-[18px] h-[18px]" />
            ) : (
              <>
                <PanelLeftClose className="w-[18px] h-[18px]" />
                <span>Thu gọn</span>
              </>
            )}
          </button>
        )}

        <div
          className={`pt-2 mt-1 border-t border-white/10 text-[11px] text-brand-200/50 ${
            compact ? "text-center" : "px-3"
          }`}
          title="Copyright © 2026 duyntech"
        >
          {compact ? (
            "© 26"
          ) : (
            <a
              href="https://github.com/duyntech"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-brand-100 transition-colors"
            >
              © 2026 duyntech
            </a>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh lg:flex bg-slate-50">
      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:block sticky top-0 z-30 h-dvh shrink-0 bg-sidebar text-white keep-colors transition-[width] duration-200 ease-out ${
          collapsed ? "w-[76px]" : "w-64"
        }`}
      >
        {renderSidebar(collapsed, false)}
      </aside>

      {/* Mobile top bar */}
      <header className="lg:hidden sticky top-0 z-30 h-14 flex items-center justify-between gap-2 px-3 bg-white/90 backdrop-blur border-b border-slate-200">
        <button
          onClick={() => setMobileOpen(true)}
          aria-label="Mở menu"
          className="p-2 rounded-lg text-brand-800 hover:bg-brand-50 cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
        <Link href="/">
          <Logo size={30} />
        </Link>
        <div className="w-9 h-9 rounded-full bg-brand-100 text-brand-800 flex items-center justify-center text-xs font-bold">
          {initials(user.fullName)}
        </div>
      </header>

      {/* Mobile drawer */}
      <div
        className={`lg:hidden fixed inset-0 z-40 transition ${mobileOpen ? "visible" : "invisible"}`}
        aria-hidden={!mobileOpen}
      >
        <div
          onClick={() => setMobileOpen(false)}
          className={`absolute inset-0 bg-brand-950/50 backdrop-blur-[2px] transition-opacity duration-200 ${
            mobileOpen ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          className={`absolute inset-y-0 left-0 w-[280px] max-w-[85vw] bg-sidebar text-white keep-colors shadow-2xl transition-transform duration-200 ease-out ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {renderSidebar(false, true)}
        </aside>
      </div>

      <main className="flex-1 min-w-0 overflow-x-clip">
        <DialogProvider>{children}</DialogProvider>
      </main>
    </div>
  );
}
