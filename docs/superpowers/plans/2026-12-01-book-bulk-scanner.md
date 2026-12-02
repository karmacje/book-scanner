# Book Bulk Scanner MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a private, mobile-first book scanner that authenticates with Supabase, performs local OCR, queues editable results in memory, saves batches in one insert, and exports each user's catalog.

**Architecture:** Keep Auth, scanning, OCR, Zustand state, and book queries in browser-side components using the Supabase publishable/anon key and the existing RLS policies. Do not persist images or queue state, do not add server access or alter the database, and keep parsing/formatting logic in independently testable helpers.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, `@supabase/supabase-js`, Tesseract.js, Zustand, Vitest.

**Spec:** [Book Bulk Scanner MVP Design](../specs/2026-12-01-book-bulk-scanner-design.md)

## Global Constraints

- Use `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or anon key); never use a service-role key.
- Use Supabase email/password Auth and the existing authenticated-user-only RLS.
- Do not change the database schema, add a migration, or make the catalog public.
- Keep camera images, OCR images, and the review queue in browser memory only.
- Insert reviewed books in one `supabase.from("books").insert([...])` call; omit `user_id` so its `auth.uid()` default applies.
- Use field-specific parse fallbacks: `Unknown Title`, `Unknown Author`, and `Unknown Publisher`.
- Bind the dev server to `0.0.0.0`; use the forwarded HTTPS URL on phones for camera access.
- Do not commit changes; the user declined the design-note commit.

## File Structure

- `src/lib/books/types.ts`: book row, insert, and review-queue types.
- `src/lib/books/parse-ocr.ts`: deterministic OCR line heuristics and field fallbacks.
- `src/lib/books/format-catalog.ts`: numbered catalog text and dated export filename helpers.
- `src/lib/books/save-review-queue.ts`: one-call persistence contract and success-only queue clearing.
- `src/lib/supabase/database.types.ts`: typed shape for the existing `public.books` table.
- `src/lib/supabase/client.ts`: browser-only Supabase client and explicit configuration validation.
- `src/store/scan-queue.ts`: in-memory Zustand queue actions.
- `src/components/auth/auth-panel.tsx`: email/password sign-in and signup UI.
- `src/components/scanner/camera-capture.tsx`: rear-camera preview, framing guide, capture, and stream cleanup.
- `src/components/scanner/use-ocr.ts`: lazy Tesseract worker, progress, recognition, and worker cleanup.
- `src/components/scanner/scan-panel.tsx`: image upload fallback and OCR-to-queue flow.
- `src/components/books/review-queue.tsx`: queue count, inline editing, deletion, reset, and save trigger.
- `src/components/books/catalog-panel.tsx`: saved catalog, item/all copy, and `.txt` export.
- `src/components/book-scanner-app.tsx`: auth session lifecycle, protected app shell, data loading, sign-out, and one-call bulk save.
- `src/app/page.tsx`: render the client app.
- `src/app/layout.tsx` and `src/app/globals.css`: application metadata and responsive styling.
- `src/lib/books/parse-ocr.test.ts`, `src/lib/books/format-catalog.test.ts`, `src/lib/books/save-review-queue.test.ts`, `src/store/scan-queue.test.ts`: focused unit tests.
- `vitest.config.ts`: node-environment test discovery for pure helpers and the Zustand store.
- `package.json` and `pnpm-lock.yaml`: required runtime/test dependencies and commands.
- `.env.example` and `README.md`: placeholder-only Supabase setup, email provider, redirect, and VS Code phone-access instructions.
- `.gitignore`: allow only the safe `.env.example` file while keeping local environment files ignored.

## Task 1: Add Required Packages and Test Runner

**Files:**
- Modify: `package.json`
- Modify: `pnpm-lock.yaml`
- Create: `vitest.config.ts`

**Interfaces:**
- Produces `pnpm test` as a non-watch Vitest command.
- Produces `pnpm dev` bound to `0.0.0.0`.

- [ ] **Step 1: Add only required packages**

Run:

```powershell
pnpm add @supabase/supabase-js tesseract.js zustand
pnpm add -D vitest
```

Expected: `package.json` and `pnpm-lock.yaml` include the three MVP runtime dependencies and Vitest only.

- [ ] **Step 2: Set the development and test scripts**

Set the `scripts` section in `package.json` to:

```json
{
  "dev": "next dev --hostname 0.0.0.0",
  "build": "next build",
  "start": "next start",
  "lint": "eslint",
  "typecheck": "tsc --noEmit",
  "test": "vitest run"
}
```

Keep the existing package name, version, dependency entries, package manager, and other package metadata intact.

- [ ] **Step 3: Configure focused Vitest discovery**

Create `vitest.config.ts`:

```ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
```

- [ ] **Step 4: Verify package setup**

Run `pnpm exec vitest --version` and `pnpm lint`.

Expected: Vitest starts and the existing starter passes lint. Fix only setup issues introduced by these changes.

## Task 2: Implement and Test Parsing and Catalog Formatting

**Files:**
- Create: `src/lib/books/types.ts`
- Create: `src/lib/books/parse-ocr.ts`
- Create: `src/lib/books/parse-ocr.test.ts`
- Create: `src/lib/books/format-catalog.ts`
- Create: `src/lib/books/format-catalog.test.ts`

**Interfaces:**
- `ReviewBook`: `{ id: string; title: string; author: string; publisher: string; rawText: string }`.
- `BookInsert`: `{ title: string; author: string; publisher: string; raw_text: string }`.
- `BookRecord`: `{ id: string; user_id: string; title: string; author: string; publisher: string; raw_text: string | null; created_at: string }`.
- `parseOcrText(rawText: string): Omit<ReviewBook, "id" | "rawText">`.
- `formatCatalogEntry(book: Pick<BookRecord, "title" | "author" | "publisher">, index: number): string`.
- `formatCatalog(books: ReadonlyArray<Pick<BookRecord, "title" | "author" | "publisher">>): string`.
- `getCatalogFilename(date: Date): string`.

- [ ] **Step 1: Write parser and formatter tests**

Test a three-line cover (`The Hobbit`, `by J.R.R. Tolkien`, `HarperCollins`) and assert the author prefix is removed. Test whitespace-only input and a single-line input, asserting the missing fields are respectively `Unknown Title`, `Unknown Author`, and `Unknown Publisher`. Test the exact numbered catalog string and a filename matching `Book_Batch_YYYY-MM-DD.txt`.

- [ ] **Step 2: Run the focused tests and verify failure**

Run:

```powershell
pnpm test -- src/lib/books/parse-ocr.test.ts src/lib/books/format-catalog.test.ts
```

Expected: FAIL because the helper modules do not exist.

- [ ] **Step 3: Implement typed pure helpers**

Normalize OCR into trimmed, non-empty lines. Use the first line as title, prefer a line matching `/^(?:by|author)\s*[:\-]?\s*/i` for author and strip its prefix; otherwise use the next available line. Use the bottommost remaining line as publisher. Apply the three field-specific fallbacks if a candidate is missing. Preserve the original raw text separately in the scan panel.

Format entries exactly as:

```text
1. "The Hobbit" by J.R.R. Tolkien (Publisher: HarperCollins)
```

Join catalog entries with newlines and build the filename from the local calendar date as `Book_Batch_YYYY-MM-DD.txt`.

- [ ] **Step 4: Run focused tests and type checking**

Run `pnpm test -- src/lib/books/parse-ocr.test.ts src/lib/books/format-catalog.test.ts` and `pnpm typecheck`.

Expected: all focused tests pass and helper interfaces type-check.

## Task 3: Build the In-Memory Review Queue

**Files:**
- Create: `src/store/scan-queue.ts`
- Create: `src/store/scan-queue.test.ts`
- Use: `src/lib/books/types.ts`

**Interfaces:**
- `useScanQueueStore` exposes `items: ReviewBook[]`, `addBook(book: ReviewBook): void`, `updateBook(id: string, patch: Partial<Pick<ReviewBook, "title" | "author" | "publisher">>): void`, `removeBook(id: string): void`, and `clearQueue(): void`.

- [ ] **Step 1: Write store behavior tests**

Cover add/count, editing an existing item without changing its id or raw text, deleting one of two items, and clearing all items.

- [ ] **Step 2: Run the store test and verify failure**

Run `pnpm test -- src/store/scan-queue.test.ts`.

Expected: FAIL because the store module does not exist.

- [ ] **Step 3: Implement the Zustand store**

Use Zustand `create` with immutable updates. Keep only the queue and its actions in the store; do not add localStorage, IndexedDB, or persist middleware.

- [ ] **Step 4: Run the queue tests**

Run `pnpm test -- src/store/scan-queue.test.ts`.

Expected: all four behavior cases pass.

## Task 4: Add Typed Supabase Client and Email/Password Auth

**Files:**
- Create: `src/lib/supabase/database.types.ts`
- Create: `src/lib/supabase/client.ts`
- Create: `src/components/auth/auth-panel.tsx`
- Create: `src/components/book-scanner-app.tsx`

**Interfaces:**
- `getSupabaseBrowserClient(): SupabaseClient<Database>` lazily creates one browser client and throws a descriptive configuration error if URL/key is absent.
- `BookScannerApp` owns `Session | null`, resolves the initial session, and subscribes/unsubscribes to `onAuthStateChange`.
- `AuthPanel` accepts `client: SupabaseClient<Database>` and owns email/password sign-in/signup form state and visible errors.

- [ ] **Step 1: Read installed Next.js 16 guidance before editing app code**

Read the installed docs on App Router client components, environment variables, and CLI from `node_modules/next/dist/docs/`. Follow the installed version's rules; do not copy conventions from older Next.js guides.

- [ ] **Step 2: Create the typed table shape and client**

Define `public.books` Row/Insert/Update types matching only the owner-described columns. Validate `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (accept the anon-key alternative if configured) without logging values. Instantiate Supabase with the publishable key only.

