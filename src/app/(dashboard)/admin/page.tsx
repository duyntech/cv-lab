"use client";

import { useEffect, useState } from "react";
import { Shield, UserPlus, ShieldOff, Lock, Unlock, KeyRound, Plus } from "lucide-react";
import { DOMAIN_OPTIONS, LAYOUT_OPTIONS } from "@/lib/cv-schema";
import { useDialog } from "@/components/ui/Dialog";

interface AdminUser {
  id: string;
  username: string;
  fullName: string;
  role: string;
  isActive: boolean;
  totpEnabled: boolean;
  createdAt: string;
  _count: { cvs: number };
}

interface AdminTemplate {
  id: string;
  name: string;
  domain: string;
  subDomain: string | null;
  layoutKey: string;
  isActive: boolean;
}

export default function AdminPage() {
  const dialog = useDialog();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [templates, setTemplates] = useState<AdminTemplate[]>([]);
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"USER" | "ADMIN">("USER");

  const [tplName, setTplName] = useState("");
  const [tplDomain, setTplDomain] = useState("IT");
  const [tplSubDomain, setTplSubDomain] = useState("");
  const [tplLayout, setTplLayout] = useState("skill-matrix");

  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  async function loadData() {
    const [uRes, tRes] = await Promise.all([
      fetch("/api/admin/users"),
      fetch("/api/admin/templates"),
    ]);
    if (uRes.ok) {
      const data = await uRes.json();
      setUsers(data.users || []);
    } else if (uRes.status === 403) {
      setErr("Bạn không có quyền truy cập trang Quản trị Admin.");
    }
    if (tRes.ok) {
      const data = await tRes.json();
      setTemplates(data.templates || []);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setErr("");
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, fullName, password, role }),
    });
    const data = await res.json();
    if (!res.ok) {
      setErr(data.error || "Không thể tạo tài khoản.");
      return;
    }
    setUsername("");
    setFullName("");
    setPassword("");
    setMsg(`Đã tạo tài khoản "${data.user.username}" thành công.`);
    loadData();
  }

  async function toggleUserActive(u: AdminUser) {
    await fetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !u.isActive }),
    });
    loadData();
  }

  async function resetUserPassword(u: AdminUser) {
    const newPassword = await dialog.prompt({
      title: "Đặt lại mật khẩu",
      message: (
        <>
          Mật khẩu mới cho tài khoản <b>@{u.username}</b>.
        </>
      ),
      inputType: "password",
      placeholder: "Tối thiểu 6 ký tự",
      confirmText: "Đặt lại",
      validate: (v) => (v.length >= 6 ? null : "Mật khẩu phải có ít nhất 6 ký tự."),
    });
    if (!newPassword) return;
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newPassword }),
    });
    if (res.ok) setMsg(`Đã đặt lại mật khẩu cho "${u.username}".`);
  }

  async function resetUser2fa(u: AdminUser) {
    const ok = await dialog.confirm({
      title: "Reset 2FA?",
      message: (
        <>
          Tắt xác thực 2 lớp cho <b>@{u.username}</b>. Người dùng sẽ cần thiết lập lại.
        </>
      ),
      confirmText: "Reset 2FA",
      tone: "danger",
    });
    if (!ok) return;
    const res = await fetch(`/api/admin/users/${u.id}/reset-2fa`, { method: "POST" });
    if (res.ok) {
      setMsg(`Đã reset 2FA cho "${u.username}".`);
      loadData();
    }
  }

  async function handleCreateTemplate(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setErr("");
    const res = await fetch("/api/admin/templates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: tplName,
        domain: tplDomain,
        subDomain: tplSubDomain,
        layoutKey: tplLayout,
      }),
    });
    if (res.ok) {
      setTplName("");
      setTplSubDomain("");
      setMsg("Đã thêm template mẫu mới.");
      loadData();
    }
  }

  async function toggleTemplateActive(t: AdminTemplate) {
    await fetch(`/api/admin/templates/${t.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !t.isActive }),
    });
    loadData();
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center gap-2">
        <Shield className="w-6 h-6 text-brand-600" />
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-brand-950">Quản trị Hệ thống (Admin)</h1>
          <p className="text-sm text-slate-500">
            Cấp phát tài khoản user/password, quản lý 2FA và danh mục CV templates theo lĩnh vực.
          </p>
        </div>
      </div>

      {msg && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-sm text-emerald-800">
          {msg}
        </div>
      )}
      {err && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-700">
          {err}
        </div>
      )}

      {/* Create User */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
          <UserPlus className="w-4 h-4 text-brand-600" /> Tạo tài khoản người dùng mới
        </h2>
        <form onSubmit={handleCreateUser} className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <input
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username (vd: nam.nguyen)"
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Họ và tên"
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mật khẩu (>= 6 ký tự)"
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as "USER" | "ADMIN")}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
          >
            <option value="USER">USER</option>
            <option value="ADMIN">ADMIN</option>
          </select>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold cursor-pointer"
          >
            Tạo tài khoản
          </button>
        </form>
      </section>

      {/* Users Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <div className="px-5 py-3.5 border-b border-slate-200 font-bold text-sm text-slate-800">
          Danh sách tài khoản ({users.length})
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Tài khoản</th>
                <th className="px-4 py-3">Vai trò</th>
                <th className="px-4 py-3">2FA</th>
                <th className="px-4 py-3">Số CV</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-900">{u.fullName}</div>
                    <div className="text-xs text-slate-500">@{u.username}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-xs font-semibold">
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs font-semibold ${
                        u.totpEnabled ? "text-emerald-600" : "text-slate-400"
                      }`}
                    >
                      {u.totpEnabled ? "Đã bật" : "Tắt"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{u._count.cvs}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-semibold ${
                        u.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {u.isActive ? "Hoạt động" : "Đã khóa"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-1.5">
                    <button
                      onClick={() => resetUserPassword(u)}
                      title="Đặt lại mật khẩu"
                      className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 text-slate-600 cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                    </button>
                    {u.totpEnabled && (
                      <button
                        onClick={() => resetUser2fa(u)}
                        title="Reset 2FA"
                        className="p-1.5 rounded border border-amber-200 hover:bg-amber-50 text-amber-700 cursor-pointer"
                      >
                        <ShieldOff className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      onClick={() => toggleUserActive(u)}
                      title={u.isActive ? "Khóa tài khoản" : "Mở khóa"}
                      className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 text-slate-600 cursor-pointer"
                    >
                      {u.isActive ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Templates Management */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-slate-900">Quản lý Templates mẫu ({templates.length})</h2>
        <form onSubmit={handleCreateTemplate} className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <input
            type="text"
            required
            value={tplName}
            onChange={(e) => setTplName(e.target.value)}
            placeholder="Tên template mới"
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <select
            value={tplDomain}
            onChange={(e) => setTplDomain(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
          >
            {DOMAIN_OPTIONS.map((d) => (
              <option key={d.value} value={d.value}>
                {d.labelVi}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={tplSubDomain}
            onChange={(e) => setTplSubDomain(e.target.value)}
            placeholder="Chuyên ngành (VD: Cybersecurity)"
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <select
            value={tplLayout}
            onChange={(e) => setTplLayout(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
          >
            {LAYOUT_OPTIONS.map((l) => (
              <option key={l.key} value={l.key}>
                {l.nameVi}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1 px-4 py-2 rounded-lg bg-brand-800 hover:bg-brand-900 text-white text-sm font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Thêm mẫu
          </button>
        </form>

        <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
          {templates.map((t) => (
            <div key={t.id} className="px-4 py-2.5 flex items-center justify-between text-sm">
              <div>
                <span className="font-semibold text-slate-900">{t.name}</span>
                <span className="ml-2 text-xs text-brand-700 bg-brand-50 px-2 py-0.5 rounded">
                  {t.domain}
                </span>
                <span className="ml-2 text-xs text-slate-500">{t.layoutKey}</span>
              </div>
              <button
                onClick={() => toggleTemplateActive(t)}
                className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                  t.isActive
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {t.isActive ? "Đang hiện" : "Đã ẩn"}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
