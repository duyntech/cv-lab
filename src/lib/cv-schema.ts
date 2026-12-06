import { z } from "zod";

export const personalInfoSchema = z.object({
  fullName: z.string().default(""),
  jobTitle: z.string().default(""),
  email: z.string().default(""),
  phone: z.string().default(""),
  location: z.string().default(""),
  website: z.string().default(""),
  linkedin: z.string().default(""),
});

export const skillGroupSchema = z.object({
  category: z.string().default(""),
  items: z.array(z.string()).default([]),
});

export const experienceSchema = z.object({
  company: z.string().default(""),
  role: z.string().default(""),
  period: z.string().default(""),
  location: z.string().default(""),
  highlights: z.array(z.string()).default([]),
});

export const projectSchema = z.object({
  name: z.string().default(""),
  role: z.string().default(""),
  period: z.string().default(""),
  techStack: z.string().default(""),
  description: z.string().default(""),
});

export const educationSchema = z.object({
  school: z.string().default(""),
  degree: z.string().default(""),
  period: z.string().default(""),
  details: z.string().default(""),
});

export const certificationSchema = z.object({
  name: z.string().default(""),
  issuer: z.string().default(""),
  year: z.string().default(""),
});

export const languageItemSchema = z.object({
  name: z.string().default(""),
  level: z.string().default(""),
});

export const cvContentSchema = z.object({
  personalInfo: personalInfoSchema.default({
    fullName: "",
    jobTitle: "",
    email: "",
    phone: "",
    location: "",
    website: "",
    linkedin: "",
  }),
  summary: z.string().default(""),
  skillGroups: z.array(skillGroupSchema).default([]),
  experiences: z.array(experienceSchema).default([]),
  projects: z.array(projectSchema).default([]),
  education: z.array(educationSchema).default([]),
  certifications: z.array(certificationSchema).default([]),
  languages: z.array(languageItemSchema).default([]),
});

export type CvContent = z.infer<typeof cvContentSchema>;

export const emptyCvContent = (): CvContent => cvContentSchema.parse({});

export function parseCvContent(raw: string | unknown): CvContent {
  try {
    const obj = typeof raw === "string" ? JSON.parse(raw) : raw;
    return cvContentSchema.parse(obj);
  } catch {
    return emptyCvContent();
  }
}

export const DOMAIN_OPTIONS = [
  { value: "IT", labelVi: "Công nghệ thông tin", labelEn: "Information Technology" },
  { value: "ACCOUNTING", labelVi: "Kế toán – Tài chính", labelEn: "Accounting & Finance" },
  { value: "HR", labelVi: "Nhân sự (HR)", labelEn: "Human Resources" },
  { value: "SALES", labelVi: "Sales / Kinh doanh", labelEn: "Sales & Business Dev" },
  { value: "MARKETING", labelVi: "Marketing", labelEn: "Marketing" },
  { value: "OTHER", labelVi: "Lĩnh vực khác", labelEn: "Other" },
] as const;

export const LAYOUT_OPTIONS = [
  {
    key: "skill-matrix",
    nameVi: "Ma trận Kỹ năng (Skill-Matrix)",
    nameEn: "Skill-Matrix Focus",
    descVi: "Đưa bảng nhóm kỹ năng lên ngay đầu trang, tối ưu cho IT & kỹ thuật.",
  },
  {
    key: "modern-two-col",
    nameVi: "Hiện đại 2 cột (Skill Sidebar)",
    nameEn: "Modern Two-Column",
    descVi: "Cột trái tập trung kỹ năng & chứng chỉ, cột phải trình bày kinh nghiệm.",
  },
  {
    key: "minimal-ats",
    nameVi: "Tối giản chuẩn ATS (1 cột)",
    nameEn: "Minimal ATS Single-Column",
    descVi: "Bố cục 1 cột mạch lạc, tương thích 100% hệ thống lọc CV tự động.",
  },
  {
    key: "executive-clean",
    nameVi: "Chuyên nghiệp tinh gọn (Executive)",
    nameEn: "Executive Clean",
    descVi: "Nhấn mạnh thành tích, chỉ số kinh doanh & năng lực quản lý.",
  },
] as const;

export const SECTION_LABELS = {
  vi: {
    summary: "Tóm tắt chuyên môn",
    skills: "Kỹ năng cốt lõi",
    experience: "Kinh nghiệm làm việc",
    projects: "Dự án tiêu biểu",
    education: "Học vấn",
    certifications: "Chứng chỉ",
    languages: "Ngoại ngữ",
  },
  en: {
    summary: "Professional Summary",
    skills: "Core Competencies & Skills",
    experience: "Work Experience",
    projects: "Key Projects",
    education: "Education",
    certifications: "Certifications",
    languages: "Languages",
  },
} as const;