- [ ] **Step 3: Implement session and auth state transitions**

In the app shell, load the current session, listen for auth updates, and unsubscribe on unmount. On sign-out or a different user id, call `useScanQueueStore.getState().clearQueue()`. Render `AuthPanel` when there is no user. Use `signInWithPassword`, `signUp`, and `signOut`; show a confirmation message if signup succeeds without a session.

- [ ] **Step 4: Verify auth and typing**

Run `pnpm lint` and `pnpm typecheck`.

Expected: no unused imports, no leaked key values, and no server-side import of the browser client.

## Task 5: Implement Rear Camera Capture and Client-Side OCR

**Files:**
- Create: `src/components/scanner/camera-capture.tsx`
- Create: `src/components/scanner/use-ocr.ts`
- Create: `src/components/scanner/scan-panel.tsx`
- Use: `src/lib/books/parse-ocr.ts`
- Use: `src/store/scan-queue.ts`

**Interfaces:**
- `CameraCapture` accepts `onCapture(image: Blob): void` and reports camera errors via an `onError(message: string): void` callback.
- `useOcr()` returns `{ recognize(image: Blob | File): Promise<string>; isProcessing: boolean; progress: number }`.
- `ScanPanel` accepts `onBookParsed(book: ReviewBook): void`.

- [ ] **Step 1: Implement the camera lifecycle**

