# CV-Lab

A skill-focused, bilingual (**Vietnamese / English**) CV management tool with AI assistance.
Each CV supports multiple **versions** and **variants** tailored to different job applications, and can be exported to **PDF / DOCX**.

## Features

- **Bilingual CV Editor:** Edit Vietnamese (VI) and English (EN) versions side by side with real-time live preview across 4 layouts (Skill-Matrix, Modern Two-Column, Minimal ATS, Executive).
- **AI Assistance:**
  - Generate a CV from a free-form experience summary.
  - Bidirectional VI ↔ EN translation.
  - Rewrite the professional summary.
  - Score & review CVs (Overall, ATS readiness, Skills, Impact).
  - **JD Matching:** Score job fit, list missing skills, and suggest tailored edits. Suggestions can be applied to the current CV or saved as a separate variant. AI is instructed not to fabricate skills absent from the CV.
  - Supports Google Gemini (default), OpenAI, Anthropic Claude, and OpenAI-compatible APIs (OpenRouter, Ollama, etc.).
- **Versions & Variants:**
  - Save version snapshots and restore any previous version.
  - Compare two versions with word-level diff highlighting.
  - Clone a CV into a new variant.
- **Editing Experience:**
  - Auto-save, quick save with `Ctrl+S`, and unsaved-changes warning before leaving the page.
  - Reorder items with up/down controls.
- **Export:** Preview the exact server-generated PDF before downloading; export to DOCX.
- **Security:**
  - JWT HttpOnly cookie authentication.
  - Two-Factor Authentication (TOTP, Google Authenticator) with backup codes.
  - AI API keys encrypted with AES before being stored in the database.
- **Admin Console:** Create and lock/unlock accounts, reset passwords, reset 2FA, and manage the template library.
- **UI & Theme:** Brand blue palette, collapsible sidebar, mobile-friendly layout, and Light / Dark / System theme modes.

## Tech Stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Prisma 6 + SQLite · Zod · puppeteer-core (PDF) · docx · jose (JWT) · otpauth (2FA)

## Prerequisites

- **Node.js** 20 or higher.
- **Google Chrome or Microsoft Edge** installed on the server machine for PDF export. The app auto-detects default installation paths on Windows and Linux. If not found, set `CHROME_EXECUTABLE_PATH`.

## Setup & Running Locally

```bash
npm install

# 1. Create a .env file (see the Environment Variables table below)

# 2. Initialize the SQLite database and seed sample data
npm run db:push
npm run db:seed

# 3. Start the development server
npm run dev
```

Open http://localhost:3000.

### Default Accounts (after seeding)

| Username | Password                                          | Role  |
| -------- | ------------------------------------------------- | ----- |
| `admin`  | `Admin@123456` (or the `SEED_ADMIN_PASSWORD` env) | ADMIN |
| `demo`   | `User@123456`                                     | USER  |

> ⚠️ Change these default passwords before deploying anywhere outside your local machine.

## Environment Variables

| Variable                 | Required | Description |
| ------------------------ | -------- | ----------- |
| `DATABASE_URL`           | ✅       | SQLite connection string, e.g. `file:./dev.db` (path relative to the `prisma/` directory). |
| `JWT_SECRET`             | ✅*      | Secret key for signing login sessions. Falls back to a dev-only default if omitted. |
| `APP_ENCRYPTION_KEY`     | ✅*      | AES-256 key for encrypting AI API keys (**64 hex characters**). Derived from `JWT_SECRET` if omitted (dev only). |
| `GEMINI_API_KEY`         |          | System-wide fallback Gemini API key used when a user has not entered their own key in **Settings**. |
| `CHROME_EXECUTABLE_PATH` |          | Path to Chrome/Edge executable for PDF export if auto-detection fails. |
| `SEED_ADMIN_PASSWORD`    |          | Password for the default `admin` account when running the seed script. |

\* Required in production.

Example `.env`:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="replace-with-a-long-random-string"
APP_ENCRYPTION_KEY="<64 hex characters>"
GEMINI_API_KEY=""
```

Generate a random 64-character hex key:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

> Changing `APP_ENCRYPTION_KEY` after data has been saved will prevent existing stored API keys from being decrypted; users will need to re-enter them.

## Scripts

| Command             | Description |
| ------------------- | ----------- |
| `npm run dev`       | Start the development server |
| `npm run build`     | Build for production |
| `npm run start`     | Start the built production server |
| `npm run typecheck` | Run TypeScript type checking |
| `npm run db:push`   | Sync `prisma/schema.prisma` to the database |
| `npm run db:seed`   | Seed default accounts and CV templates |
| `npm run db:studio` | Open Prisma Studio to inspect and edit data |

## Project Structure

```
prisma/
  schema.prisma          # User, CvTemplate, CvDocument, CvVersion, AiProviderConfig, AiReviewLog…
  seed.ts                # Default accounts + CV template library
src/
  app/
    (auth)/login/        # Login + 2FA verification step
    (dashboard)/         # CV list, editor, AI generator, templates, settings, admin
    api/                 # Route handlers: auth, cvs, versions, export, ai, admin
    globals.css          # brand-* color palette and dark mode variables
  components/
    AppShell.tsx         # Collapsible sidebar + mobile navigation
    cv-templates/        # CvPreview: live web CV preview
    ui/                  # Dialog (confirm/prompt), Modal
    VersionCompare.tsx   # Version diff comparison
    JdMatchModal.tsx     # JD matching modal
  lib/
    ai/                  # AI provider resolver, API calls, prompts
    export/              # HTML → PDF (puppeteer), DOCX generators
    cv-schema.ts         # CV content schema (Zod)
    cv-diff.ts           # CV content diff algorithm
```

## Developer Notes

- **Colors:** Use the `brand-50` … `brand-950` scale defined in `globals.css`. Avoid `sky-*` or `indigo-*` for app UI elements.
- **Dark Mode:** Implemented by swapping CSS color variables (`slate`, `white`, light tints) directly on `<body>`, so most components do not need `dark:` utility classes. Add the `keep-colors` class to regions that must retain their original colors (CV paper, sidebar, login page).
- **Preview & Export Parity:** `CvPreview.tsx` (web) and `lib/export/html-renderer.ts` (PDF) are separate renderers. When updating a CV template's layout or styling, update both to keep them in sync.
- **Dialogs:** Avoid `window.prompt`/`window.confirm`. Use `useDialog()` from `components/ui/Dialog.tsx` instead.

## License

Copyright © 2026 **duyntech**. Licensed under the [MIT License](LICENSE).
