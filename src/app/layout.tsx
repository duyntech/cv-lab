import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CV-Lab — Quản lý CV Templates Song ngữ VI/EN",
  description:
    "Công cụ quản lý CV templates tập trung vào kỹ năng, song ngữ VI/EN, AI hỗ trợ đánh giá, quản lý biến thể/version và xuất PDF/DOCX.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#015C92",
};

const THEME_INIT = `(function(){try{var t=localStorage.getItem("cvlab:theme")||"system";var d=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        {/* Apply saved theme before first paint to avoid a light→dark flash */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
