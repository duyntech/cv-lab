"use client";

import { useEffect, useState } from "react";
import { Target, CheckCircle2, XCircle, Lightbulb, Wand2, GitBranch, Loader2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import type { CvContent } from "@/lib/cv-schema";

export interface JdMatchResult {
  matchScore: number;
  detectedJobTitle: string;
  detectedCompany: string;
  verdict: string;
  matchedSkills: string[];
  missingKeywords: string[];
  suggestions: string[];
  tailoredJobTitle: string;
  tailoredSummary: string;
  prioritizedSkillGroups: CvContent["skillGroups"];
}

export interface JdPatch {
  jobTitle?: string;
  summary?: string;
  skillGroups?: CvContent["skillGroups"];
}

interface JdMatchModalProps {
  open: boolean;
  onClose: () => void;
  content: CvContent;
  language: "vi" | "en";
  domain: string;
  provider: string;
  /** localStorage key to remember the last JD per CV */
  storageKey: string;
  disabled?: boolean;
  onApply: (patch: JdPatch) => void;
  onCreateVariant: (patch: JdPatch, variantTitle: string) => void;
}

function scoreTone(score: number) {
  if (score >= 75) return { ring: "stroke-emerald-500", text: "text-emerald-600", label: "Rất phù hợp" };
  if (score >= 55) return { ring: "stroke-brand-500", text: "text-brand-600", label: "Khá phù hợp" };
  if (score >= 35) return { ring: "stroke-amber-500", text: "text-amber-600", label: "Cần điều chỉnh" };
  return { ring: "stroke-red-500", text: "text-red-600", label: "Ít phù hợp" };
}

export function JdMatchModal({
  open,
  onClose,
  content,
  language,
  domain,
  provider,
  storageKey,
  disabled,
  onApply,
  onCreateVariant,
}: JdMatchModalProps) {
  const [jd, setJd] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<JdMatchResult | null>(null);
  const [pick, setPick] = useState({ jobTitle: true, summary: true, skills: true });

  useEffect(() => {
    if (open) setJd((cur) => cur || localStorage.getItem(storageKey) || "");
  }, [open, storageKey]);

  async function analyze() {
    const text = jd.trim();
    if (text.length < 50) {
      setError("Vui lòng dán mô tả công việc đầy đủ hơn (tối thiểu 50 ký tự).");
      return;
    }
    localStorage.setItem(storageKey, text);
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/ai/match-jd", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, language, domain, jobDescription: text, provider }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Phân tích thất bại.");
        return;
      }
      setResult(data.result);
      setPick({
        jobTitle: !!data.result.tailoredJobTitle,
        summary: !!data.result.tailoredSummary,
        skills: data.result.prioritizedSkillGroups.length > 0,
      });
    } catch {
      setError("Không thể kết nối máy chủ.");
    } finally {
      setLoading(false);
    }
  }

  function buildPatch(): JdPatch {
    if (!result) return {};
    return {
      ...(pick.jobTitle && result.tailoredJobTitle ? { jobTitle: result.tailoredJobTitle } : {}),
      ...(pick.summary && result.tailoredSummary ? { summary: result.tailoredSummary } : {}),
      ...(pick.skills && result.prioritizedSkillGroups.length ? { skillGroups: result.prioritizedSkillGroups } : {}),
    };
  }

  const patch = buildPatch();
  const hasPatch = Object.keys(patch).length > 0;
  const variantTitle = result
    ? [result.detectedJobTitle || "Theo JD", result.detectedCompany].filter(Boolean).join(" @ ")
    : "";

  const tone = result ? scoreTone(result.matchScore) : null;
  const C = 2 * Math.PI * 26;

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      icon={<Target className="w-5 h-5" />}
      title="Đối chiếu CV với mô tả công việc (JD)"
      footer={
        result ? (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-2">
            <button
              disabled={!hasPatch || disabled}
              onClick={() => onApply(patch)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-brand-300 bg-white text-brand-700 text-sm font-semibold hover:bg-brand-50 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Wand2 className="w-4 h-4" /> Áp dụng vào CV này
            </button>
            <button
              disabled={!hasPatch || disabled}
              onClick={() => onCreateVariant(patch, variantTitle)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <GitBranch className="w-4 h-4" /> Tạo biến thể cho JD này
            </button>
          </div>
        ) : undefined
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Input */}
        <div className="lg:col-span-2 space-y-3">
          <label className="block text-sm font-semibold text-slate-800">
            Dán mô tả công việc
            <span className="block text-xs font-normal text-slate-500">
              AI sẽ chấm độ phù hợp với CV ({language.toUpperCase()}) và gợi ý chỉnh sửa trung thực,
              không bịa kinh nghiệm.
            </span>
          </label>
          <textarea
            value={jd}
            onChange={(e) => setJd(e.target.value)}
            rows={12}
            placeholder={"VD:\nSenior Backend Engineer\n- 5+ năm kinh nghiệm Node.js / Go\n- Kinh nghiệm với PostgreSQL, Redis, Kafka\n- ..."}
            className="w-full p-3 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 resize-y"
          />
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>{jd.trim().length.toLocaleString("vi-VN")} / 15.000 ký tự</span>
            {jd && (
              <button onClick={() => setJd("")} className="hover:text-slate-600 cursor-pointer">
                Xóa nội dung
              </button>
            )}
          </div>
          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">{error}</div>
          )}
          <button
            onClick={analyze}
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-gradient-to-r from-brand-500 to-brand-700 hover:from-brand-600 hover:to-brand-800 text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Target className="w-4 h-4" />}
            {loading ? "AI đang phân tích..." : result ? "Phân tích lại" : "Phân tích độ phù hợp"}
          </button>
        </div>

        {/* Result */}
        <div className="lg:col-span-3">
          {!result ? (
            <div className="h-full min-h-[200px] rounded-xl border border-dashed border-slate-300 flex flex-col items-center justify-center text-center p-6 text-sm text-slate-500">
              <Target className="w-10 h-10 text-brand-200 mb-2" />
              Kết quả phân tích sẽ hiển thị ở đây.
            </div>
          ) : (
            <div className="space-y-4 text-sm">
              <div className="flex items-center gap-4 p-4 rounded-xl bg-brand-50 border border-brand-100">
                <svg width="64" height="64" viewBox="0 0 64 64" className="shrink-0 -rotate-90">
                  <circle cx="32" cy="32" r="26" className="stroke-brand-100" strokeWidth="7" fill="none" />
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    className={tone!.ring}
                    strokeWidth="7"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={C}
                    strokeDashoffset={C * (1 - result.matchScore / 100)}
                  />
                  <text
                    x="32"
                    y="32"
                    transform="rotate(90 32 32)"
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="fill-slate-900 text-[15px] font-bold"
                  >
                    {result.matchScore}
                  </text>
                </svg>
                <div className="min-w-0">
                  <div className={`text-xs font-bold uppercase tracking-wide ${tone!.text}`}>{tone!.label}</div>
                  {(result.detectedJobTitle || result.detectedCompany) && (
                    <div className="font-semibold text-slate-900 truncate">
                      {result.detectedJobTitle}
                      {result.detectedCompany && <span className="text-slate-500"> @ {result.detectedCompany}</span>}
                    </div>
                  )}
                  <p className="text-slate-600 text-xs mt-0.5">{result.verdict}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <ChipList
                  title="Đã đáp ứng"
                  icon={<CheckCircle2 className="w-3.5 h-3.5" />}
                  items={result.matchedSkills}
                  tone="good"
                />
                <ChipList
                  title="Còn thiếu so với JD"
                  icon={<XCircle className="w-3.5 h-3.5" />}
                  items={result.missingKeywords}
                  tone="bad"
                />
              </div>

              {result.suggestions.length > 0 && (
                <div>
                  <div className="font-bold text-slate-800 mb-1 flex items-center gap-1 text-xs">
                    <Lightbulb className="w-3.5 h-3.5 text-amber-500" /> Gợi ý điều chỉnh
                  </div>
                  <ul className="list-disc pl-5 space-y-0.5 text-slate-700 text-xs">
                    {result.suggestions.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="rounded-xl border border-slate-200 divide-y divide-slate-100">
                <div className="px-3 py-2 text-xs font-bold text-slate-700 bg-slate-50 rounded-t-xl">
                  Nội dung đề xuất (chọn phần muốn áp dụng)
                </div>
                {result.tailoredJobTitle && (
                  <PickRow
                    checked={pick.jobTitle}
                    onChange={(v) => setPick((p) => ({ ...p, jobTitle: v }))}
                    label="Chức danh"
                  >
                    <span className="font-semibold">{result.tailoredJobTitle}</span>
                  </PickRow>
                )}
                {result.tailoredSummary && (
                  <PickRow
                    checked={pick.summary}
                    onChange={(v) => setPick((p) => ({ ...p, summary: v }))}
                    label="Tóm tắt chuyên môn"
                  >
                    {result.tailoredSummary}
                  </PickRow>
                )}
                {result.prioritizedSkillGroups.length > 0 && (
                  <PickRow
                    checked={pick.skills}
                    onChange={(v) => setPick((p) => ({ ...p, skills: v }))}
                    label="Sắp xếp lại kỹ năng (ưu tiên theo JD)"
                  >
                    <div className="space-y-0.5">
                      {result.prioritizedSkillGroups.map((g, i) => (
                        <div key={i}>
                          <b>{g.category}:</b> {g.items.join(", ")}
                        </div>
                      ))}
                    </div>
                  </PickRow>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}

function ChipList({
  title,
  icon,
  items,
  tone,
}: {
  title: string;
  icon: React.ReactNode;
  items: string[];
  tone: "good" | "bad";
}) {
  const head = tone === "good" ? "text-emerald-700" : "text-red-700";
  const chip = tone === "good" ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-red-50 text-red-800 border-red-200";
  return (
    <div>
      <div className={`font-bold mb-1 flex items-center gap-1 text-xs ${head}`}>
        {icon} {title} ({items.length})
      </div>
      {items.length === 0 ? (
        <div className="text-xs text-slate-400">—</div>
      ) : (
        <div className="flex flex-wrap gap-1">
          {items.map((s, i) => (
            <span key={i} className={`px-2 py-0.5 rounded-full border text-[11px] ${chip}`}>
              {s}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function PickRow({
  checked,
  onChange,
  label,
  children,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex gap-2.5 px-3 py-2.5 cursor-pointer hover:bg-slate-50">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 w-4 h-4 accent-brand-600 shrink-0"
      />
      <div className="min-w-0 text-xs text-slate-700">
        <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-0.5">{label}</div>
        {children}
      </div>
    </label>
  );
}
