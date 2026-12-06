# CV-Lab

Công cụ quản lý CV song ngữ **Tiếng Việt / English**, tập trung vào kỹ năng, có AI hỗ trợ.
Một CV có thể có nhiều **phiên bản** (version) và nhiều **biến thể** (variant) theo từng vị trí ứng tuyển, và xuất được ra **PDF / DOCX**.

## Tính năng

- **Soạn CV song ngữ:** soạn song song bản VI và EN, xem trước trực tiếp theo 4 mẫu trình bày (Skill-Matrix, Hiện đại 2 cột, Tối giản ATS, Executive).
- **AI:**
  - Tạo CV từ đoạn tóm tắt kinh nghiệm.
  - Dịch VI ↔ EN.
  - Viết lại phần tóm tắt.
  - Chấm điểm CV (tổng thể, ATS, kỹ năng, thành tích).
  - **Đối chiếu với JD:** chấm độ phù hợp, liệt kê kỹ năng còn thiếu, gợi ý chỉnh sửa. Gợi ý có thể áp dụng vào CV hiện tại hoặc tạo thành biến thể riêng. AI không được thêm kỹ năng không có trong CV.
  - Hỗ trợ Gemini (mặc định), OpenAI, Anthropic Claude và API tương thích OpenAI (OpenRouter, Ollama…).
- **Phiên bản & biến thể:**
  - Lưu mốc phiên bản và khôi phục.
  - So sánh 2 phiên bản, tô thay đổi theo từng từ.
  - Nhân bản CV thành biến thể.
- **Soạn thảo:**
  - Tự động lưu, lưu nhanh bằng `Ctrl+S`, cảnh báo khi rời trang mà chưa lưu.
  - Đổi thứ tự các mục bằng nút lên/xuống.
- **Xuất file:** xem trước đúng file PDF do server tạo trước khi tải về; xuất DOCX.
- **Bảo mật:**
  - Đăng nhập bằng JWT cookie.
  - Xác thực 2 lớp (TOTP, Google Authenticator) kèm mã dự phòng.
  - API key của AI được mã hóa AES trước khi lưu vào DB.
- **Quản trị (Admin):** tạo và khóa tài khoản, đặt lại mật khẩu, reset 2FA, quản lý thư viện mẫu.
- **Giao diện:** tông xanh thương hiệu, sidebar thu gọn được, dùng tốt trên mobile, có chế độ Sáng / Tối / Theo hệ thống.

## Công nghệ

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Prisma 6 + SQLite · Zod · puppeteer-core (PDF) · docx · jose (JWT) · otpauth (2FA)

## Yêu cầu

- **Node.js** 20 trở lên.
- **Google Chrome hoặc Microsoft Edge** cài trên máy chạy server, dùng để xuất PDF. App tự dò các đường dẫn cài đặt mặc định trên Windows và Linux. Nếu không tìm thấy, hãy đặt `CHROME_EXECUTABLE_PATH`.

## Cài đặt & chạy

```bash
npm install

# 1. Tạo file .env (xem bảng biến môi trường bên dưới)

# 2. Tạo database SQLite và nạp dữ liệu mẫu
npm run db:push
npm run db:seed

# 3. Chạy môi trường dev
npm run dev
```

Mở http://localhost:3000.

### Tài khoản mặc định (sau khi seed)

| Tài khoản | Mật khẩu                                         | Vai trò |
| --------- | ------------------------------------------------ | ------- |
| `admin`   | `Admin@123456` (hoặc giá trị `SEED_ADMIN_PASSWORD`) | ADMIN   |
| `demo`    | `User@123456`                                    | USER    |

> ⚠️ Hãy đổi mật khẩu các tài khoản này trước khi triển khai ở bất kỳ đâu ngoài máy cá nhân.

## Biến môi trường

