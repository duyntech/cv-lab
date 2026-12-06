"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, ShieldOff, Key, Sparkles, Trash2, Lock, Settings2 } from "lucide-react";
import { Select } from "@/components/ui/Select";
import { AI_PROVIDER_OPTIONS } from "@/lib/ai/provider-options";
import { PageHeader } from "@/components/PageHeader";

interface AiConfigItem {
  id: string;
  provider: "GEMINI" | "OPENAI" | "ANTHROPIC" | "CUSTOM";
  modelName: string;
  baseUrl: string | null;
  isDefault: boolean;
  maskedApiKey: string;
}

const PROVIDER_MODELS: Record<string, string[]> = {
  GEMINI: ["gemini-2.5-flash", "gemini-2.5-pro", "gemini-2.0-flash"],
  OPENAI: ["gpt-4o-mini", "gpt-4o", "gpt-4.1-mini"],
  ANTHROPIC: ["claude-3-5-sonnet-latest", "claude-3-5-haiku-latest"],
  CUSTOM: ["openai/gpt-4o-mini", "google/gemini-2.5-flash", "llama3.1"],
};

export default function SettingsPage() {
  const [totpEnabled, setTotpEnabled] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [setupSecret, setSetupSecret] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [disablePassword, setDisablePassword] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [configs, setConfigs] = useState<AiConfigItem[]>([]);
  const [provider, setProvider] = useState<"GEMINI" | "OPENAI" | "ANTHROPIC" | "CUSTOM">("GEMINI");
  const [modelName, setModelName] = useState("gemini-2.5-flash");
  const [baseUrl, setBaseUrl] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [isDefault, setIsDefault] = useState(true);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadAll() {
    const [meRes, aiRes] = await Promise.all([
      fetch("/api/auth/me"),
      fetch("/api/ai/settings"),
    ]);
    if (meRes.ok) {
      const me = await meRes.json();
      setTotpEnabled(Boolean(me.user?.totpEnabled));
    }
    if (aiRes.ok) {
      const ai = await aiRes.json();
      setConfigs(ai.configs || []);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function start2faSetup() {
    setError("");
    setMessage("");
    const res = await fetch("/api/auth/2fa/setup", { method: "POST" });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Không thể khởi tạo 2FA.");
      return;
    }
    setQrDataUrl(data.qrDataUrl);
    setSetupSecret(data.secret);
    setBackupCodes([]);
  }

  async function enable2fa(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    const res = await fetch("/api/auth/2fa/enable", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret: setupSecret, code: otpCode }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Kích hoạt 2FA thất bại.");
      return;
    }
    setTotpEnabled(true);
    setQrDataUrl("");
    setSetupSecret("");
    setOtpCode("");
    setBackupCodes(data.backupCodes || []);
    setMessage("Đã bật bảo mật 2FA Google Authenticator thành công!");
  }

  async function disable2fa(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    const res = await fetch("/api/auth/2fa/disable", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: disablePassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Tắt 2FA thất bại.");
      return;
    }
    setTotpEnabled(false);
    setDisablePassword("");
    setBackupCodes([]);
    setMessage("Đã tắt 2FA cho tài khoản của bạn.");
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    const res = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Đổi mật khẩu thất bại.");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setMessage("Đã đổi mật khẩu thành công.");
  }

  async function handleSaveAiConfig(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    const res = await fetch("/api/ai/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        provider,
        modelName,
        baseUrl: provider === "CUSTOM" ? baseUrl : null,
        apiKey: apiKey.trim() || undefined,
        isDefault,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Không thể lưu cấu hình AI.");
      return;
    }
    setApiKey("");
    setMessage(`Đã lưu cấu hình AI (${provider} / ${modelName}).`);
    loadAll();
  }

  async function handleDeleteAiConfig(prov: string) {
    await fetch(`/api/ai/settings?provider=${prov}`, { method: "DELETE" });
    loadAll();
  }

  return (
    <>
      <PageHeader
        maxWidth="4xl"
        title="Cài đặt Tài khoản, Bảo mật 2FA & AI"
        description="Quản lý API Key AI cá nhân (mặc định Gemini) và bật/tắt xác thực 2 bước bằng Google Authenticator."
        icon={<Settings2 />}
      />
      <div className="px-4 sm:px-6 lg:px-8 pt-3 pb-8 max-w-4xl mx-auto space-y-6">

      {message && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* AI Provider Settings */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-brand-600" />
          <h2 className="text-lg font-bold text-slate-900">Cấu hình Nhà cung cấp AI (BYOK)</h2>
        </div>

        {configs.length > 0 && (
          <div className="mb-5 space-y-2">
            <div className="text-xs font-semibold text-slate-500 uppercase">
              Các nhà cung cấp đã lưu (API Key được mã hóa AES-256)
            </div>
            {configs.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm"
              >
                <div>
                  <span className="font-bold text-slate-900">{c.provider}</span>
                  <span className="text-slate-500 ml-2">({c.modelName})</span>
                  {c.isDefault && (
                    <span className="ml-2 px-2 py-0.5 rounded bg-brand-100 text-brand-800 text-[11px] font-semibold">
                      Mặc định
                    </span>
                  )}
                  <div className="text-xs text-slate-500 font-mono mt-0.5">
                    Key: {c.maskedApiKey}
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteAiConfig(c.provider)}
                  className="p-1.5 text-red-500 hover:bg-red-50 rounded cursor-pointer"
                  title="Xóa cấu hình"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleSaveAiConfig} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Nhà cung cấp</label>
            <Select
              value={provider}
              onChange={(p) => {
                setProvider(p);
                setModelName(PROVIDER_MODELS[p][0]);
              }}
              options={AI_PROVIDER_OPTIONS.map((o) => ({ value: o.value, label: o.label, hint: o.hint }))}
              className="w-full"
              aria-label="Nhà cung cấp AI"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Model</label>
            <input
              type="text"
              value={modelName}
              onChange={(e) => setModelName(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/25 focus:border-brand-500"
            />
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {(PROVIDER_MODELS[provider] || []).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setModelName(m)}
                  className={`px-2 py-0.5 rounded-full border text-[11px] font-medium cursor-pointer transition-colors ${
                    modelName === m
                      ? "bg-brand-600 border-brand-600 text-white"
                      : "bg-white border-slate-200 text-slate-600 hover:border-brand-300 hover:text-brand-700"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {provider === "CUSTOM" && (
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Base URL (OpenAI-compatible)
              </label>
              <input
                type="url"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder="https://openrouter.ai/api/v1 hoặc http://localhost:11434/v1"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
          )}

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              API Key cá nhân
            </label>
            <div className="relative">
              <Key className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Nhập API Key mới (để trống nếu chỉ cập nhật model)"
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm font-mono"
              />
            </div>
          </div>

          <div className="md:col-span-2 flex items-center justify-between">
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isDefault}
                onChange={(e) => setIsDefault(e.target.checked)}
                className="rounded border-slate-300"
              />
              Đặt làm nhà cung cấp AI mặc định
            </label>

            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold cursor-pointer"
            >
              Lưu cấu hình AI
            </button>
          </div>
        </form>
      </section>

      {/* 2FA Google Authenticator */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            {totpEnabled ? (
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
            ) : (
              <ShieldOff className="w-5 h-5 text-slate-400" />
            )}
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Xác thực 2 bước (Google Authenticator)
              </h2>
              <p className="text-xs text-slate-500">
                Trạng thái:{" "}
                <strong className={totpEnabled ? "text-emerald-600" : "text-slate-600"}>
                  {totpEnabled ? "ĐANG BẬT" : "ĐANG TẮT"}
                </strong>
              </p>
            </div>
          </div>

          {!totpEnabled && !qrDataUrl && (
            <button
              onClick={start2faSetup}
              className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white shadow-sm shadow-brand-600/20 text-sm font-semibold cursor-pointer"
            >
              Bật 2FA
            </button>
          )}
        </div>

        {qrDataUrl && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
            <div className="flex flex-col sm:flex-row gap-5 items-center">
              <img
                src={qrDataUrl}
                alt="QR Code Google Authenticator"
                className="w-44 h-44 rounded-lg border border-slate-200 bg-white p-1"
              />
              <div className="space-y-2 text-sm text-slate-700">
                <p className="font-semibold">Bước 1: Quét mã QR bằng ứng dụng Google Authenticator.</p>
                <p className="text-xs text-slate-500">
                  Hoặc nhập thủ công mã bí mật:{" "}
                  <code className="bg-white px-2 py-0.5 rounded border font-mono text-slate-900">
                    {setupSecret}
                  </code>
                </p>
                <form onSubmit={enable2fa} className="flex items-center gap-2 pt-2">
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="Nhập mã 6 số"
                    className="w-40 px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono tracking-widest bg-white"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white shadow-sm shadow-brand-600/20 text-sm font-semibold cursor-pointer"
                  >
                    Xác nhận bật
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {backupCodes.length > 0 && (
          <div className="mt-4 bg-amber-50 border border-amber-200 rounded-xl p-4">
            <div className="text-sm font-bold text-amber-900 mb-1">
              Mã dự phòng (Backup Codes) — Lưu lại ngay!
            </div>
            <p className="text-xs text-amber-800 mb-2">
              Mỗi mã chỉ dùng được 1 lần nếu bạn mất điện thoại.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs">
              {backupCodes.map((c) => (
                <div key={c} className="bg-white border border-amber-200 rounded px-2 py-1 text-center">
                  {c}
                </div>
              ))}
            </div>
          </div>
        )}

        {totpEnabled && (
          <form onSubmit={disable2fa} className="mt-4 flex flex-wrap items-center gap-3">
            <input
              type="password"
              required
              value={disablePassword}
              onChange={(e) => setDisablePassword(e.target.value)}
              placeholder="Nhập mật khẩu hiện tại để tắt 2FA"
              className="flex-1 min-w-[220px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer"
            >
              Tắt 2FA
            </button>
          </form>
        )}
      </section>

      {/* Change Password */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-4">
          <Lock className="w-5 h-5 text-slate-700" />
          <h2 className="text-lg font-bold text-slate-900">Đổi mật khẩu</h2>
        </div>
        <form onSubmit={handleChangePassword} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Mật khẩu hiện tại"
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="password"
            required
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Mật khẩu mới (>= 6 ký tự)"
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white shadow-sm shadow-brand-600/20 text-sm font-semibold cursor-pointer"
          >
            Cập nhật mật khẩu
          </button>
        </form>
      </section>
      </div>
    </>
  );
}
