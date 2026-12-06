"use client";

import { useEffect, useRef, useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Save,
  History,
  GitBranch,
  Download,
  Languages,
  Sparkles,
  Plus,
  Trash2,
  RotateCcw,
  CheckCircle2,
  ArrowLeft,
  Wand2,
  PencilLine,
  GitCompare,
  ChevronUp,
  ChevronDown,
  FileText,
  ExternalLink,
  Target,
  Eye,
} from "lucide-react";
import { parseCvContent, LAYOUT_OPTIONS, type CvContent } from "@/lib/cv-schema";
import { Select } from "@/components/ui/Select";
import { AI_PROVIDER_OPTIONS } from "@/lib/ai/provider-options";
import { CvPreview } from "@/components/cv-templates/CvPreview";
import { useDialog } from "@/components/ui/Dialog";
import { VersionCompare } from "@/components/VersionCompare";
import { Modal } from "@/components/ui/Modal";
import { JdMatchModal, type JdPatch } from "@/components/JdMatchModal";

interface VersionItem {
  id: string;
  versionNumber: number;
  label: string;
  note: string | null;
  contentVi: string;
  contentEn: string;
  createdAt: string;
}

interface TemplateOption {
  id: string;
  name: string;
  domain: string;
  layoutKey: string;
}

interface AiReviewResult {
  overallScore: number;
  atsScore: number;
  skillsScore: number;
  impactScore: number;
  summaryVerdict: string;
  strengths: string[];
  improvements: string[];
  missingSkills: string[];
}

