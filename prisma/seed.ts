import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import type { CvContent } from "../src/lib/cv-schema";

const prisma = new PrismaClient();

interface SeedTemplate {
  slug: string;
  name: string;
  domain: string;
  subDomain: string;
  layoutKey: string;
  descriptionVi: string;
  descriptionEn: string;
  vi: CvContent;
  en: CvContent;
}

const TEMPLATES: SeedTemplate[] = [
  {
    slug: "it-fullstack-skill-matrix",
    name: "IT Fullstack — Skill Matrix",
    domain: "IT",
    subDomain: "Software / Fullstack Engineer",
    layoutKey: "skill-matrix",
    descriptionVi:
      "Mẫu tập trung bảng kỹ năng lập trình, kiến trúc hệ thống và sản phẩm thực tế cho Kỹ sư phần mềm.",
    descriptionEn:
      "Skill-matrix focused layout highlighting languages, frameworks, architecture, and impact for Software Engineers.",
    vi: {
      personalInfo: {
        fullName: "Nguyễn Minh Khoa",
        jobTitle: "Senior Fullstack Engineer",
        email: "khoa.nguyen@example.com",
        phone: "0909 123 456",
        location: "TP. Hồ Chí Minh, Việt Nam",
        website: "github.com/minhkhoa-dev",
        linkedin: "linkedin.com/in/minhkhoa-dev",
      },
      summary:
        "Kỹ sư phần mềm Fullstack với 5+ năm kinh nghiệm xây dựng ứng dụng web hiệu năng cao bằng TypeScript, React/Next.js và Node.js. Thế mạnh về thiết kế API, tối ưu cơ sở dữ liệu và triển khai CI/CD.",
      skillGroups: [
        { category: "Ngôn ngữ lập trình", items: ["TypeScript", "JavaScript (ES6+)", "SQL", "Python"] },
        { category: "Frontend", items: ["React", "Next.js", "Tailwind CSS", "State Management"] },
        { category: "Backend & DB", items: ["Node.js", "NestJS", "PostgreSQL", "Redis", "Prisma"] },
        { category: "DevOps & Công cụ", items: ["Docker", "GitHub Actions", "AWS (EC2, S3)", "Linux"] },
      ],
      experiences: [
        {
          company: "Công ty Công nghệ FinTech ABC",
          role: "Senior Fullstack Engineer",
          period: "03/2023 – Hiện tại",
          location: "TP. Hồ Chí Minh",
          highlights: [
            "Thiết kế và vận hành cổng thanh toán nội bộ xử lý 50.000+ giao dịch/ngày với độ ổn định 99.95%.",
            "Tối ưu truy vấn PostgreSQL và bộ đệm Redis giúp giảm thời gian phản hồi API từ 480ms xuống 95ms.",
            "Dẫn dắt nhóm 4 lập trình viên, chuẩn hóa quy trình review code và tự động hóa kiểm thử CI/CD.",
          ],
        },
        {
          company: "Công ty Phần mềm XYZ",
          role: "Fullstack Developer",
          period: "06/2020 – 02/2023",
          location: "TP. Hồ Chí Minh",
          highlights: [
            "Phát triển nền tảng SaaS quản lý bán hàng đa kênh bằng Next.js và Node.js cho 200+ doanh nghiệp vừa và nhỏ.",
            "Xây dựng hệ thống phân quyền RBAC và xác thực 2FA giảm thiểu rủi ro truy cập trái phép.",
          ],
        },
      ],
      projects: [
        {
          name: "Hệ thống Quản lý Kho & Đơn hàng Realtime",
          role: "Tech Lead",
          period: "2024",
          techStack: "Next.js, TypeScript, PostgreSQL, Redis, Docker",
          description: "Đồng bộ tồn kho đa chi nhánh theo thời gian thực, rút ngắn 40% thời gian xử lý đơn.",
        },
      ],
      education: [
        {
          school: "Đại học Bách Khoa TP.HCM",
          degree: "Cử nhân Khoa học Máy tính",
          period: "2016 – 2020",
          details: "GPA: 3.4/4.0",
        },
      ],
      certifications: [
        { name: "AWS Certified Developer – Associate", issuer: "Amazon Web Services", year: "2024" },
      ],
      languages: [
        { name: "Tiếng Việt", level: "Bản ngữ" },
        { name: "Tiếng Anh", level: "Thành thạo công việc (IELTS 7.0)" },
      ],
    },
    en: {
      personalInfo: {
        fullName: "Khoa Minh Nguyen",
        jobTitle: "Senior Fullstack Engineer",
        email: "khoa.nguyen@example.com",
        phone: "+84 909 123 456",
        location: "Ho Chi Minh City, Vietnam",
        website: "github.com/minhkhoa-dev",
        linkedin: "linkedin.com/in/minhkhoa-dev",
      },
      summary:
        "Fullstack Software Engineer with 5+ years of experience building scalable web applications using TypeScript, React/Next.js, and Node.js. Strong expertise in API architecture, database optimization, and CI/CD automation.",
      skillGroups: [
        { category: "Languages", items: ["TypeScript", "JavaScript (ES6+)", "SQL", "Python"] },
        { category: "Frontend", items: ["React", "Next.js", "Tailwind CSS", "State Management"] },
        { category: "Backend & Databases", items: ["Node.js", "NestJS", "PostgreSQL", "Redis", "Prisma"] },
        { category: "DevOps & Cloud", items: ["Docker", "GitHub Actions", "AWS (EC2, S3)", "Linux"] },
      ],
      experiences: [
        {
          company: "ABC FinTech Technology",
          role: "Senior Fullstack Engineer",
          period: "Mar 2023 – Present",
          location: "Ho Chi Minh City",
          highlights: [
            "Architected and operated an internal payment portal handling 50,000+ daily transactions at 99.95% uptime.",
            "Optimized PostgreSQL queries and Redis caching, reducing average API latency from 480ms to 95ms.",
            "Mentored a team of 4 engineers, standardizing code reviews and automated CI/CD test pipelines.",
          ],
        },
        {
          company: "XYZ Software Solutions",
          role: "Fullstack Developer",
          period: "Jun 2020 – Feb 2023",
          location: "Ho Chi Minh City",
          highlights: [
            "Built a multi-channel retail SaaS platform using Next.js and Node.js serving 200+ SMEs.",
            "Implemented RBAC access control and TOTP 2FA authentication to strengthen account security.",
          ],
        },
      ],
      projects: [
        {
          name: "Real-Time Inventory & Order Management System",
          role: "Tech Lead",
          period: "2024",
          techStack: "Next.js, TypeScript, PostgreSQL, Redis, Docker",
          description: "Synchronized multi-branch stock in real time, cutting order fulfillment turnaround by 40%.",
        },
      ],
      education: [
        {
          school: "Ho Chi Minh City University of Technology",
          degree: "B.Sc. in Computer Science",
          period: "2016 – 2020",
          details: "GPA: 3.4/4.0",
        },
      ],
      certifications: [
        { name: "AWS Certified Developer – Associate", issuer: "Amazon Web Services", year: "2024" },
      ],
      languages: [
        { name: "Vietnamese", level: "Native" },
        { name: "English", level: "Professional Working Proficiency (IELTS 7.0)" },
      ],
    },
  },
  {
    slug: "it-ai-data-modern",
    name: "IT AI / Data Engineer — Modern 2-Col",
    domain: "IT",
    subDomain: "AI / Machine Learning / Data",
    layoutKey: "modern-two-col",
    descriptionVi:
      "Bố cục 2 cột hiện đại làm nổi bật kỹ năng AI/LLM, Python, Data Pipeline và các bài toán triển khai thực tế.",
    descriptionEn:
      "Modern two-column layout emphasizing AI/LLM engineering, Python, Data Pipelines, and production impact.",
    vi: {
      personalInfo: {
        fullName: "Trần Thảo Vy",
        jobTitle: "AI & Data Engineer",
        email: "vy.tran@example.com",
        phone: "0912 345 678",
        location: "Hà Nội, Việt Nam",
        website: "github.com/thaovy-ai",
        linkedin: "linkedin.com/in/thaovy-ai",
      },
      summary:
        "Kỹ sư AI/Data với 4 năm kinh nghiệm xây dựng hệ thống RAG/LLM, luồng xử lý dữ liệu lớn và triển khai mô hình Machine Learning lên môi trường production.",
      skillGroups: [
        { category: "AI & LLM", items: ["Gemini API", "OpenAI", "LangChain", "RAG", "Prompt Engineering"] },
        { category: "ML & Data", items: ["Python", "PyTorch", "Scikit-learn", "SQL", "Pandas"] },
        { category: "Data Engineering", items: ["Apache Airflow", "Spark", "BigQuery", "Vector DB (Qdrant)"] },
        { category: "MLOps", items: ["Docker", "FastAPI", "MLflow", "GCP Vertex AI"] },
      ],
      experiences: [
        {
          company: "Công ty AI Solutions Việt Nam",
          role: "AI Engineer",
          period: "01/2023 – Hiện tại",
          location: "Hà Nội",
          highlights: [
            "Xây dựng trợ lý tri thức nội bộ (RAG) trên 100.000+ tài liệu giúp giảm 60% thời gian tra cứu của nhân viên.",
            "Thiết kế pipeline đánh giá tự động chất lượng câu trả lời LLM, tăng độ chính xác từ 76% lên 92%.",
          ],
        },
      ],
      projects: [
        {
          name: "Hệ thống Trích xuất & Phân loại Hóa đơn Tự động",
          role: "Lead AI Engineer",
          period: "2024",
          techStack: "Python, Multimodal LLM, FastAPI, PostgreSQL",
          description: "Tự động hóa 85% quy trình nhập liệu hóa đơn cho bộ phận kế toán.",
        },
      ],
      education: [
        {
          school: "Đại học Bách Khoa Hà Nội",
          degree: "Kỹ sư Khoa học Dữ liệu & Trí tuệ Nhân tạo",
          period: "2017 – 2021",
          details: "GPA: 3.6/4.0",
        },
      ],
      certifications: [
        { name: "Google Cloud Professional Machine Learning Engineer", issuer: "Google Cloud", year: "2024" },
      ],
      languages: [
        { name: "Tiếng Việt", level: "Bản ngữ" },
        { name: "Tiếng Anh", level: "Thành thạo (TOEIC 880)" },
      ],
    },
    en: {
      personalInfo: {
        fullName: "Vy Thao Tran",
        jobTitle: "AI & Data Engineer",
        email: "vy.tran@example.com",
        phone: "+84 912 345 678",
        location: "Hanoi, Vietnam",
        website: "github.com/thaovy-ai",
        linkedin: "linkedin.com/in/thaovy-ai",
      },
      summary:
        "AI & Data Engineer with 4 years of experience building production RAG/LLM applications, scalable data pipelines, and end-to-end Machine Learning workflows.",
      skillGroups: [
        { category: "AI & LLMs", items: ["Gemini API", "OpenAI", "LangChain", "RAG", "Prompt Engineering"] },
        { category: "ML & Analytics", items: ["Python", "PyTorch", "Scikit-learn", "SQL", "Pandas"] },
        { category: "Data Engineering", items: ["Apache Airflow", "Spark", "BigQuery", "Vector DB (Qdrant)"] },
        { category: "MLOps", items: ["Docker", "FastAPI", "MLflow", "GCP Vertex AI"] },
      ],
      experiences: [
        {
          company: "AI Solutions Vietnam",
          role: "AI Engineer",
          period: "Jan 2023 – Present",
          location: "Hanoi",
          highlights: [
            "Built an enterprise RAG knowledge assistant over 100,000+ internal documents, cutting lookup time by 60%.",
            "Designed automated LLM evaluation pipelines, improving grounded answer accuracy from 76% to 92%.",
          ],
        },
      ],
      projects: [
        {
          name: "Automated Invoice Extraction & Classification",
          role: "Lead AI Engineer",
          period: "2024",
          techStack: "Python, Multimodal LLM, FastAPI, PostgreSQL",
          description: "Automated 85% of manual invoice data entry for the accounting department.",
        },
      ],
      education: [
        {
          school: "Hanoi University of Science and Technology",
          degree: "B.Eng. in Data Science & Artificial Intelligence",
          period: "2017 – 2021",
          details: "GPA: 3.6/4.0",
        },
      ],
      certifications: [
        { name: "Google Cloud Professional Machine Learning Engineer", issuer: "Google Cloud", year: "2024" },
      ],
      languages: [
        { name: "Vietnamese", level: "Native" },
        { name: "English", level: "Fluent (TOEIC 880)" },
      ],
    },
  },
  {
    slug: "it-devops-cloud-ats",
    name: "IT DevOps / Cloud — Minimal ATS",
    domain: "IT",
    subDomain: "DevOps / Cloud / SRE",
    layoutKey: "minimal-ats",
    descriptionVi:
      "Mẫu 1 cột chuẩn ATS cho kỹ sư DevOps/Cloud, nhấn mạnh hạ tầng, Kubernetes, IaC và bảo mật hệ thống.",
    descriptionEn:
      "Clean single-column ATS layout for DevOps/Cloud Engineers focusing on infrastructure, Kubernetes, IaC, and reliability.",
    vi: {
      personalInfo: {
        fullName: "Lê Quốc Bảo",
        jobTitle: "DevOps & Cloud Engineer",
        email: "bao.le@example.com",
        phone: "0988 776 655",
        location: "Đà Nẵng, Việt Nam",
        website: "",
        linkedin: "linkedin.com/in/quocbao-devops",
      },
      summary:
        "Kỹ sư DevOps/Cloud tập trung vào tự động hóa hạ tầng (IaC), vận hành Kubernetes đa vùng và tối ưu chi phí đám mây AWS/GCP.",
      skillGroups: [
        { category: "Cloud Platforms", items: ["AWS (EKS, RDS, VPC)", "GCP", "Cloudflare"] },
        { category: "Container & Orchestration", items: ["Docker", "Kubernetes", "Helm", "ArgoCD"] },
        { category: "IaC & CI/CD", items: ["Terraform", "Ansible", "GitHub Actions", "GitLab CI"] },
        { category: "Monitoring & Security", items: ["Prometheus", "Grafana", "ELK", "IAM / Zero Trust"] },
      ],
      experiences: [
        {
          company: "Công ty CloudTech Global",
          role: "DevOps Engineer",
          period: "04/2022 – Hiện tại",
          location: "Đà Nẵng",
          highlights: [
            "Chuẩn hóa 100% hạ tầng AWS bằng Terraform, rút ngắn thời gian dựng môi trường mới từ 2 ngày xuống 20 phút.",
            "Tối ưu cụm Kubernetes và chính sách autoscaling giúp tiết kiệm 28% chi phí cloud hàng tháng.",
          ],
        },
      ],
      projects: [],
      education: [
        {
          school: "Đại học Bách Khoa Đà Nẵng",
          degree: "Kỹ sư Công nghệ Thông tin",
          period: "2017 – 2021",
          details: "",
        },
      ],
      certifications: [
        { name: "Certified Kubernetes Administrator (CKA)", issuer: "CNCF", year: "2024" },
      ],
      languages: [
        { name: "Tiếng Việt", level: "Bản ngữ" },
        { name: "Tiếng Anh", level: "Đọc hiểu & giao tiếp kỹ thuật tốt" },
      ],
    },
    en: {
      personalInfo: {
        fullName: "Bao Quoc Le",
        jobTitle: "DevOps & Cloud Engineer",
        email: "bao.le@example.com",
        phone: "+84 988 776 655",
        location: "Da Nang, Vietnam",
        website: "",
        linkedin: "linkedin.com/in/quocbao-devops",
      },
      summary:
        "DevOps & Cloud Engineer specializing in Infrastructure as Code (IaC), multi-region Kubernetes operations, and cloud cost optimization across AWS and GCP.",
      skillGroups: [
        { category: "Cloud Platforms", items: ["AWS (EKS, RDS, VPC)", "GCP", "Cloudflare"] },
        { category: "Container & Orchestration", items: ["Docker", "Kubernetes", "Helm", "ArgoCD"] },
        { category: "IaC & CI/CD", items: ["Terraform", "Ansible", "GitHub Actions", "GitLab CI"] },
        { category: "Observability & Security", items: ["Prometheus", "Grafana", "ELK", "IAM / Zero Trust"] },
      ],
      experiences: [
        {
          company: "CloudTech Global",
          role: "DevOps Engineer",
          period: "Apr 2022 – Present",
          location: "Da Nang",
          highlights: [
            "Codified 100% of AWS infrastructure with Terraform, reducing environment provisioning from 2 days to 20 minutes.",
            "Right-sized Kubernetes clusters and autoscaling policies, reducing monthly cloud spend by 28%.",
          ],
        },
      ],
      projects: [],
      education: [
        {
          school: "Da Nang University of Science and Technology",
          degree: "B.Eng. in Information Technology",
          period: "2017 – 2021",
          details: "",
        },
      ],
      certifications: [
        { name: "Certified Kubernetes Administrator (CKA)", issuer: "CNCF", year: "2024" },
      ],
      languages: [
        { name: "Vietnamese", level: "Native" },
        { name: "English", level: "Technical Working Proficiency" },
      ],
    },
  },
  {
    slug: "accounting-finance-ats",
    name: "Kế toán – Tài chính — Minimal ATS",
    domain: "ACCOUNTING",
    subDomain: "Kế toán tổng hợp / Tài chính",
    layoutKey: "minimal-ats",
    descriptionVi:
      "Mẫu chuẩn mực, rõ ràng tập trung vào chuẩn mực kế toán VAS/IFRS, báo cáo thuế, phần mềm ERP và kiểm soát nội bộ.",
    descriptionEn:
      "Structured ATS layout emphasizing VAS/IFRS compliance, tax reporting, ERP systems, and financial control.",
    vi: {
      personalInfo: {
        fullName: "Phạm Thị Thu Hà",
        jobTitle: "Kế toán Tổng hợp (General Accountant)",
        email: "thuha.acc@example.com",
        phone: "0934 567 890",
        location: "TP. Hồ Chí Minh, Việt Nam",
        website: "",
        linkedin: "linkedin.com/in/thuha-accounting",
      },
      summary:
        "Kế toán tổng hợp với 5 năm kinh nghiệm lập báo cáo tài chính, quyết toán thuế GTGT/TNDN/TNCN và kiểm soát dòng tiền cho doanh nghiệp thương mại & dịch vụ.",
      skillGroups: [
        { category: "Nghiệp vụ Kế toán & Thuế", items: ["Chuẩn mực VAS / IFRS", "Báo cáo tài chính", "Kê khai & Quyết toán thuế", "Kiểm soát chi phí"] },
        { category: "Phần mềm & Công cụ", items: ["MISA AMIS", "FAST Accounting", "SAP B1", "Excel nâng cao (Pivot, Power Query)"] },
        { category: "Kỹ năng bổ trợ", items: ["Phân tích dòng tiền", "Đối chiếu công nợ", "Làm việc với Kiểm toán & Cơ quan thuế"] },
      ],
      experiences: [
        {
          company: "Công ty TNHH Thương mại Quốc tế Minh Anh",
          role: "Kế toán Tổng hợp",
          period: "02/2022 – Hiện tại",
          location: "TP. Hồ Chí Minh",
          highlights: [
            "Chịu trách nhiệm khóa sổ định kỳ và lập báo cáo tài chính tháng/quý/năm đúng hạn 100% không sai sót trọng yếu.",
            "Tối ưu quy trình đối chiếu hóa đơn điện tử bằng Power Query, rút ngắn 3 ngày công mỗi kỳ khóa sổ.",
            "Phối hợp trực tiếp với đơn vị kiểm toán độc lập hoàn tất báo cáo kiểm toán thường niên.",
          ],
        },
      ],
      projects: [],
      education: [
        {
          school: "Đại học Kinh tế TP.HCM (UEH)",
          degree: "Cử nhân Kế toán – Kiểm toán",
          period: "2016 – 2020",
          details: "Loại Giỏi (GPA 3.5/4.0)",
        },
      ],
      certifications: [
        { name: "Chứng chỉ Kế toán trưởng", issuer: "Bộ Tài chính", year: "2024" },
        { name: "ACCA (F1 – F7)", issuer: "ACCA Global", year: "2023" },
      ],
      languages: [
        { name: "Tiếng Việt", level: "Bản ngữ" },
        { name: "Tiếng Anh", level: "Tiếng Anh chuyên ngành Kế toán – Tài chính" },
      ],
    },
    en: {
      personalInfo: {
        fullName: "Ha Thu Thi Pham",
        jobTitle: "General Accountant",
        email: "thuha.acc@example.com",
        phone: "+84 934 567 890",
        location: "Ho Chi Minh City, Vietnam",
        website: "",
        linkedin: "linkedin.com/in/thuha-accounting",
      },
      summary:
        "General Accountant with 5 years of experience in statutory financial reporting, VAT/CIT/PIT tax compliance, and cash-flow control for trading and service enterprises.",
      skillGroups: [
        { category: "Accounting & Tax", items: ["VAS / IFRS Standards", "Financial Statements", "Tax Filing & Finalization", "Cost Control"] },
        { category: "ERP & Tools", items: ["MISA AMIS", "FAST Accounting", "SAP Business One", "Advanced Excel (Pivot, Power Query)"] },
        { category: "Core Strengths", items: ["Cash Flow Analysis", "AR/AP Reconciliation", "External Audit & Tax Authority Liaison"] },
      ],
      experiences: [
        {
          company: "Minh Anh International Trading Co., Ltd.",
          role: "General Accountant",
          period: "Feb 2022 – Present",
          location: "Ho Chi Minh City",
          highlights: [
            "Managed monthly, quarterly, and annual book closings with 100% on-time statutory reporting and zero material audit adjustments.",
            "Automated e-invoice reconciliation using Excel Power Query, saving 3 workdays per closing cycle.",
            "Served as primary point of contact for external auditors during annual statutory audits.",
          ],
        },
      ],
      projects: [],
      education: [
        {
          school: "University of Economics Ho Chi Minh City (UEH)",
          degree: "B.A. in Accounting & Auditing",
          period: "2016 – 2020",
          details: "Honors (GPA 3.5/4.0)",
        },
      ],
      certifications: [
        { name: "Chief Accountant Certificate", issuer: "Ministry of Finance Vietnam", year: "2024" },
        { name: "ACCA (F1 – F7 Completed)", issuer: "ACCA Global", year: "2023" },
      ],
      languages: [
        { name: "Vietnamese", level: "Native" },
        { name: "English", level: "Business & Financial English" },
      ],
    },
  },
  {
    slug: "hr-talent-modern",
    name: "Nhân sự (HR / TA / C&B) — Modern 2-Col",
    domain: "HR",
    subDomain: "HRBP / Tuyển dụng / C&B",
    layoutKey: "modern-two-col",
    descriptionVi:
      "Mẫu 2 cột cân đối cho ngành Nhân sự, làm rõ năng lực tuyển dụng, C&B, luật lao động và hệ thống HRIS.",
    descriptionEn:
      "Balanced two-column layout for HR professionals highlighting Talent Acquisition, C&B, Labor Law, and HRIS.",
    vi: {
      personalInfo: {
        fullName: "Đỗ Ngọc Lan",
        jobTitle: "Chuyên viên Nhân sự Tổng hợp (HRBP / TA)",
        email: "ngoclan.hr@example.com",
        phone: "0977 112 233",
        location: "Hà Nội, Việt Nam",
        website: "",
        linkedin: "linkedin.com/in/ngoclan-hr",
      },
      summary:
        "Chuyên viên Nhân sự với 4+ năm kinh nghiệm tuyển dụng khối Tech & Văn phòng, vận hành C&B và xây dựng trải nghiệm nhân viên tại doanh nghiệp quy mô 200–500 nhân sự.",
      skillGroups: [
        { category: "Tuyển dụng & Thương hiệu", items: ["Tech & Mass Recruitment", "Boolean Search / Headhunting", "Employer Branding", "Onboarding"] },
        { category: "C&B & Pháp lý", items: ["Luật Lao động Việt Nam", "BHXH & Thuế TNCN", "Chính sách lương thưởng", "Đánh giá KPI/OKR"] },
        { category: "Công cụ HRIS", items: ["Base HRM", "MISA AMIS HRM", "LinkedIn Recruiter", "Excel / Looker Studio"] },
      ],
      experiences: [
        {
          company: "Tập đoàn Dịch vụ Số Delta",
          role: "Senior HR Executive (HRBP)",
          period: "05/2022 – Hiện tại",
          location: "Hà Nội",
          highlights: [
            "Tuyển dụng thành công 65+ vị trí/năm (bao gồm 25 kỹ sư CNTT) với tỷ lệ vượt thử việc đạt 91%.",
            "Triển khai quy trình Onboarding chuẩn hóa giúp giảm tỷ lệ nghỉ việc trong 6 tháng đầu từ 18% xuống 8%.",
          ],
        },
      ],
      projects: [],
      education: [
        {
          school: "Đại học Kinh tế Quốc dân (NEU)",
          degree: "Cử nhân Quản trị Nhân lực",
          period: "2016 – 2020",
          details: "GPA: 3.45/4.0",
        },
      ],
      certifications: [
        { name: "SHRM-CP (Certified Professional)", issuer: "SHRM", year: "2024" },
      ],
      languages: [
        { name: "Tiếng Việt", level: "Bản ngữ" },
        { name: "Tiếng Anh", level: "Giao tiếp & phỏng vấn song ngữ" },
      ],
    },
    en: {
      personalInfo: {
        fullName: "Lan Ngoc Do",
        jobTitle: "HR Generalist (HRBP & Talent Acquisition)",
        email: "ngoclan.hr@example.com",
        phone: "+84 977 112 233",
        location: "Hanoi, Vietnam",
        website: "",
        linkedin: "linkedin.com/in/ngoclan-hr",
      },
      summary:
        "HR Specialist with 4+ years of experience in Tech & Corporate Talent Acquisition, C&B operations, and employee engagement across 200–500 headcount organizations.",
      skillGroups: [
        { category: "Talent Acquisition", items: ["Tech & Volume Hiring", "Boolean Search / Sourcing", "Employer Branding", "Onboarding"] },
        { category: "C&B & Compliance", items: ["Vietnam Labor Code", "Social Insurance & PIT", "Compensation Benchmarking", "KPI/OKR Reviews"] },
        { category: "HRIS & Analytics", items: ["Base HRM", "MISA AMIS HRM", "LinkedIn Recruiter", "Excel / Looker Studio"] },
      ],
      experiences: [
        {
          company: "Delta Digital Services Group",
          role: "Senior HR Executive (HRBP)",
          period: "May 2022 – Present",
          location: "Hanoi",
          highlights: [
            "Successfully closed 65+ hires annually (including 25 tech roles) with a 91% probation pass rate.",
            "Redesigned structured onboarding journeys, reducing first-6-month attrition from 18% to 8%.",
          ],
        },
      ],
      projects: [],
      education: [
        {
          school: "National Economics University (NEU)",
          degree: "B.A. in Human Resource Management",
          period: "2016 – 2020",
          details: "GPA: 3.45/4.0",
        },
      ],
      certifications: [
        { name: "SHRM-CP (Certified Professional)", issuer: "SHRM", year: "2024" },
      ],
      languages: [
        { name: "Vietnamese", level: "Native" },
        { name: "English", level: "Bilingual Interviewing & Business Fluency" },
      ],
    },
  },
  {
    slug: "sales-b2b-executive",
    name: "Sales / Kinh doanh B2B — Executive Clean",
    domain: "SALES",
    subDomain: "B2B Sales / Account Manager / BD",
    layoutKey: "executive-clean",
    descriptionVi:
      "Mẫu tinh gọn nhấn mạnh kỹ năng bán hàng, quản trị pipeline, CRM và các con số doanh thu đạt được.",
    descriptionEn:
      "Executive clean layout highlighting sales methodology, pipeline management, CRM, and quota attainment metrics.",
    vi: {
      personalInfo: {
        fullName: "Hoàng Gia Huy",
        jobTitle: "Senior B2B Sales / Account Manager",
        email: "giahuy.sales@example.com",
        phone: "0903 888 999",
        location: "TP. Hồ Chí Minh, Việt Nam",
        website: "",
        linkedin: "linkedin.com/in/giahuy-b2b",
      },
      summary:
        "Chuyên viên Kinh doanh B2B với 5 năm kinh nghiệm phát triển thị trường phần mềm SaaS & giải pháp doanh nghiệp, liên tục vượt 115–130% chỉ tiêu doanh số.",
      skillGroups: [
        { category: "Kỹ năng Bán hàng B2B", items: ["Consultative Selling", "Đàm phán hợp đồng Enterprise", "Quản trị Pipeline", "Upsell & Cross-sell"] },
        { category: "CRM & Phân tích", items: ["HubSpot CRM", "Salesforce", "Dự báo doanh thu", "Thuyết trình C-Level"] },
        { category: "Phát triển Khách hàng", items: ["Key Account Management", "Cold Outreach", "Xây dựng mạng lưới đối tác"] },
      ],
      experiences: [
        {
          company: "Công ty Giải pháp SaaS Nova",
          role: "Senior Account Manager",
          period: "03/2022 – Hiện tại",
          location: "TP. Hồ Chí Minh",
          highlights: [
            "Đạt 128% KPI doanh thu năm 2024 (tổng giá trị hợp đồng mới 12 tỷ VNĐ) từ 35 khách hàng doanh nghiệp.",
            "Nâng tỷ lệ gia hạn hợp đồng (Retention Rate) nhóm khách hàng trọng điểm lên 94%.",
          ],
        },
      ],
      projects: [],
      education: [
        {
          school: "Đại học Ngoại Thương (FTU2)",
          degree: "Cử nhân Kinh tế Đối ngoại",
          period: "2016 – 2020",
          details: "",
        },
      ],
      certifications: [
        { name: "HubSpot Inbound Sales Certification", issuer: "HubSpot Academy", year: "2023" },
      ],
      languages: [
        { name: "Tiếng Việt", level: "Bản ngữ" },
        { name: "Tiếng Anh", level: "Thương mại & đàm phán (IELTS 6.5)" },
      ],
    },
    en: {
      personalInfo: {
        fullName: "Huy Gia Hoang",
        jobTitle: "Senior B2B Sales / Account Manager",
        email: "giahuy.sales@example.com",
        phone: "+84 903 888 999",
        location: "Ho Chi Minh City, Vietnam",
        website: "",
        linkedin: "linkedin.com/in/giahuy-b2b",
      },
      summary:
        "Results-driven B2B Sales & Account Manager with 5 years of experience selling SaaS and enterprise solutions, consistently achieving 115–130% of annual revenue quota.",
      skillGroups: [
        { category: "B2B Sales Methodology", items: ["Consultative Selling", "Enterprise Negotiation", "Pipeline Management", "Upsell & Cross-sell"] },
        { category: "CRM & Analytics", items: ["HubSpot CRM", "Salesforce", "Revenue Forecasting", "Executive Pitching"] },
        { category: "Account Growth", items: ["Key Account Management", "Outbound Prospecting", "Strategic Partnerships"] },
      ],
      experiences: [
        {
          company: "Nova SaaS Solutions",
          role: "Senior Account Manager",
          period: "Mar 2022 – Present",
          location: "Ho Chi Minh City",
          highlights: [
            "Achieved 128% of 2024 annual revenue quota ($480K+ ARR) across 35 mid-market and enterprise accounts.",
            "Maintained a 94% net retention rate across managed strategic accounts through quarterly business reviews.",
          ],
        },
      ],
      projects: [],
      education: [
        {
          school: "Foreign Trade University (FTU2)",
          degree: "B.A. in International Economics",
          period: "2016 – 2020",
          details: "",
        },
      ],
      certifications: [
        { name: "HubSpot Inbound Sales Certification", issuer: "HubSpot Academy", year: "2023" },
      ],
      languages: [
        { name: "Vietnamese", level: "Native" },
        { name: "English", level: "Business & Negotiation (IELTS 6.5)" },
      ],
    },
  },
];