Request `navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false })` after an explicit user action. Render a video preview with a vertical book framing guide. Capture a video frame into a canvas and convert it to a Blob. Stop all stream tracks when the component unmounts or capture view closes. Keep an image file input visible as fallback.

- [ ] **Step 2: Implement one reusable Tesseract worker per mounted scanner**

Create the worker lazily on first recognition, report Tesseract logger progress, and reuse it for later scans. Return `result.data.text`. Terminate the worker on unmount. Pass only the local Blob/File to `worker.recognize`; do not call `fetch`, upload endpoints, Supabase Storage, or server actions with image data.

- [ ] **Step 3: Connect OCR, parser, and queue**

For camera and upload inputs, show processing state, recognize the image, parse text, and enqueue `{ id: crypto.randomUUID(), ...parsed, rawText }`. Keep the queue available after scanner errors. Show explicit errors for unsupported camera APIs, permission failures, image read failures, and OCR failures. Disable duplicate submissions during recognition.

- [ ] **Step 4: Verify scanner compilation and lint**

Run `pnpm lint` and `pnpm typecheck`.

Expected: camera/OCR modules are client-only, stream/worker resources have cleanup, and TypeScript accepts both Blob and File input paths.

## Task 6: Implement Review, Bulk Save, and Private Catalog

**Files:**
- Create: `src/components/books/review-queue.tsx`
- Create: `src/components/books/catalog-panel.tsx`
- Create: `src/lib/books/save-review-queue.ts`
- Create: `src/lib/books/save-review-queue.test.ts`
- Modify: `src/components/book-scanner-app.tsx`
- Use: `src/lib/books/format-catalog.ts`
- Use: `src/store/scan-queue.ts`

**Interfaces:**
- `ReviewQueue` accepts `items`, `onUpdate`, `onRemove`, `onReset`, `onSave`, and `saving`.
- `CatalogPanel` accepts `books: BookRecord[]`, `loading`, and `error`.

- [ ] **Step 1: Write save lifecycle tests**

Test that saving two review items invokes the supplied insert callback exactly once with `{ title, author, publisher, raw_text }` rows and calls the queue-clear callback only after insert success. Test that a rejected insert propagates its error and never clears the queue.

- [ ] **Step 2: Run the save lifecycle test and verify failure**

Run `pnpm test -- src/lib/books/save-review-queue.test.ts`.

Expected: FAIL because the helper module does not exist.

- [ ] **Step 3: Implement the save lifecycle helper**