export default function CvEditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const dialog = useDialog();

  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [domain, setDomain] = useState("IT");
  const [templateId, setTemplateId] = useState("");
  const [layoutKey, setLayoutKey] = useState("skill-matrix");
  const [templates, setTemplates] = useState<TemplateOption[]>([]);

  const [versions, setVersions] = useState<VersionItem[]>([]);
  const [currentVersionId, setCurrentVersionId] = useState<string | null>(null);
  const [lang, setLang] = useState<"vi" | "en">("vi");
  const [contentVi, setContentVi] = useState<CvContent>(() => parseCvContent({}));
  const [contentEn, setContentEn] = useState<CvContent>(() => parseCvContent({}));

  const [aiProvider, setAiProvider] = useState<"GEMINI" | "OPENAI" | "ANTHROPIC" | "CUSTOM">("GEMINI");
  const [review, setReview] = useState<AiReviewResult | null>(null);
  const [activeDrawer, setActiveDrawer] = useState<"none" | "versions" | "review">("none");
  const [compareBaseId, setCompareBaseId] = useState<string | null>(null);
  const [pdfPreview, setPdfPreview] = useState<{ url: string; lang: "vi" | "en" } | null>(null);
  const [jdOpen, setJdOpen] = useState(false);

  const [busy, setBusy] = useState<string>("");
  const [toast, setToast] = useState<string>("");
  const [error, setError] = useState<string>("");

  // Mobile: show either the form or the live preview
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");

  // Unsaved-changes tracking
  const [savedSnapshot, setSavedSnapshot] = useState<string>("");
  const currentSnapshot = JSON.stringify({ title, templateId, contentVi, contentEn });
  const isDirty = !loading && savedSnapshot !== "" && currentSnapshot !== savedSnapshot;
  const [saving, setSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [autoSave, setAutoSave] = useState(true);

  useEffect(() => {
    setAutoSave(localStorage.getItem("cvlab:autosave") !== "0");
  }, []);

  function toggleAutoSave() {
    setAutoSave((v) => {
      localStorage.setItem("cvlab:autosave", v ? "0" : "1");
      return !v;
    });
  }

  const currentContent = lang === "vi" ? contentVi : contentEn;
  const setCurrentContent = (updater: (prev: CvContent) => CvContent) => {
    if (lang === "vi") {
      setContentVi(updater);
    } else {
      setContentEn(updater);
    }
  };

  type ListKey = "skillGroups" | "experiences" | "projects" | "education" | "certifications" | "languages";

  function moveItem(key: ListKey, idx: number, dir: -1 | 1) {
    setCurrentContent((p) => {
      const arr = [...p[key]] as unknown[];
      const j = idx + dir;
      if (j < 0 || j >= arr.length) return p;
      [arr[idx], arr[j]] = [arr[j], arr[idx]];
      return { ...p, [key]: arr } as CvContent;
    });
  }

  function removeItem(key: ListKey, idx: number) {
    setCurrentContent((p) => ({ ...p, [key]: (p[key] as unknown[]).filter((_, i) => i !== idx) }) as CvContent);
  }

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  }

  async function loadCv() {
    setLoading(true);
    try {
      const [cvRes, tplRes] = await Promise.all([
        fetch(`/api/cvs/${id}`),
        fetch("/api/templates"),
      ]);
      if (!cvRes.ok) {
        setError("Không tìm thấy CV.");
        return;
      }
      const { cv } = await cvRes.json();
      setTitle(cv.title);
      setDomain(cv.domain);
      setTemplateId(cv.templateId);
      setLayoutKey(cv.template.layoutKey);
      setVersions(cv.versions || []);
      setCurrentVersionId(cv.currentVersionId);
      setLang(cv.defaultLanguage === "en" ? "en" : "vi");

      const activeVer =
        cv.versions.find((v: VersionItem) => v.id === cv.currentVersionId) || cv.versions[0];
      const loadedVi = parseCvContent(activeVer?.contentVi ?? {});
      const loadedEn = parseCvContent(activeVer?.contentEn ?? {});
      if (activeVer) {
        setContentVi(loadedVi);
        setContentEn(loadedEn);
      }
      setSavedSnapshot(
        JSON.stringify({
          title: cv.title,
          templateId: cv.templateId,
          contentVi: activeVer ? loadedVi : contentVi,
          contentEn: activeVer ? loadedEn : contentEn,
        })
      );

      if (tplRes.ok) {
        const tplData = await tplRes.json();
        setTemplates(tplData.templates || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCv();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Ctrl/Cmd + S to save (always calls the latest handler via ref)
  const saveRef = useRef<() => void>(() => {});
  saveRef.current = () => {
    if (!busy) handleSaveDraft();
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Autosave: 2.5s after the last edit, when nothing else is running
  const autoSaveRef = useRef<() => void>(() => {});
  autoSaveRef.current = () => {
    if (!busy && !saving) handleSaveDraft({ silent: true });
  };
  useEffect(() => {
    if (!autoSave || !isDirty || busy || saving || error) return;
    const t = setTimeout(() => autoSaveRef.current(), 2500);
    return () => clearTimeout(t);
  }, [autoSave, isDirty, currentSnapshot, busy, saving, error]);

  // Warn before closing/reloading the tab with unsaved changes
  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  async function confirmLeave(e: React.MouseEvent) {
    if (!isDirty) return;
    e.preventDefault();
    const ok = await dialog.confirm({
      title: "Rời trang khi chưa lưu?",
      message: "Bạn có thay đổi chưa được lưu. Nếu rời đi, các thay đổi này sẽ mất.",
      confirmText: "Rời trang",
      cancelText: "Ở lại",
      tone: "danger",
    });
    if (ok) router.push("/");
  }

  /**
   * silent = autosave / pre-export save: no toast and does not touch `busy`
   * (so it never re-enables buttons in the middle of another action).
   */
  async function handleSaveDraft(opts: { silent?: boolean } = {}) {
    const { silent = false } = opts;
    const snapshotAtSave = currentSnapshot;
    if (snapshotAtSave === savedSnapshot && silent) return true;
    if (!silent) setBusy("save");
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/cvs/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          templateId,
          defaultLanguage: lang,
          contentVi,
          contentEn,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Lưu thất bại.");
        return false;
      }
      setSavedSnapshot(snapshotAtSave);
      setLastSavedAt(new Date());
      if (!silent) showToast("Đã lưu thay đổi vào phiên bản hiện tại.");
      return true;
    } catch {
      setError("Không thể kết nối máy chủ để lưu.");
      return false;
    } finally {
      setSaving(false);
      if (!silent) setBusy("");
    }
  }

  async function handleCreateVersion() {
    const note = await dialog.prompt({
      title: "Lưu mốc phiên bản mới",
      message: "Ghi chú ngắn để dễ nhận biết phiên bản này sau này.",
      defaultValue: "Cập nhật kỹ năng & kinh nghiệm",
      confirmText: "Lưu mốc",
    });
    if (note === null) return;
    setBusy("version");
    setError("");
    try {
      const res = await fetch(`/api/cvs/${id}/versions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note, contentVi, contentEn }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể tạo version mới.");
        return;
      }
      showToast(`Đã lưu mốc phiên bản ${data.version.label}.`);
      loadCv();
    } finally {
      setBusy("");
    }
  }

  async function handleRestoreVersion(ver: VersionItem) {
    const ok = await dialog.confirm({
      title: `Khôi phục ${ver.label}?`,
      message: "Nội dung hiện tại sẽ được thay bằng nội dung của phiên bản này.",
      confirmText: "Khôi phục",
    });
    if (!ok) return;
    setBusy("restore");
    try {
      const res = await fetch(`/api/cvs/${id}/versions/${ver.id}/restore`, {
        method: "POST",
      });
      if (res.ok) {
        showToast(`Đã khôi phục từ ${ver.label}.`);
        loadCv();
      }
    } finally {
      setBusy("");
    }
  }

  async function handleForkVariant() {
    const newTitle = await dialog.prompt({
      title: "Tạo biến thể mới",
      message: "CV hiện tại sẽ được lưu rồi nhân bản thành một biến thể mới.",
      defaultValue: `${title} (Biến thể)`,
      confirmText: "Tạo biến thể",
      validate: (v) => (v.trim() ? null : "Vui lòng nhập tên biến thể."),
    });
    if (!newTitle) return;
    setBusy("fork");
    try {
      if (!(await handleSaveDraft({ silent: true }))) return;
      const res = await fetch(`/api/cvs/${id}/clone`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle }),
      });
      if (res.ok) {
        const data = await res.json();
        router.push(`/cvs/${data.cv.id}`);
      }
    } finally {
      setBusy("");
    }
  }

  function applyPatchTo(c: CvContent, patch: JdPatch): CvContent {
    return {
      ...c,
      personalInfo: patch.jobTitle ? { ...c.personalInfo, jobTitle: patch.jobTitle } : c.personalInfo,
      summary: patch.summary ?? c.summary,
      skillGroups: patch.skillGroups ?? c.skillGroups,
    };
  }

  function handleApplyJdPatch(patch: JdPatch) {
    setCurrentContent((p) => applyPatchTo(p, patch));
    setJdOpen(false);
    showToast(`Đã áp dụng gợi ý theo JD vào bản ${lang.toUpperCase()}. Bạn có thể xem so sánh trong Versions.`);
  }

  async function handleCreateJdVariant(patch: JdPatch, suggestedTitle: string) {
    const newTitle = await dialog.prompt({
      title: "Tạo biến thể theo JD",
      message: `Bản sao của CV này sẽ được tạo, áp dụng các gợi ý vào bản ${lang.toUpperCase()}. CV gốc giữ nguyên.`,
      defaultValue: `${title} — ${suggestedTitle}`,
      confirmText: "Tạo biến thể",
      validate: (v) => (v.trim() ? null : "Vui lòng nhập tên biến thể."),
    });
    if (!newTitle) return;
    setBusy("fork");
    setError("");
    try {
      if (!(await handleSaveDraft({ silent: true }))) return;
      const res = await fetch(`/api/cvs/${id}/clone`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể tạo biến thể.");
        return;
      }
      const newId = data.cv.id as string;
      const patchRes = await fetch(`/api/cvs/${newId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          lang === "vi"
            ? { contentVi: applyPatchTo(contentVi, patch), defaultLanguage: lang }
            : { contentEn: applyPatchTo(contentEn, patch), defaultLanguage: lang }
        ),
      });
      if (!patchRes.ok) {
        setError("Đã tạo biến thể nhưng chưa áp dụng được gợi ý. Hãy mở biến thể và chỉnh tay.");
      }
      setJdOpen(false);
      router.push(`/cvs/${newId}`);
    } finally {
      setBusy("");
    }
  }

  async function handleTranslate() {
    const from = lang;
    const to = lang === "vi" ? "en" : "vi";
    setBusy("translate");
    setError("");
    try {
      const res = await fetch("/api/ai/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: currentContent,
          from,
          to,
          provider: aiProvider,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Dịch AI thất bại.");
        return;
      }
      if (to === "en") {
        setContentEn(data.translated);
      } else {
        setContentVi(data.translated);
      }
      setLang(to);
      showToast(`Đã dịch ${from.toUpperCase()} → ${to.toUpperCase()} bằng ${data.providerUsed}. Hãy bấm Lưu!`);
    } finally {
      setBusy("");
    }
  }

  async function handleAiReview() {
    setBusy("review");
    setError("");
    setActiveDrawer("review");
    setMobileView("preview");
    try {
      const res = await fetch("/api/ai/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cvVersionId: currentVersionId || undefined,
          content: currentContent,
          language: lang,
          domain,
          provider: aiProvider,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Đánh giá AI thất bại.");
        return;
      }
      setReview(data.review);
    } finally {
      setBusy("");
    }
  }

  async function handleAiRewriteSummary() {
    if (!currentContent.summary.trim()) return;
    setBusy("rewrite");
    setError("");
    try {
      const res = await fetch("/api/ai/rewrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: currentContent.summary,
          section: "summary",
          language: lang,
          domain,
          provider: aiProvider,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Viết lại AI thất bại.");
        return;
      }
      setCurrentContent((prev) => ({ ...prev, summary: data.rewritten }));
      showToast("AI đã tối ưu phần Tóm tắt chuyên môn.");
    } finally {
      setBusy("");
    }
  }

  /** Saves pending edits, then asks the server to render the file. */
  async function fetchExportBlob(format: "pdf" | "docx"): Promise<Blob | null> {
    if (!(await handleSaveDraft({ silent: true }))) return null;
    const res = await fetch(`/api/cvs/${id}/export/${format}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ language: lang, versionId: currentVersionId || undefined }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || `Xuất ${format.toUpperCase()} thất bại.`);
      return null;
    }
    return res.blob();
  }

  function exportFileName(format: "pdf" | "docx") {
    return `${title.replace(/\s+/g, "_")}_${lang.toUpperCase()}.${format}`;
  }

  function downloadBlobUrl(url: string, format: "pdf" | "docx") {
    const a = document.createElement("a");
    a.href = url;
    a.download = exportFileName(format);
    a.click();
  }

  async function handleExport(format: "pdf" | "docx") {
    setBusy(`export-${format}`);
    setError("");
    try {
      const blob = await fetchExportBlob(format);
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      downloadBlobUrl(url, format);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast(`Đã xuất file ${format.toUpperCase()} (${lang.toUpperCase()}) thành công!`);
    } finally {
      setBusy("");
    }
  }

  async function handlePreviewPdf() {
    setBusy("preview-pdf");
    setError("");
    try {
      const blob = await fetchExportBlob("pdf");
      if (!blob) return;
      setPdfPreview((prev) => {
        if (prev) URL.revokeObjectURL(prev.url);
        return { url: URL.createObjectURL(blob), lang };
      });
    } finally {
      setBusy("");
    }
  }

  function closePdfPreview() {
    setPdfPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev.url);
      return null;
    });
  }

  if (loading) {
    return (
      <div className="p-8 flex items-center gap-3 text-sm text-slate-500">
        <span className="w-4 h-4 rounded-full border-2 border-brand-200 border-t-brand-600 animate-spin" />
        Đang tải trình biên tập CV...
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100dvh-3.5rem)] lg:h-dvh overflow-hidden">
      {/* Top Action Toolbar */}
      <header className="bg-white border-b border-slate-200 shrink-0">
        {/* Row 1: identity + primary actions */}
        <div className="flex items-center gap-2 px-3 sm:px-4 pt-2.5 pb-2">
          <Link
            href="/"
            onClick={confirmLeave}
            title="Quay lại danh sách CV"
            className="p-1.5 rounded-lg hover:bg-brand-50 text-slate-600 hover:text-brand-700 shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            aria-label="Tên CV"
            className="flex-1 min-w-0 font-bold text-sm sm:text-base text-brand-950 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-brand-500 focus:outline-none px-1 py-0.5 truncate"
          />
          <button
            type="button"
            onClick={toggleAutoSave}
            title={autoSave ? "Tự động lưu: BẬT (bấm để tắt)" : "Tự động lưu: TẮT (bấm để bật)"}
            className={`hidden sm:inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium shrink-0 cursor-pointer hover:bg-slate-100 ${
              saving ? "text-brand-600" : isDirty ? "text-amber-600" : "text-emerald-600"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                saving ? "bg-brand-500 animate-pulse" : isDirty ? "bg-amber-500" : "bg-emerald-500"
              }`}
            />
            {saving
              ? "Đang lưu..."
              : isDirty
                ? "Chưa lưu"
                : lastSavedAt
                  ? `Đã lưu ${lastSavedAt.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}`
                  : "Đã lưu"}
            <span
              className={`ml-0.5 px-1 rounded text-[9px] font-bold tracking-wide ${
                autoSave ? "bg-brand-100 text-brand-700" : "bg-slate-200 text-slate-500"
              }`}
            >
              AUTO
            </span>
          </button>

          <button
            onClick={() => handleSaveDraft()}
            disabled={!!busy}
            title="Lưu (Ctrl+S)"
            className="relative inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50 shrink-0"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{busy === "save" ? "Đang lưu..." : "Lưu"}</span>
            {isDirty && (
              <span className="sm:hidden absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 ring-2 ring-white" />
            )}
          </button>

          <button
            onClick={handlePreviewPdf}
            disabled={!!busy}
            title="Xem trước & tải PDF"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-brand-200 bg-white text-brand-700 hover:bg-brand-50 hover:border-brand-300 text-xs font-semibold cursor-pointer disabled:opacity-50 shrink-0"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{busy === "preview-pdf" ? "..." : "PDF"}</span>
          </button>

          <button
            onClick={() => handleExport("docx")}
            disabled={!!busy}
            title="Xuất DOCX"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-brand-200 bg-white text-brand-700 hover:bg-brand-50 hover:border-brand-300 text-xs font-semibold cursor-pointer disabled:opacity-50 shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{busy === "export-docx" ? "..." : "DOCX"}</span>
          </button>
        </div>

        {/* Row 2: tools (horizontally scrollable on mobile) */}
        <div className="flex items-center gap-1.5 px-3 sm:px-4 pb-2.5 overflow-x-auto no-scrollbar">
          <Select
            size="sm"
            value={templateId}
            onChange={(nextId) => {
              setTemplateId(nextId);
              const found = templates.find((t) => t.id === nextId);
              if (found) setLayoutKey(found.layoutKey);
            }}
            prefix="Mẫu:"
            options={templates.map((t) => ({
              value: t.id,
              label: t.name,
              hint: `${t.domain} · ${LAYOUT_OPTIONS.find((l) => l.key === t.layoutKey)?.nameVi ?? t.layoutKey}`,
            }))}
            menuMinWidth={300}
            title="Đổi mẫu trình bày"
            className="max-w-[200px] shrink-0"
          />

          {/* VI / EN Toggle */}
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 shrink-0">
            <button
              onClick={() => setLang("vi")}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                lang === "vi" ? "bg-brand-600 text-white" : "text-slate-600"
              }`}
            >
              VI
            </button>
            <button
              onClick={() => setLang("en")}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                lang === "en" ? "bg-brand-600 text-white" : "text-slate-600"
              }`}
            >
              EN
            </button>
          </div>

          <Select
            size="sm"
            value={aiProvider}
            onChange={setAiProvider}
            prefix="AI:"
            options={AI_PROVIDER_OPTIONS.map((o) => ({ value: o.value, label: o.short, hint: o.hint }))}
            menuMinWidth={240}
            title="Chọn nhà cung cấp AI"
            className="shrink-0"
          />

          <button
            onClick={handleTranslate}
            disabled={!!busy}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-semibold cursor-pointer disabled:opacity-50 shrink-0 whitespace-nowrap"
          >
            <Languages className="w-3.5 h-3.5" />
            <span>{busy === "translate" ? "Đang dịch..." : lang === "vi" ? "Dịch VI→EN" : "Dịch EN→VI"}</span>
          </button>

          <button
            onClick={() => setJdOpen(true)}
            disabled={!!busy}
            title="Đối chiếu CV với mô tả công việc"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-brand-500 to-brand-700 hover:from-brand-600 hover:to-brand-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-50 shrink-0 whitespace-nowrap"
          >
            <Target className="w-3.5 h-3.5" />
            <span>Đối chiếu JD</span>
          </button>

          <button
            onClick={handleAiReview}
            disabled={!!busy}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold cursor-pointer disabled:opacity-50 shrink-0 whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{busy === "review" ? "Đang chấm..." : "AI Đánh giá"}</span>
          </button>

          <button
            onClick={() => {
              const opening = activeDrawer !== "versions";
              setActiveDrawer(opening ? "versions" : "none");
              if (opening) setMobileView("preview");
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 text-xs font-semibold cursor-pointer shrink-0 whitespace-nowrap"
          >
            <History className="w-3.5 h-3.5" />
            <span>Versions ({versions.length})</span>
          </button>

          <button
            onClick={handleForkVariant}
            disabled={!!busy}
            title="Nhân bản thành Biến thể mới"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 text-xs font-semibold cursor-pointer shrink-0 whitespace-nowrap"
          >
            <GitBranch className="w-3.5 h-3.5" />
            <span>Biến thể</span>
          </button>
        </div>
      </header>

      {error && (
        <div className="px-4 py-2 text-xs font-medium flex items-center justify-between gap-3 bg-red-50 text-red-700 border-b border-red-200 shrink-0">
          <span>{error}</span>
          <button onClick={() => setError("")} className="underline cursor-pointer shrink-0">
            Đóng
          </button>
        </div>
      )}

      {toast && (
        <div
          role="status"
          className="fixed z-50 bottom-4 left-1/2 -translate-x-1/2 max-w-[92vw] flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-950 text-white text-xs font-medium shadow-xl shadow-brand-950/30"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Mobile: Edit / Preview switcher */}
      <div className="lg:hidden flex p-1 mx-3 mt-2 mb-1 rounded-xl bg-brand-50 border border-brand-100 shrink-0">
        {(
          [
            { key: "edit", label: "Chỉnh sửa", icon: PencilLine },
            { key: "preview", label: "Xem trước", icon: Eye },
          ] as const
        ).map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setMobileView(key)}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
              mobileView === key ? "bg-white text-brand-700 shadow-sm" : "text-slate-500"
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* Main Split-Screen Workspace */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        {/* Left: Structured Bilingual Editor */}
        <div
          className={`${mobileView === "edit" ? "block" : "hidden"} lg:block lg:col-span-6 min-h-0 overflow-y-auto thin-scrollbar p-4 sm:p-5 space-y-5 bg-white border-r border-slate-200`}
        >
          {/* Personal Info */}
          <section className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              1. Thông tin cá nhân ({lang.toUpperCase()})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                value={currentContent.personalInfo.fullName}
                onChange={(e) =>
                  setCurrentContent((p) => ({
                    ...p,
                    personalInfo: { ...p.personalInfo, fullName: e.target.value },
                  }))
                }
                placeholder="Họ và tên"
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                value={currentContent.personalInfo.jobTitle}
                onChange={(e) =>
                  setCurrentContent((p) => ({
                    ...p,
                    personalInfo: { ...p.personalInfo, jobTitle: e.target.value },
                  }))
                }
                placeholder="Vị trí ứng tuyển"
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                value={currentContent.personalInfo.email}
                onChange={(e) =>
                  setCurrentContent((p) => ({
                    ...p,
                    personalInfo: { ...p.personalInfo, email: e.target.value },
                  }))
                }
                placeholder="Email"
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                value={currentContent.personalInfo.phone}
                onChange={(e) =>
                  setCurrentContent((p) => ({
                    ...p,
                    personalInfo: { ...p.personalInfo, phone: e.target.value },
                  }))
                }
                placeholder="Số điện thoại"
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                value={currentContent.personalInfo.location}
                onChange={(e) =>
                  setCurrentContent((p) => ({
                    ...p,
                    personalInfo: { ...p.personalInfo, location: e.target.value },
                  }))
                }
                placeholder="Địa điểm (TP.HCM / Hà Nội)"
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                value={currentContent.personalInfo.linkedin}
                onChange={(e) =>
                  setCurrentContent((p) => ({
                    ...p,
                    personalInfo: { ...p.personalInfo, linkedin: e.target.value },
                  }))
                }
                placeholder="LinkedIn / Portfolio"
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
          </section>

          {/* Summary */}
          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                2. Tóm tắt chuyên môn
              </h3>
              <button
                onClick={handleAiRewriteSummary}
                disabled={!!busy}
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline cursor-pointer"
              >
                <Wand2 className="w-3.5 h-3.5" />
                {busy === "rewrite" ? "Đang tối ưu..." : "AI Viết lại hay hơn"}
              </button>
            </div>
            <textarea
              rows={3}
              value={currentContent.summary}
              onChange={(e) => setCurrentContent((p) => ({ ...p, summary: e.target.value }))}
              placeholder="Tóm tắt ngắn gọn 2–3 câu về thế mạnh & kỹ năng nổi bật..."
              className="w-full p-3 border border-slate-300 rounded-lg text-sm"
            />
          </section>

          {/* Skill Groups */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                3. Nhóm kỹ năng cốt lõi (Trọng tâm)
              </h3>
              <button
                onClick={() =>
                  setCurrentContent((p) => ({
                    ...p,
                    skillGroups: [...p.skillGroups, { category: "", items: [] }],
                  }))
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Thêm nhóm kỹ năng
              </button>
            </div>
            {currentContent.skillGroups.map((g, idx) => (
              <div key={idx} className="flex flex-wrap sm:flex-nowrap gap-2 items-start bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                <input
                  value={g.category}
                  onChange={(e) =>
                    setCurrentContent((p) => {
                      const next = [...p.skillGroups];
                      next[idx] = { ...next[idx], category: e.target.value };
                      return { ...p, skillGroups: next };
                    })
                  }
                  placeholder="Tên nhóm (VD: Backend)"
                  className="w-full sm:w-40 px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white font-semibold"
                />
                <input
                  value={g.items.join(", ")}
                  onChange={(e) =>
                    setCurrentContent((p) => {
                      const next = [...p.skillGroups];
                      next[idx] = {
                        ...next[idx],
                        items: e.target.value
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      };
                      return { ...p, skillGroups: next };
                    })
                  }
                  placeholder="Các kỹ năng ngăn cách bằng dấu phẩy (,)"
                  className="flex-1 min-w-0 px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white"
                />
                <RowActions
                    idx={idx}
                    count={currentContent.skillGroups.length}
                    onMove={(d) => moveItem("skillGroups", idx, d)}
                    onDelete={() => removeItem("skillGroups", idx)}
                  />
              </div>
            ))}
          </section>

          {/* Experiences */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                4. Kinh nghiệm làm việc
              </h3>
              <button
                onClick={() =>
                  setCurrentContent((p) => ({
                    ...p,
                    experiences: [
                      ...p.experiences,
                      { company: "", role: "", period: "", location: "", highlights: [""] },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Thêm kinh nghiệm
              </button>
            </div>
            {currentContent.experiences.map((exp, idx) => (
              <div key={idx} className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1">
                    <input
                      value={exp.role}
                      onChange={(e) =>
                        setCurrentContent((p) => {
                          const next = [...p.experiences];
                          next[idx] = { ...next[idx], role: e.target.value };
                          return { ...p, experiences: next };
                        })
                      }
                      placeholder="Chức danh"
                      className="px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white font-semibold"
                    />
                    <input
                      value={exp.company}
                      onChange={(e) =>
                        setCurrentContent((p) => {
                          const next = [...p.experiences];
                          next[idx] = { ...next[idx], company: e.target.value };
                          return { ...p, experiences: next };
                        })
                      }
                      placeholder="Công ty"
                      className="px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white"
                    />
                    <input
                      value={exp.period}
                      onChange={(e) =>
                        setCurrentContent((p) => {
                          const next = [...p.experiences];
                          next[idx] = { ...next[idx], period: e.target.value };
                          return { ...p, experiences: next };
                        })
                      }
                      placeholder="Thời gian (VD: 01/2023 – Hiện tại)"
                      className="px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white"
                    />
                    <input
                      value={exp.location}
                      onChange={(e) =>
                        setCurrentContent((p) => {
                          const next = [...p.experiences];
                          next[idx] = { ...next[idx], location: e.target.value };
                          return { ...p, experiences: next };
                        })
                      }
                      placeholder="Địa điểm"
                      className="px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white"
                    />
                  </div>
                  <RowActions
                    idx={idx}
                    count={currentContent.experiences.length}
                    onMove={(d) => moveItem("experiences", idx, d)}
                    onDelete={() => removeItem("experiences", idx)} className="self-start"
                  />
                </div>
                <textarea
                  rows={3}
                  value={exp.highlights.join("\n")}
                  onChange={(e) =>
                    setCurrentContent((p) => {
                      const next = [...p.experiences];
                      next[idx] = {
                        ...next[idx],
                        highlights: e.target.value.split("\n"),
                      };
                      return { ...p, experiences: next };
                    })
                  }
                  placeholder="Mỗi dòng là 1 thành tích / kết quả đạt được..."
                  className="w-full p-2.5 border border-slate-300 rounded text-xs bg-white"
                />
              </div>
            ))}
          </section>

          {/* Projects */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                5. Dự án tiêu biểu
              </h3>
              <button
                onClick={() =>
                  setCurrentContent((p) => ({
                    ...p,
                    projects: [
                      ...p.projects,
                      { name: "", role: "", period: "", techStack: "", description: "" },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Thêm dự án
              </button>
            </div>
            {currentContent.projects.map((pr, idx) => {
              const setField = (field: keyof typeof pr, value: string) =>
                setCurrentContent((p) => {
                  const next = [...p.projects];
                  next[idx] = { ...next[idx], [field]: value };
                  return { ...p, projects: next };
                });
              return (
                <div key={idx} className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-2">
                  <div className="flex items-start gap-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1">
                      <input
                        value={pr.name}
                        onChange={(e) => setField("name", e.target.value)}
                        placeholder="Tên dự án"
                        className="px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white font-semibold"
                      />
                      <input
                        value={pr.role}
                        onChange={(e) => setField("role", e.target.value)}
                        placeholder="Vai trò"
                        className="px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white"
                      />
                      <input
                        value={pr.period}
                        onChange={(e) => setField("period", e.target.value)}
                        placeholder="Thời gian"
                        className="px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white"
                      />
                      <input
                        value={pr.techStack}
                        onChange={(e) => setField("techStack", e.target.value)}
                        placeholder="Công nghệ / Công cụ"
                        className="px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white"
                      />
                    </div>
                    <RowActions
                      idx={idx}
                      count={currentContent.projects.length}
                      onMove={(d) => moveItem("projects", idx, d)}
                      onDelete={() => removeItem("projects", idx)}
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={pr.description}
                    onChange={(e) => setField("description", e.target.value)}
                    placeholder="Mô tả ngắn: mục tiêu, phạm vi, kết quả đạt được..."
                    className="w-full p-2.5 border border-slate-300 rounded text-xs bg-white"
                  />
                </div>
              );
            })}
          </section>

          {/* Education */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                6. Học vấn
              </h3>
              <button
                onClick={() =>
                  setCurrentContent((p) => ({
                    ...p,
                    education: [
                      ...p.education,
                      { school: "", degree: "", period: "", details: "" },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Thêm học vấn
              </button>
            </div>
            {currentContent.education.map((ed, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                <input
                  value={ed.school}
                  onChange={(e) =>
                    setCurrentContent((p) => {
                      const next = [...p.education];
                      next[idx] = { ...next[idx], school: e.target.value };
                      return { ...p, education: next };
                    })
                  }
                  placeholder="Trường"
                  className="px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white"
                />
                <input
                  value={ed.degree}
                  onChange={(e) =>
                    setCurrentContent((p) => {
                      const next = [...p.education];
                      next[idx] = { ...next[idx], degree: e.target.value };
                      return { ...p, education: next };
                    })
                  }
                  placeholder="Bằng cấp / Chuyên ngành"
                  className="px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white"
                />
                <input
                  value={ed.period}
                  onChange={(e) =>
                    setCurrentContent((p) => {
                      const next = [...p.education];
                      next[idx] = { ...next[idx], period: e.target.value };
                      return { ...p, education: next };
                    })
                  }
                  placeholder="Niên khóa"
                  className="px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white"
                />
                <div className="flex gap-1.5">
                  <input
                    value={ed.details}
                    onChange={(e) =>
                      setCurrentContent((p) => {
                        const next = [...p.education];
                        next[idx] = { ...next[idx], details: e.target.value };
                        return { ...p, education: next };
                      })
                    }
                    placeholder="GPA / Ghi chú"
                    className="flex-1 min-w-0 px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white"
                  />
                  <RowActions
                    idx={idx}
                    count={currentContent.education.length}
                    onMove={(d) => moveItem("education", idx, d)}
                    onDelete={() => removeItem("education", idx)}
                  />
                </div>
              </div>
            ))}
          </section>

          {/* Certifications & Languages */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  7. Chứng chỉ
                </h3>
                <button
                  onClick={() =>
                    setCurrentContent((p) => ({
                      ...p,
                      certifications: [...p.certifications, { name: "", issuer: "", year: "" }],
                    }))
                  }
                  className="text-xs font-semibold text-brand-700 hover:underline cursor-pointer"
                >
                  + Thêm
                </button>
              </div>
              {currentContent.certifications.map((c, idx) => (
                <div key={idx} className="flex gap-1.5">
                  <input
                    value={c.name}
                    onChange={(e) =>
                      setCurrentContent((p) => {
                        const next = [...p.certifications];
                        next[idx] = { ...next[idx], name: e.target.value };
                        return { ...p, certifications: next };
                      })
                    }
                    placeholder="Tên chứng chỉ"
                    className="flex-1 px-2 py-1.5 border border-slate-300 rounded text-xs"
                  />
                  <input
                    value={c.year}
                    onChange={(e) =>
                      setCurrentContent((p) => {
                        const next = [...p.certifications];
                        next[idx] = { ...next[idx], year: e.target.value };
                        return { ...p, certifications: next };
                      })
                    }
                    placeholder="Năm"
                    className="w-16 px-2 py-1.5 border border-slate-300 rounded text-xs"
                  />
                  <RowActions
                    idx={idx}
                    count={currentContent.certifications.length}
                    onMove={(d) => moveItem("certifications", idx, d)}
                    onDelete={() => removeItem("certifications", idx)}
                  />
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  8. Ngoại ngữ
                </h3>
                <button
                  onClick={() =>
                    setCurrentContent((p) => ({
                      ...p,
                      languages: [...p.languages, { name: "", level: "" }],
                    }))
                  }
                  className="text-xs font-semibold text-brand-700 hover:underline cursor-pointer"
                >
                  + Thêm
                </button>
              </div>
              {currentContent.languages.map((l, idx) => (
                <div key={idx} className="flex gap-1.5">
                  <input
                    value={l.name}
                    onChange={(e) =>
                      setCurrentContent((p) => {
                        const next = [...p.languages];
                        next[idx] = { ...next[idx], name: e.target.value };
                        return { ...p, languages: next };
                      })
                    }
                    placeholder="Ngôn ngữ"
                    className="w-28 px-2 py-1.5 border border-slate-300 rounded text-xs"
                  />
                  <input
                    value={l.level}
                    onChange={(e) =>
                      setCurrentContent((p) => {
                        const next = [...p.languages];
                        next[idx] = { ...next[idx], level: e.target.value };
                        return { ...p, languages: next };
                      })
                    }
                    placeholder="Trình độ (VD: IELTS 7.0)"
                    className="flex-1 px-2 py-1.5 border border-slate-300 rounded text-xs"
                  />
                  <RowActions
                    idx={idx}
                    count={currentContent.languages.length}
                    onMove={(d) => moveItem("languages", idx, d)}
                    onDelete={() => removeItem("languages", idx)}
                  />
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right: Live A4 Preview + Optional Versions/AI Review Drawer */}
        <div
          className={`${mobileView === "preview" ? "block" : "hidden"} lg:block lg:col-span-6 min-h-0 overflow-y-auto thin-scrollbar p-3 sm:p-5 bg-brand-50/60 space-y-4`}
        >
          {activeDrawer === "versions" && (
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                  <History className="w-4 h-4 text-brand-600" /> Lịch sử Phiên bản (Versions)
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCreateVersion}
                    disabled={!!busy}
                    className="px-3 py-1 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    + Lưu mốc version mới
                  </button>
                  <button
                    onClick={() => setActiveDrawer("none")}
                    className="text-xs text-slate-500 hover:text-slate-700 cursor-pointer"
                  >
                    Đóng
                  </button>
                </div>
              </div>
              <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto">
                {versions.map((v) => (
                  <div key={v.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <span className="font-bold text-slate-900">{v.label}</span>
                      {v.id === currentVersionId && (
                        <span className="ml-1.5 px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-semibold">
                          Đang mở
                        </span>
                      )}
                      <div className="text-slate-500 truncate">
                        {v.note || "Không có ghi chú"} •{" "}
                        {new Date(v.createdAt).toLocaleString("vi-VN")}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => setCompareBaseId(v.id)}
                        title="So sánh với nội dung đang chỉnh sửa"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded border border-brand-200 bg-brand-50 hover:bg-brand-100 text-brand-700 cursor-pointer"
                      >
                        <GitCompare className="w-3 h-3" /> So sánh
                      </button>
                      {v.id !== currentVersionId && (
                        <button
                          onClick={() => handleRestoreVersion(v)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 text-slate-700 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" /> Khôi phục
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeDrawer === "review" && (
            <div className="bg-white border border-amber-200 rounded-xl p-4 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-600" /> Kết quả AI Đánh giá CV ({lang.toUpperCase()})
                </h3>
                <button
                  onClick={() => setActiveDrawer("none")}
                  className="text-xs text-slate-500 hover:text-slate-700 cursor-pointer"
                >
                  Đóng
                </button>
              </div>
              {busy === "review" ? (
                <div className="text-xs text-slate-500 py-4">AI đang phân tích CV của bạn...</div>
              ) : review ? (
                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                    <div className="bg-brand-50 rounded-lg p-2">
                      <div className="text-lg font-bold text-brand-700">{review.overallScore}/100</div>
                      <div className="text-[10px] text-slate-600">Tổng điểm</div>
                    </div>
                    <div className="bg-slate-50 rounded-lg p-2">
                      <div className="text-base font-bold text-slate-800">{review.atsScore}</div>
                      <div className="text-[10px] text-slate-600">Chuẩn ATS</div>
                    </div>
                    <div className="bg-slate-50 rounded-lg p-2">
                      <div className="text-base font-bold text-slate-800">{review.skillsScore}</div>
                      <div className="text-[10px] text-slate-600">Kỹ năng</div>
                    </div>
                    <div className="bg-slate-50 rounded-lg p-2">
                      <div className="text-base font-bold text-slate-800">{review.impactScore}</div>
                      <div className="text-[10px] text-slate-600">Thành tích</div>
                    </div>
                  </div>
                  <p className="text-slate-700">{review.summaryVerdict}</p>
                  {review.strengths?.length > 0 && (
                    <div>
                      <div className="font-bold text-emerald-700 mb-1 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Điểm mạnh
                      </div>
                      <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                        {review.strengths.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {review.improvements?.length > 0 && (
                    <div>
                      <div className="font-bold text-amber-700 mb-1">Gợi ý cải thiện</div>
                      <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                        {review.improvements.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {review.missingSkills?.length > 0 && (
                    <div>
                      <div className="font-bold text-slate-700 mb-1">Kỹ năng nên cân nhắc bổ sung</div>
                      <div className="flex flex-wrap gap-1">
                        {review.missingSkills.map((sk, i) => (
                          <span key={i} className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-xs text-slate-500">Bấm &ldquo;AI Đánh giá&rdquo; để chấm điểm CV.</div>
              )}
            </div>
          )}

          <CvPreview content={currentContent} language={lang} layoutKey={layoutKey} />
        </div>
      </div>

      <Modal
        open={!!pdfPreview}
        onClose={closePdfPreview}
        size="xl"
        bare
        icon={<FileText className="w-5 h-5" />}
        title={`Bản PDF thực tế (${pdfPreview?.lang.toUpperCase() ?? ""})`}
        footer={
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <p className="text-xs text-slate-500">
              Đây là file do máy chủ render. Bản xem trước trên web có thể lệch đôi chút.
            </p>
            <div className="flex gap-2">
              <a
                href={pdfPreview?.url}
                target="_blank"
                rel="noopener"
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50"
              >
                <ExternalLink className="w-4 h-4" /> Mở tab mới
              </a>
              <button
                onClick={() => {
                  if (!pdfPreview) return;
                  downloadBlobUrl(pdfPreview.url, "pdf");
                  showToast(`Đã tải file PDF (${pdfPreview.lang.toUpperCase()}).`);
                }}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold cursor-pointer"
              >
                <Download className="w-4 h-4" /> Tải PDF
              </button>
            </div>
          </div>
        }
      >
        {pdfPreview && (
          <iframe
            src={`${pdfPreview.url}#view=FitH`}
            title="Xem trước PDF"
            className="w-full h-full min-h-[60dvh] sm:h-[75dvh] bg-slate-200 block"
          />
        )}
      </Modal>

      <JdMatchModal
        open={jdOpen}
        onClose={() => setJdOpen(false)}
        content={currentContent}
        language={lang}
        domain={domain}
        provider={aiProvider}
        storageKey={`cvlab:jd:${id}`}
        disabled={!!busy}
        onApply={handleApplyJdPatch}
        onCreateVariant={handleCreateJdVariant}
      />

      {compareBaseId && (
        <VersionCompare
          key={compareBaseId}
          open
          onClose={() => setCompareBaseId(null)}
          versions={versions}
          baseVersionId={compareBaseId}
          current={{ vi: contentVi, en: contentEn }}
          initialLang={lang}
          currentVersionId={currentVersionId}
          onRestore={(vid) => {
            const ver = versions.find((x) => x.id === vid);
            setCompareBaseId(null);
            if (ver) handleRestoreVersion(ver);
          }}
        />
      )}
    </div>
  );
}

function RowActions({
  idx,
  count,
  onMove,
  onDelete,
  className = "",
}: {
  idx: number;
  count: number;
  onMove: (dir: -1 | 1) => void;
  onDelete: () => void;
  className?: string;
}) {
  const btn =
    "p-1.5 rounded cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed transition-colors";
  return (
    <div className={`flex items-center shrink-0 ${className}`}>
      <button
        type="button"
        onClick={() => onMove(-1)}
        disabled={idx === 0}
        title="Di chuyển lên"
        aria-label="Di chuyển lên"
        className={`${btn} text-slate-500 hover:bg-brand-50 hover:text-brand-700`}
      >
        <ChevronUp className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        onClick={() => onMove(1)}
        disabled={idx >= count - 1}
        title="Di chuyển xuống"
        aria-label="Di chuyển xuống"
        className={`${btn} text-slate-500 hover:bg-brand-50 hover:text-brand-700`}
      >
        <ChevronDown className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        onClick={onDelete}
        title="Xóa"
        aria-label="Xóa"
        className={`${btn} text-red-500 hover:bg-red-50`}
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
