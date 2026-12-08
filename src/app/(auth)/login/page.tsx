"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Lock, User, KeyRound } from "lucide-react";
import { Logo } from "@/components/Logo";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [requires2fa, setRequires2fa] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Đăng nhập thất bại.");
        return;
      }
      if (data.requires2fa) {
        setRequires2fa(true);
      } else {
        router.push("/");
        router.refresh();
      }
    } catch {
      setError("Không thể kết nối máy chủ.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify2fa(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-2fa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: otpCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Mã 2FA không hợp lệ.");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Không thể kết nối máy chủ.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="keep-colors relative min-h-dvh flex items-center justify-center overflow-hidden bg-gradient-to-br from-brand-50 via-white to-brand-100 p-4">
      <div className="pointer-events-none absolute -top-32 -right-24 w-96 h-96 rounded-full bg-brand-300/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-24 w-96 h-96 rounded-full bg-brand-500/20 blur-3xl" />
      <div className="relative w-full max-w-md bg-white/90 backdrop-blur rounded-2xl shadow-xl shadow-brand-900/10 border border-brand-100 p-6 sm:p-8">
        <div className="mb-6">
          <Logo size={44} />
          <p className="mt-3 text-sm text-slate-500">
            Quản lý CV Templates song ngữ VI / EN, hỗ trợ bởi AI.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}

        {!requires2fa ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Tên đăng nhập
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin hoặc tài khoản do Admin cấp"
                  autoComplete="username"
                  className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Mật khẩu
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-medium text-sm transition disabled:opacity-50 cursor-pointer"
            >
              {loading ? "Đang xác thực..." : "Đăng nhập"}
            </button>

            <p className="text-xs text-slate-500 text-center pt-2">
              Tài khoản được cấp phát bởi quản trị viên hệ thống.
            </p>
          </form>
        ) : (
          <form onSubmit={handleVerify2fa} className="space-y-4">
            <div className="flex items-center gap-2 text-brand-700 bg-brand-50 border border-brand-200 rounded-lg p-3 text-sm">
              <ShieldCheck className="w-5 h-5 shrink-0" />
              <span>Nhập mã 6 số từ Google Authenticator (hoặc mã dự phòng).</span>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Mã xác thực 2FA
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  autoFocus
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="123456 hoặc XXXX-XXXX"
                  autoComplete="one-time-code"
                  className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-lg text-sm tracking-widest font-mono focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-medium text-sm transition disabled:opacity-50 cursor-pointer"
            >
              {loading ? "Đang kiểm tra..." : "Xác nhận mã 2FA"}
            </button>

            <button
              type="button"
              onClick={() => {
                setRequires2fa(false);
                setOtpCode("");
                setError("");
              }}
              className="w-full text-xs text-slate-500 hover:text-slate-700 cursor-pointer"
            >
              ← Quay lại đăng nhập
            </button>
          </form>
        )}

        <div className="mt-6 pt-4 border-t border-slate-100 text-center text-xs text-slate-400">
          © 2026{" "}
          <a
            href="https://github.com/duyntech"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-slate-500 hover:text-brand-600 transition-colors"
          >
            duyntech
          </a>
        </div>
      </div>
    </div>
  );
}