async function main() {
  console.log("Seeding CV-Lab SQLite database...");

  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "Admin@123456";
  const adminHash = await bcrypt.hash(adminPassword, 10);

  await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      fullName: "Quản trị viên Hệ thống",
      passwordHash: adminHash,
      role: "ADMIN",
      isActive: true,
      mustChangePassword: false,
      totpEnabled: false,
    },
  });

  const demoHash = await bcrypt.hash("User@123456", 10);
  await prisma.user.upsert({
    where: { username: "demo" },
    update: {},
    create: {
      username: "demo",
      fullName: "Người dùng Demo",
      passwordHash: demoHash,
      role: "USER",
      isActive: true,
      mustChangePassword: false,
      totpEnabled: false,
    },
  });

  for (const tpl of TEMPLATES) {
    await prisma.template.upsert({
      where: { slug: tpl.slug },
      update: {
        name: tpl.name,
        domain: tpl.domain,
        subDomain: tpl.subDomain,
        layoutKey: tpl.layoutKey,
        descriptionVi: tpl.descriptionVi,
        descriptionEn: tpl.descriptionEn,
        defaultContentVi: JSON.stringify(tpl.vi),
        defaultContentEn: JSON.stringify(tpl.en),
      },
      create: {
        slug: tpl.slug,
        name: tpl.name,
        domain: tpl.domain,
        subDomain: tpl.subDomain,
        layoutKey: tpl.layoutKey,
        descriptionVi: tpl.descriptionVi,
        descriptionEn: tpl.descriptionEn,
        defaultContentVi: JSON.stringify(tpl.vi),
        defaultContentEn: JSON.stringify(tpl.en),
        isActive: true,
      },
    });
  }

  console.log("Seed completed!");
  console.log("Default Admin: admin / " + adminPassword);
  console.log("Demo User:     demo  / User@123456");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
