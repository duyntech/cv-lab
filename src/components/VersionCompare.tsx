"use client";

import { useMemo, useState } from "react";
import { GitCompare, Minus, Plus, RotateCcw, Equal } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { diffCv, diffWords, type FieldChange } from "@/lib/cv-diff";
import { parseCvContent, type CvContent } from "@/lib/cv-schema";

interface VersionLike {
  id: string;
  label: string;
  note: string | null;
  createdAt: string;
  contentVi: string;
  contentEn: string;
}

interface VersionCompareProps {
  open: boolean;
  onClose: () => void;
  versions: VersionLike[];
  /** Version to compare from (older side) */
  baseVersionId: string | null;
  /** Live editor content — the "current" side */
  current: { vi: CvContent; en: CvContent };
  initialLang: "vi" | "en";
  currentVersionId: string | null;
  onRestore: (versionId: string) => void;
}

const CURRENT = "__current__";

export function VersionCompare({
  open,
  onClose,
  versions,
  baseVersionId,
  current,
  initialLang,
  currentVersionId,
  onRestore,
}: VersionCompareProps) {
  const [lang, setLang] = useState<"vi" | "en">(initialLang);
  const [leftId, setLeftId] = useState<string>(baseVersionId ?? versions[0]?.id ?? "");
  const [rightId, setRightId] = useState<string>(CURRENT);

  const resolve = (vid: string): CvContent => {
    if (vid === CURRENT) return current[lang];
    const v = versions.find((x) => x.id === vid);
    return parseCvContent(v ? (lang === "vi" ? v.contentVi : v.contentEn) : {});
  };

  const changes = useMemo(
    () => diffCv(resolve(leftId), resolve(rightId)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [leftId, rightId, lang, current, versions]
  );

  const grouped = useMemo(() => {
    const map = new Map<string, FieldChange[]>();
    for (const c of changes) {
      const arr = map.get(c.section) ?? [];
      arr.push(c);
      map.set(c.section, arr);
    }
    return [...map.entries()];
  }, [changes]);

  const stats = {
    added: changes.filter((c) => c.type === "added").length,
    removed: changes.filter((c) => c.type === "removed").length,
    changed: changes.filter((c) => c.type === "changed").length,
  };

  const label = (vid: string) => (vid === CURRENT ? "Đang chỉnh sửa" : versions.find((v) => v.id === vid)?.label ?? "?");
  const restorable = leftId !== CURRENT && leftId !== currentVersionId;

  const selectClass =
    "w-full text-xs border border-slate-300 rounded-lg px-2 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500";

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      icon={<GitCompare className="w-5 h-5" />}
      title="So sánh phiên bản"
      headerExtra={
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 shrink-0">
          {(["vi", "en"] as const).map((l) => (
            <button
              key={l}
              onClick={() => setLang(l)}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                lang === l ? "bg-brand-600 text-white" : "text-slate-600"
              }`}
            >
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      }
      footer={
        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="text-xs text-slate-500">
            {restorable
              ? `Khôi phục sẽ thay nội dung hiện tại bằng ${label(leftId)}.`
              : "Chọn một phiên bản cũ ở cột trái để khôi phục."}
          </div>
          <button
            disabled={!restorable}
            onClick={() => onRestore(leftId)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <RotateCcw className="w-4 h-4" /> Khôi phục {restorable ? label(leftId) : ""}
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-end gap-2 mb-4">
        <label className="block">
          <span className="text-[11px] font-semibold text-red-600 uppercase tracking-wide">Bản gốc (trước)</span>
          <select value={leftId} onChange={(e) => setLeftId(e.target.value)} className={selectClass}>
            {versions.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label} — {v.note || "Không ghi chú"}
              </option>
            ))}
          </select>
        </label>
        <div className="hidden sm:block text-slate-400 pb-1.5">→</div>
        <label className="block">
          <span className="text-[11px] font-semibold text-emerald-600 uppercase tracking-wide">So với (sau)</span>
          <select value={rightId} onChange={(e) => setRightId(e.target.value)} className={selectClass}>
            <option value={CURRENT}>● Nội dung đang chỉnh sửa</option>
            {versions.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label} — {v.note || "Không ghi chú"}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-wrap gap-2 mb-4 text-xs">
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
          <Plus className="w-3 h-3" /> {stats.added} thêm
        </span>
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-red-50 text-red-700 font-semibold">
          <Minus className="w-3 h-3" /> {stats.removed} xóa
        </span>
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-amber-50 text-amber-700 font-semibold">
          ~ {stats.changed} sửa
        </span>
      </div>

      {changes.length === 0 ? (
        <div className="py-12 text-center text-sm text-slate-500">
          <Equal className="w-8 h-8 mx-auto mb-2 text-slate-300" />
          Hai bản giống hệt nhau ({lang.toUpperCase()}).
        </div>
      ) : (
        <div className="space-y-4">
          {grouped.map(([section, items]) => (
            <section key={section} className="border border-slate-200 rounded-xl overflow-hidden">
              <h3 className="px-3 py-2 bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-600">
                {section}
              </h3>
              <ul className="divide-y divide-slate-100">
                {items.map((c, i) => (
                  <li key={i} className="px-3 py-2.5 text-sm">
                    <div className="flex items-center gap-2 mb-1">
                      <ChangeBadge type={c.type} />
                      <span className="text-xs font-semibold text-slate-500">{c.label}</span>
                    </div>
                    {c.type === "added" && (
                      <p className="whitespace-pre-wrap rounded-md bg-emerald-50 text-emerald-900 px-2 py-1">{c.after}</p>
                    )}
                    {c.type === "removed" && (
                      <p className="whitespace-pre-wrap rounded-md bg-red-50 text-red-900 line-through decoration-red-400 px-2 py-1">
                        {c.before}
                      </p>
                    )}
                    {c.type === "changed" && (
                      <p className="whitespace-pre-wrap leading-relaxed text-slate-700">
                        {diffWords(c.before, c.after).map((t, k) =>
                          t.op === "same" ? (
                            <span key={k}>{t.text}</span>
                          ) : t.op === "add" ? (
                            <ins key={k} className="no-underline bg-emerald-100 text-emerald-900 rounded-sm">
                              {t.text}
                            </ins>
                          ) : (
                            <del key={k} className="bg-red-100 text-red-800 rounded-sm decoration-red-400">
                              {t.text}
                            </del>
                          )
                        )}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </Modal>
  );
}

function ChangeBadge({ type }: { type: FieldChange["type"] }) {
  const map = {
    added: "bg-emerald-600",
    removed: "bg-red-600",
    changed: "bg-amber-500",
  } as const;
  const text = { added: "Thêm", removed: "Xóa", changed: "Sửa" } as const;
  return (
    <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold text-white ${map[type]}`}>{text[type]}</span>
  );
}
