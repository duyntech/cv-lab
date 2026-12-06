"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Sparkles, CheckCircle2, ArrowRight, Settings } from "lucide-react";
import { DOMAIN_OPTIONS, type CvContent } from "@/lib/cv-schema";
import { CvPreview } from "@/components/cv-templates/CvPreview";

interface GeneratedDraft {
  recommendedTemplate: {
    id: string;
    name: string;
    domain: string;
    subDomain: string | null;
    layoutKey: string;
  };
  suggestedTitle: string;
  detectedDomain: string;
  reasoningVi: string;
  contentVi: CvContent;
  contentEn: CvContent;
  providerUsed: string;
  modelUsed: string;
}

export default function NewAiCvPage() {
  const router = useRouter();
  const [careerSummary, setCareerSummary] = useState("");
  const [targetDomain, setTargetDomain] = useState("");
  const [provider, setProvider] = useState<"GEMINI" | "OPENAI" | "ANTHROPIC" | "CUSTOM">("GEMINI");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState<GeneratedDraft | null>(null);
  const [previewLang, setPreviewLang] = useState<"vi" | "en">("vi");
  const [title, setTitle] = useState("");

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/ai/generate-cv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          careerSummary,
          targetDomain: targetDomain || undefined,
          provider,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể tạo gợi ý CV bằng AI.");
        return;
      }
      setDraft(data);
      setTitle(data.suggestedTitle);
    } catch {
      setError("Lỗi kết nối khi gọi AI.");
    } finally {
      setLoading(false);
    }
  }

  async function handleAcceptAndCreate() {
    if (!draft) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/cvs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateId: draft.recommendedTemplate.id,
          title: title || draft.suggestedTitle,
          domain: draft.detectedDomain,
          defaultLanguage: "vi",
          initialContentVi: draft.contentVi,
          initialContentEn: draft.contentEn,
          note: `Khởi tạo bằng AI (${draft.providerUsed}/${draft.modelUsed})`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể lưu CV mới.");
        return;
      }
      router.push(`/cvs/${data.cv.id}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-brand-950 flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-brand-600" />
          Tạo CV mới bằng AI & Gợi ý Template
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Nhập tóm tắt quá trình và kinh nghiệm làm việc của bạn. AI sẽ tự động phân tích kỹ năng, chọn template phù hợp nhất và dựng sẵn bản song ngữ VI/EN.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700 flex items-center justify-between gap-3">
          <span>{error}</span>
          <Link
            href="/settings"
            className="inline-flex items-center gap-1 text-xs font-semibold underline shrink-0"
          >
            <Settings className="w-3.5 h-3.5" /> Cấu hình AI Key
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleGenerate}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4"
        >
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1">
              Tóm tắt quá trình & Kinh nghiệm làm việc *
            </label>
            <textarea
              required
              rows={10}
              value={careerSummary}
              onChange={(e) => setCareerSummary(e.target.value)}
              placeholder="Ví dụ: Tôi là Nguyễn Văn A, 4 năm kinh nghiệm Kế toán tổng hợp tại công ty thương mại. Thành thạo MISA, Excel Pivot/Power Query, lập báo cáo tài chính VAS, quyết toán thuế GTGT/TNDN. Trước đó làm Kế toán công nợ 2 năm tại công ty ABC. Tốt nghiệp ĐH Kinh tế TP.HCM..."
              className="w-full p-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Lĩnh vực mục tiêu (tùy chọn)
              </label>
              <select
                value={targetDomain}
                onChange={(e) => setTargetDomain(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              >
                <option value="">Tự động nhận diện</option>
                {DOMAIN_OPTIONS.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.labelVi}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nhà cung cấp AI
              </label>
              <select
                value={provider}
                onChange={(e) =>
                  setProvider(e.target.value as "GEMINI" | "OPENAI" | "ANTHROPIC" | "CUSTOM")
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              >
                <option value="GEMINI">Google Gemini (Mặc định)</option>
                <option value="OPENAI">OpenAI</option>
                <option value="ANTHROPIC">Anthropic Claude</option>
                <option value="CUSTOM">Custom (OpenAI-compatible)</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-r from-brand-500 to-brand-700 hover:from-brand-600 hover:to-brand-800 text-white text-sm font-semibold flex items-center justify-center gap-2 transition disabled:opacity-50 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>{loading ? "AI đang phân tích & dựng CV song ngữ..." : "Phân tích & Gợi ý Template"}</span>
          </button>
        </form>

        <div className="lg:col-span-7">
          {!draft ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-xl p-12 text-center text-slate-400">
              <Sparkles className="w-10 h-10 mx-auto mb-3 text-slate-300" />
              <p className="text-sm font-medium text-slate-600">
                Kết quả template gợi ý & bản xem trước song ngữ sẽ hiển thị tại đây.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 text-emerald-800 font-bold text-sm">
                      <CheckCircle2 className="w-4 h-4" />
                      Template gợi ý: {draft.recommendedTemplate.name}
                    </div>
                    <p className="text-xs text-emerald-700 mt-1">{draft.reasoningVi}</p>
                    <p className="text-[11px] text-emerald-600 mt-1">
                      AI: {draft.providerUsed} ({draft.modelUsed})
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="flex-1 min-w-[200px] px-3 py-1.5 text-sm bg-white border border-emerald-300 rounded-lg"
                    placeholder="Tên CV mới"
                  />
                  <button
                    onClick={handleAcceptAndCreate}
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    <span>{saving ? "Đang lưu..." : "Lưu & Mở trình biên tập"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600 uppercase">
                  Xem trước bản nháp AI tạo
                </span>
                <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
                  <button
                    onClick={() => setPreviewLang("vi")}
                    className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                      previewLang === "vi" ? "bg-brand-600 text-white" : "text-slate-600"
                    }`}
                  >
                    Tiếng Việt (VI)
                  </button>
                  <button
                    onClick={() => setPreviewLang("en")}
                    className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                      previewLang === "en" ? "bg-brand-600 text-white" : "text-slate-600"
                    }`}
                  >
                    English (EN)
                  </button>
                </div>
              </div>

              <CvPreview
                content={previewLang === "vi" ? draft.contentVi : draft.contentEn}
                language={previewLang}
                layoutKey={draft.recommendedTemplate.layoutKey}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