| Biến                     | Bắt buộc | Mô tả |
| ------------------------ | -------- | ----- |
| `DATABASE_URL`           | ✅       | Chuỗi kết nối SQLite, ví dụ `file:./dev.db` (đường dẫn tính từ thư mục `prisma/`). |
| `JWT_SECRET`             | ✅*      | Khóa ký phiên đăng nhập. Nếu bỏ trống, app dùng một giá trị mặc định chỉ hợp cho dev. |
| `APP_ENCRYPTION_KEY`     | ✅*      | Khóa AES-256 để mã hóa API key của AI, dạng **64 ký tự hex**. Nếu bỏ trống, khóa được suy ra từ `JWT_SECRET` (chỉ nên dùng khi dev). |
| `GEMINI_API_KEY`         |          | Key Gemini dùng chung cho cả hệ thống, dùng khi người dùng chưa nhập key riêng trong **Cài đặt**. |
| `CHROME_EXECUTABLE_PATH` |          | Đường dẫn tới Chrome/Edge để xuất PDF, khi app không tự tìm được. |
| `SEED_ADMIN_PASSWORD`    |          | Mật khẩu cho tài khoản `admin` khi chạy seed. |

\* Bắt buộc khi chạy production.

Ví dụ `.env`:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="thay-bang-chuoi-ngau-nhien-dai"
APP_ENCRYPTION_KEY="<64 ký tự hex>"
GEMINI_API_KEY=""
```

Tạo nhanh khóa hex:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

> Nếu đổi `APP_ENCRYPTION_KEY` sau khi đã có dữ liệu, các API key đã lưu sẽ không giải mã được nữa và người dùng phải nhập lại.

## Scripts

| Lệnh                 | Mô tả |
| -------------------- | ----- |
| `npm run dev`        | Chạy server dev |
| `npm run build`      | Build bản production |
| `npm run start`      | Chạy bản production đã build |
| `npm run typecheck`  | Kiểm tra kiểu TypeScript |
| `npm run db:push`    | Đồng bộ `prisma/schema.prisma` vào database |
| `npm run db:seed`    | Nạp tài khoản và các mẫu CV mặc định |
| `npm run db:studio`  | Mở Prisma Studio để xem và sửa dữ liệu |

## Cấu trúc thư mục

```
prisma/
  schema.prisma          # User, CvTemplate, CvDocument, CvVersion, AiProviderConfig, AiReviewLog…
  seed.ts                # Tài khoản mặc định + thư viện mẫu CV
src/
  app/
    (auth)/login/        # Đăng nhập + bước 2FA
    (dashboard)/         # Danh sách CV, trình biên tập, tạo bằng AI, mẫu, cài đặt, admin
    api/                 # Route handlers: auth, cvs, versions, export, ai, admin
    globals.css          # Bảng màu brand-* và chế độ tối
  components/
    AppShell.tsx         # Sidebar (thu gọn được) + menu mobile
    cv-templates/        # CvPreview: xem trước CV trên web
    ui/                  # Dialog (confirm/prompt), Modal
    VersionCompare.tsx   # So sánh phiên bản
    JdMatchModal.tsx     # Đối chiếu JD
  lib/
    ai/                  # Chọn nhà cung cấp AI, gọi API, prompt
    export/              # Render HTML → PDF (puppeteer), DOCX
    cv-schema.ts         # Schema nội dung CV (Zod)
    cv-diff.ts           # Thuật toán so sánh nội dung CV
```

## Ghi chú cho người phát triển

- **Màu sắc:** dùng thang `brand-50` … `brand-950` định nghĩa trong `globals.css`. Không dùng `sky-*` hay `indigo-*` cho giao diện app.
- **Chế độ tối:** được làm bằng cách đổi biến màu (`slate`, `white`, các tông nhạt) ngay trên `<body>`, nên phần lớn component không cần thêm class `dark:`. Vùng nào phải giữ màu gốc (giấy CV, sidebar, trang đăng nhập) thì gắn class `keep-colors`.
- **Xem trước và file xuất:** `CvPreview.tsx` (web) và `lib/export/html-renderer.ts` (PDF) là hai bản render riêng. Khi sửa bố cục hoặc màu của một mẫu CV, phải sửa cả hai cho khớp.
- **Hộp thoại:** không dùng `window.prompt/confirm`. Hãy dùng `useDialog()` trong `components/ui/Dialog.tsx`.
