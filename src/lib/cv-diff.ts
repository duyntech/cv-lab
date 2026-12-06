import type { CvContent } from "@/lib/cv-schema";

/** One comparable field of a CV, identified by a stable human-readable path. */
interface FlatField {
  key: string;
  section: string;
  label: string;
  value: string;
}

export type FieldChange =
  | { type: "added"; section: string; label: string; after: string }
  | { type: "removed"; section: string; label: string; before: string }
  | { type: "changed"; section: string; label: string; before: string; after: string };

export interface WordToken {
  text: string;
  op: "same" | "add" | "del";
}

function push(out: FlatField[], section: string, label: string, value: string | undefined) {
  const v = (value ?? "").trim();
  if (!v) return;
  out.push({ key: `${section}›${label}`, section, label, value: v });
}

export function flattenCv(c: CvContent): FlatField[] {
  const out: FlatField[] = [];
  const p = c.personalInfo;
  const S1 = "Thông tin cá nhân";
  push(out, S1, "Họ tên", p.fullName);
  push(out, S1, "Chức danh", p.jobTitle);
  push(out, S1, "Email", p.email);
  push(out, S1, "Điện thoại", p.phone);
  push(out, S1, "Địa điểm", p.location);
  push(out, S1, "LinkedIn", p.linkedin);
  push(out, S1, "Website", p.website);

  push(out, "Tóm tắt", "Nội dung", c.summary);

  c.skillGroups.forEach((g, i) => {
    push(out, "Kỹ năng", `Nhóm ${i + 1}${g.category ? ` (${g.category})` : ""}`, [g.category, g.items.join(", ")].filter(Boolean).join(": "));
  });

  c.experiences.forEach((e, i) => {
    const S = `Kinh nghiệm #${i + 1}`;
    push(out, S, "Chức danh", e.role);
    push(out, S, "Công ty", e.company);
    push(out, S, "Thời gian", e.period);
    push(out, S, "Địa điểm", e.location);
    e.highlights.forEach((h, j) => push(out, S, `Thành tích ${j + 1}`, h));
  });

  c.projects.forEach((pr, i) => {
    const S = `Dự án #${i + 1}`;
    push(out, S, "Tên", pr.name);
    push(out, S, "Vai trò", pr.role);
    push(out, S, "Thời gian", pr.period);
    push(out, S, "Công nghệ", pr.techStack);
    push(out, S, "Mô tả", pr.description);
  });

  c.education.forEach((ed, i) => {
    const S = `Học vấn #${i + 1}`;
    push(out, S, "Trường", ed.school);
    push(out, S, "Bằng cấp", ed.degree);
    push(out, S, "Thời gian", ed.period);
    push(out, S, "Chi tiết", ed.details);
  });

  c.certifications.forEach((ce, i) => {
    push(out, "Chứng chỉ", `#${i + 1}`, [ce.name, ce.issuer, ce.year].filter(Boolean).join(" — "));
  });

  c.languages.forEach((l, i) => {
    push(out, "Ngoại ngữ", `#${i + 1}`, [l.name, l.level].filter(Boolean).join(" — "));
  });

  return out;
}

/** Field-level diff: `before` = older version, `after` = newer/current content. */
export function diffCv(before: CvContent, after: CvContent): FieldChange[] {
  const a = flattenCv(before);
  const b = flattenCv(after);
  const aMap = new Map(a.map((f) => [f.key, f]));
  const bMap = new Map(b.map((f) => [f.key, f]));
  const changes: FieldChange[] = [];

  // Keep a natural order: walk the union of keys in "after" order, then leftovers from "before"
  const order: string[] = [];
  const seen = new Set<string>();
  for (const f of [...b, ...a]) {
    if (!seen.has(f.key)) {
      seen.add(f.key);
      order.push(f.key);
    }
  }

  for (const key of order) {
    const x = aMap.get(key);
    const y = bMap.get(key);
    if (x && y) {
      if (x.value !== y.value) {
        changes.push({ type: "changed", section: y.section, label: y.label, before: x.value, after: y.value });
      }
    } else if (y) {
      changes.push({ type: "added", section: y.section, label: y.label, after: y.value });
    } else if (x) {
      changes.push({ type: "removed", section: x.section, label: x.label, before: x.value });
    }
  }
  return changes;
}

/** Word-level LCS diff for highlighting inside a changed field. */
export function diffWords(before: string, after: string): WordToken[] {
  const A = before.split(/(\s+)/).filter((t) => t !== "");
  const B = after.split(/(\s+)/).filter((t) => t !== "");

  // Guard against pathological sizes: fall back to whole-string replace
  if (A.length * B.length > 250_000) {
    return [
      { text: before, op: "del" },
      { text: " ", op: "same" },
      { text: after, op: "add" },
    ];
  }

  const m = A.length;
  const n = B.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const out: WordToken[] = [];
  const emit = (text: string, op: WordToken["op"]) => {
    const last = out[out.length - 1];
    if (last && last.op === op) last.text += text;
    else out.push({ text, op });
  };

  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (A[i] === B[j]) {
      emit(A[i], "same");
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      emit(A[i++], "del");
    } else {
      emit(B[j++], "add");
    }
  }
  while (i < m) emit(A[i++], "del");
  while (j < n) emit(B[j++], "add");
  return out;
}