Implement `saveReviewQueue(items, insertRows, clearQueue)`. Map review items to `BookInsert[]`, await exactly one `insertRows(rows)` call, then invoke `clearQueue()`. Do not catch insert failures or clear the queue in a `finally` block.

- [ ] **Step 4: Build the editable queue view**

Display item count, controlled Title/Author/Publisher inputs, a per-item remove action, reset action, and a save button disabled for an empty queue or while saving.

- [ ] **Step 5: Implement one-call save and user-scoped catalog loading**

Pass the captured queue and a callback that calls `.from("books").insert(rows)` once into `saveReviewQueue`. Do not send `user_id`. Show insert errors while preserving queue entries. After success, clear the queue and load `.select("*").eq("user_id", session.user.id).order("created_at", { ascending: false })`; surface load failures without retrying the insert. Clear visible catalog data on sign-out/user changes and ignore stale load results after a user change.

- [ ] **Step 6: Build the catalog actions**

Render the numbered formatted list and item-level copy buttons. Implement copy-all via `navigator.clipboard.writeText`, showing explicit errors if unavailable or rejected. Download the same formatted text using a `text/plain` Blob and `Book_Batch_YYYY-MM-DD.txt`; revoke the object URL after the click.

- [ ] **Step 7: Verify save, formatting, and type safety**

Run `pnpm test -- src/lib/books/save-review-queue.test.ts src/lib/books/format-catalog.test.ts`, `pnpm lint`, and `pnpm typecheck`.

Expected: tests pass, read query includes the active user filter, and insert rows omit `user_id`.

## Task 7: Finish App Shell, Mobile Styling, and Safe Setup Docs

**Files:**
- Modify: `src/components/book-scanner-app.tsx`
- Modify: `src/app/page.tsx`
- Modify: `src/app/layout.tsx`
- Modify: `src/app/globals.css`
- Modify: `.gitignore`
- Create: `.env.example`
- Modify: `README.md`

**Interfaces:**
- The signed-in shell exposes Scan, Review (with live queue count), and Catalog navigation.
- The signed-out view never renders catalog data.

- [ ] **Step 1: Connect the authenticated app sections**

Render Scan, Review, and Catalog sections behind the authenticated session. Keep the queue count visible in navigation and preserve the selected section while the user is signed in. Ensure sign-out clears queue and catalog state.

- [ ] **Step 2: Apply mobile-first styling and metadata**

Use the existing Tailwind setup for a readable, touch-friendly layout, responsive camera viewport, visible focus states, and clear loading/error states. Replace starter title/description with Book Bulk Scanner metadata. Do not add a component framework.

- [ ] **Step 3: Add placeholder-only environment and setup guidance**

Add `!.env.example` immediately after the `.env*` ignore rule.

Create `.env.example` containing only:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-or-anon-key
```

Update README with copy-to-`.env.local` instructions, Supabase Email provider and redirect URL requirements, the expected `books` columns/RLS assumption, `pnpm dev`, local URL, and VS Code port forwarding of 3000. Explain that phones must open the forwarded HTTPS URL. Never read or copy `.env.local` values into tracked files.

- [ ] **Step 4: Review the diff for scope and secret safety**

Run `git diff --check` and inspect changed files. Confirm `.env.local` is not staged or modified and the only environment values committed are placeholders.

Expected: no whitespace errors, credentials, migrations, public policies, image persistence, or unrelated starter artifacts.

## Task 8: Run Full Verification and Check Live Server

**Files:**
- No new files; fix only implementation-caused failures.

**Interfaces:**
- No public API changes beyond the interfaces from earlier tasks.

- [ ] **Step 1: Run focused unit tests**

Run `pnpm test`.

Expected: parser, formatter, and queue cases all pass.

- [ ] **Step 2: Run lint and type checking**

Run `pnpm lint` and `pnpm typecheck`.

Expected: both exit successfully.

- [ ] **Step 3: Run the production build**

Run `pnpm build`.

Expected: Next.js 16 completes a production build without type, client/server boundary, or worker bundling failures.

- [ ] **Step 4: Start and verify the development server**

Run `pnpm dev` and verify `http://localhost:3000` responds with HTTP 200. If the server can remain running in this environment, keep it attached to the user session. Otherwise report `pnpm dev`, the VS Code Ports steps for port 3000, and the need to use the forwarded HTTPS URL on a phone.

- [ ] **Step 5: Report external setup assumptions**

Report whether the expected env variable names were present without printing values. State that remote table columns, RLS policy expressions, Email provider status, and allowed redirect URLs could not be independently verified from this repository. Do not change the database design.
