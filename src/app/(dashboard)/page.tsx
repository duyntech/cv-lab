"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  Sparkles,
  Copy,
  Trash2,
  GitBranch,
  History,
  Search,
  FileText,
} from "lucide-react";
import { DOMAIN_OPTIONS } from "@/lib/cv-schema";
import { useDialog } from "@/components/ui/Dialog";
import { PageHeader } from "@/components/PageHeader";

interface CvItem {
  id: string;
  title: string;
  domain: string;
  defaultLanguage: string;
  updatedAt: string;
  template: { id: string; name: string; layoutKey: string; subDomain: string | null };
  parentCv: { id: string; title: string } | null;
  _count: { versions: number; variants: number };
}

export default function DashboardPage() {
  const router = useRouter();
  const dialog = useDialog();
  const [cvs, setCvs] = useState<CvItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [domain, setDomain] = useState("ALL");
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  async function loadCvs() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (domain !== "ALL") params.set("domain", domain);
      if (query.trim()) params.set("q", query.trim());
      const res = await fetch(`/api/cvs?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setCvs(data.cvs || []);
      }
    } finally {
      setLoading(false);
    }
  }

  // Reload on filter change; debounce while typing in the search box
  useEffect(() => {
    const t = setTimeout(loadCvs, query ? 350 : 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [domain, query]);

  async function handleClone(cv: CvItem) {
    const newTitle = await dialog.prompt({
      title: "Tạo biến thể mới",
      message: (
        <>
          Nhân bản <b>{cv.title}</b> thành một biến thể để tùy chỉnh theo vị trí ứng tuyển.
        </>
      ),
      defaultValue: `${cv.title} (Biến thể)`,
      confirmText: "Tạo biến thể",
      validate: (v) => (v.trim() ? null : "Vui lòng nhập tên biến thể."),
    });
    if (!newTitle) return;
    setBusyId(cv.id);
    try {
      const res = await fetch(`/api/cvs/${cv.id}/clone`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle }),
      });
      if (res.ok) {
        const data = await res.json();
        router.push(`/cvs/${data.cv.id}`);
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(cv: CvItem) {
    const ok = await dialog.confirm({
      title: "Xóa CV?",
      message: (
        <>
          CV <b>{cv.title}</b> và toàn bộ phiên bản sẽ bị xóa vĩnh viễn. Không thể hoàn tác.
        </>
      ),
      confirmText: "Xóa vĩnh viễn",
      tone: "danger",
    });
    if (!ok) return;
    setBusyId(cv.id);
    try {
      const res = await fetch(`/api/cvs/${cv.id}`, { method: "DELETE" });
      if (res.ok) {
        setCvs((prev) => prev.filter((item) => item.id !== cv.id));
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <PageHeader
        title="CV & Biến thể của tôi"
        description="Quản lý các bản CV song ngữ VI/EN, nhân bản biến thể theo vị trí ứng tuyển và theo dõi version."
        icon={<FileText />}
        actions={
          <>
              <Link
                href="/cvs/new-ai"
                className="flex-1 sm:flex-none justify-center inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-brand-500 to-brand-700 hover:from-brand-600 hover:to-brand-800 text-white text-sm font-medium shadow-sm transition"
              >
                <Sparkles className="w-4 h-4" />
                <span>Tạo CV bằng AI</span>
              </Link>
              <Link
                href="/templates"
                className="flex-1 sm:flex-none justify-center inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-brand-200 bg-white text-brand-700 hover:bg-brand-50 hover:border-brand-300 text-sm font-semibold transition"
              >
                <Plus className="w-4 h-4" />
                <span>Từ Template mẫu</span>
              </Link>
          </>
        }
        toolbar={
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:flex-1 sm:min-w-[220px] sm:max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && loadCvs()}
                placeholder="Tìm theo tên CV, lĩnh vực..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-3 px-3 sm:mx-0 sm:px-0 sm:flex-wrap">
              <button
                onClick={() => setDomain("ALL")}
                className={`shrink-0 whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition ${
                  domain === "ALL"
                    ? "bg-brand-600 border border-brand-600 text-white shadow-sm shadow-brand-600/20"
                    : "bg-white border border-slate-200 text-slate-600 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
                }`}
              >
                Tất cả
              </button>
              {DOMAIN_OPTIONS.map((d) => (
                <button
                  key={d.value}
                  onClick={() => setDomain(d.value)}
                  className={`shrink-0 whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition ${
                    domain === d.value
                      ? "bg-brand-600 border border-brand-600 text-white shadow-sm shadow-brand-600/20"
                      : "bg-white border border-slate-200 text-slate-600 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
                  }`}
                >
                  {d.labelVi}
                </button>
              ))}
            </div>
          </div>
        }
      />
      <div className="px-3 sm:px-4 lg:px-5 pt-2 pb-6">
      {loading ? (
        <div className="text-sm text-slate-500 py-12 text-center">Đang tải danh sách CV...</div>
      ) : cvs.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center">
          <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h2 className="text-base font-semibold text-slate-800 mb-1">Chưa có CV nào</h2>
          <p className="text-sm text-slate-500 mb-5">
            Bắt đầu bằng cách chọn một template tập trung kỹ năng theo ngành hoặc nhập tóm tắt kinh nghiệm để AI tự gợi ý.
          </p>
          <div className="flex justify-center gap-3">
            <Link
              href="/cvs/new-ai"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700"
            >
              <Sparkles className="w-4 h-4" /> Tạo mới bằng AI
            </Link>
            <Link
              href="/templates"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50"
            >
              Chọn Template mẫu
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3 sm:gap-4">
          {cvs.map((cv) => (
            <div
              key={cv.id}
              className="group bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:shadow-lg hover:shadow-brand-900/5 hover:border-brand-200 hover:-translate-y-0.5 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="inline-block px-2 py-0.5 rounded bg-brand-50 text-brand-700 text-[11px] font-semibold">
                    {cv.domain}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {new Date(cv.updatedAt).toLocaleDateString("vi-VN")}
                  </span>
                </div>
                <Link
                  href={`/cvs/${cv.id}`}
                  className="text-base font-bold text-slate-900 hover:text-brand-600 block mb-1"
                >
                  {cv.title}
                </Link>
                <div className="text-xs text-slate-500 mb-3">
                  Mẫu: <span className="font-medium text-slate-700">{cv.template.name}</span>
                </div>

                {cv.parentCv && (
                  <div className="flex items-center gap-1 text-[11px] text-brand-600 bg-brand-50 px-2 py-1 rounded mb-3">
                    <GitBranch className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Biến thể từ: {cv.parentCv.title}</span>
                  </div>
                )}

                <div className="flex items-center gap-4 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <History className="w-3.5 h-3.5" /> {cv._count.versions} phiên bản
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <GitBranch className="w-3.5 h-3.5" /> {cv._count.variants} biến thể con
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 mt-5 pt-3 border-t border-slate-100">
                <Link
                  href={`/cvs/${cv.id}`}
                  className="flex-1 text-center py-1.5 px-3 rounded-lg bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-semibold transition"
                >
                  Mở trình biên tập
                </Link>
                <button
                  onClick={() => handleClone(cv)}
                  disabled={busyId === cv.id}
                  title="Tạo biến thể (Clone/Fork)"
                  className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(cv)}
                  disabled={busyId === cv.id}
                  title="Xóa CV"
                  className="p-2 rounded-lg border border-slate-200 text-red-500 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      </div>
    </>
  );
}
