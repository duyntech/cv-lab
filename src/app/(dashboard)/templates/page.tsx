"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LayoutTemplate, Plus, Sparkles } from "lucide-react";
import Link from "next/link";
import { DOMAIN_OPTIONS, LAYOUT_OPTIONS } from "@/lib/cv-schema";
import { useDialog } from "@/components/ui/Dialog";
import { PageHeader } from "@/components/PageHeader";

interface TemplateItem {
  id: string;
  slug: string;
  name: string;
  domain: string;
  subDomain: string | null;
  layoutKey: string;
  descriptionVi: string;
  descriptionEn: string;
}

export default function TemplatesPage() {
  const router = useRouter();
  const dialog = useDialog();
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [domain, setDomain] = useState("ALL");
  const [creatingId, setCreatingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await fetch(`/api/templates?domain=${domain}`);
        if (res.ok) {
          const data = await res.json();
          setTemplates(data.templates || []);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [domain]);

  async function handleUseTemplate(tpl: TemplateItem) {
    const title = await dialog.prompt({
      title: "Tạo CV mới từ mẫu",
      message: (
        <>
          Mẫu: <b>{tpl.name}</b>
        </>
      ),
      defaultValue: `CV ${tpl.subDomain || tpl.name}`,
      placeholder: "Đặt tên cho CV mới của bạn",
      confirmText: "Tạo CV",
      validate: (v) => (v.trim() ? null : "Vui lòng nhập tên CV."),
    });
    if (!title) return;
    setCreatingId(tpl.id);
    try {
      const res = await fetch("/api/cvs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateId: tpl.id,
          title,
          domain: tpl.domain,
          defaultLanguage: "vi",
        }),
      });
      if (res.ok) {
        const data = await res.json();
        router.push(`/cvs/${data.cv.id}`);
      }
    } finally {
      setCreatingId(null);
    }
  }

  return (
    <>
      <PageHeader
        title="Thư viện CV Templates theo Lĩnh vực"
        description="Các mẫu tối giản, chuẩn ATS, tập trung vào nhóm kỹ năng cốt lõi và hỗ trợ song ngữ VI/EN sẵn."
        icon={<LayoutTemplate />}
        actions={
          <Link
            href="/cvs/new-ai"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium"
          >
            <Sparkles className="w-4 h-4" />
            <span>Để AI tự chọn mẫu từ kinh nghiệm</span>
          </Link>
        }
        toolbar={
          <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
            <button
              onClick={() => setDomain("ALL")}
              className={`shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
                domain === "ALL"
                  ? "bg-brand-600 border border-brand-600 text-white shadow-sm shadow-brand-600/20"
                  : "bg-white border border-slate-200 text-slate-600 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
              }`}
            >
              Tất cả lĩnh vực
            </button>
            {DOMAIN_OPTIONS.map((d) => (
              <button
                key={d.value}
                onClick={() => setDomain(d.value)}
                className={`shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
                  domain === d.value
                    ? "bg-brand-600 border border-brand-600 text-white shadow-sm shadow-brand-600/20"
                    : "bg-white border border-slate-200 text-slate-600 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
                }`}
              >
                {d.labelVi}
              </button>
            ))}
          </div>
        }
      />
      <div className="px-4 sm:px-6 lg:px-8 pt-3 pb-8 max-w-6xl mx-auto">
      {loading ? (
        <div className="text-sm text-slate-500 py-10 text-center">Đang tải thư viện mẫu...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          {templates.map((tpl) => {
            const layoutMeta = LAYOUT_OPTIONS.find((l) => l.key === tpl.layoutKey);
            return (
              <div
                key={tpl.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between shadow-xs hover:shadow-lg hover:shadow-brand-900/5 hover:border-brand-200 hover:-translate-y-0.5 transition"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="px-2 py-0.5 rounded bg-brand-50 text-brand-700 text-[11px] font-semibold">
                      {tpl.domain}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                      <LayoutTemplate className="w-3.5 h-3.5" />
                      {layoutMeta?.nameVi || tpl.layoutKey}
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-slate-900 mb-1">{tpl.name}</h2>
                  {tpl.subDomain && (
                    <div className="text-xs font-medium text-brand-700 mb-2">{tpl.subDomain}</div>
                  )}
                  <p className="text-xs text-slate-600 leading-relaxed mb-4">
                    {tpl.descriptionVi}
                  </p>
                </div>

                <button
                  onClick={() => handleUseTemplate(tpl)}
                  disabled={creatingId === tpl.id}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-brand-600 hover:bg-brand-700 text-white shadow-sm shadow-brand-600/20 text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{creatingId === tpl.id ? "Đang tạo..." : "Sử dụng mẫu này"}</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
      </div>
    </>
  );
}
