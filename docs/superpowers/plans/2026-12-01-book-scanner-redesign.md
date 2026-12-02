# Book Scanner Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the existing emerald/stone presentation of authentication, scanning, review, and catalog surfaces with the approved Modern Library Index visual direction without changing application behavior.

**Architecture:** Keep the existing Next.js components and Zustand/Supabase boundaries intact. Centralize shared visual tokens in `src/app/globals.css`, then update each existing surface component in place so behavior and test contracts remain stable.

**Tech Stack:** Next.js 16 App Router, React 19, Tailwind CSS 4, TypeScript, Vitest, Testing Library, Supabase browser client.

**Spec:** `docs/superpowers/specs/2026-12-01-book-scanner-redesign.md`

## Global Constraints

- Preserve sign-in/sign-up, camera capture, upload fallback, local OCR, review editing, bulk save, copy/export, and private Supabase behavior.
- Use warm paper `#f4f1e8`, ink green `#18342f`, oxblood `#dc5a42`, muted sage `#4f765f`, and brass `#f4c84a`.
- Use standard web controls and no invented navigation or modal-first interactions.
- Maintain 44px minimum control targets, visible focus, semantic labels, live status regions, and `prefers-reduced-motion`.
- Keep the existing 320px-to-1920px responsive behavior free of horizontal overflow.
- Do not add a UI framework or dependency.

---

### Task 1: Establish Shared Visual Tokens

**Files:**
- Modify: `src/app/globals.css`
- Modify: `src/app/layout.tsx`
- Test: `src/components/auth/auth-panel.test.tsx`

**Interfaces:**
- Consumes: existing Tailwind utility setup and `Geist` font variables.
- Produces: CSS variables and base browser styles used by every redesign task.

- [ ] **Step 1: Add the failing visual contract test**

Add this assertion to `src/components/auth/auth-panel.test.tsx` and run it before changing the implementation:

```tsx
it("uses the warm paper auth surface", () => {
  renderAuthPanel();

  expect(screen.getByRole("main").getAttribute("class")).toContain(
    "bg-[var(--paper)]",
  );
});
```

Run:

```bash
pnpm test src/components/auth/auth-panel.test.tsx
```

- [ ] **Step 2: Update global tokens**

Add named CSS variables and selection/caret/focus defaults to `src/app/globals.css`:

```css
:root {
  --paper: #f4f1e8;
  --paper-white: #fffdf7;
  --ink: #18342f;
  --oxblood: #dc5a42;
  --sage: #4f765f;
  --brass: #f4c84a;
  --charcoal: #1b1d1a;
  --rule: #d6d0bf;
  --background: var(--paper);
  --foreground: var(--charcoal);
}

::selection {
  background: var(--brass);
  color: var(--charcoal);
}
```

- [ ] **Step 3: Replace generic body defaults**

Set body background and text color from the shared variables in `src/app/globals.css`, preserving the existing Geist font variables.

- [ ] **Step 4: Run the auth test and typecheck**

Run:

```bash
pnpm test src/components/auth/auth-panel.test.tsx
pnpm typecheck
```

Expected: existing auth behavior passes and no type errors are introduced.

- [ ] **Step 5: Commit**

```bash
git add src/app/globals.css src/app/layout.tsx
git commit -m "style: establish library visual tokens"
```

### Task 2: Redesign Authentication Surface

**Files:**
- Modify: `src/components/auth/auth-panel.tsx`
- Test: `src/components/auth/auth-panel.test.tsx`

**Interfaces:**
- Consumes: `EmailPasswordAuthClient` and existing `signInWithPassword`/`signUp` behavior.
- Produces: responsive sign-in/sign-up UI with unchanged submit contracts.

- [ ] **Step 1: Preserve and extend auth behavior tests**

Keep existing mode, success, and error assertions. Add assertions for the sign-up confirmation message, busy submit state, and `toggleMode` reset behavior already implemented by the component.

- [ ] **Step 2: Apply the shared split layout**

Replace the emerald/stone class set with the approved paper/ink treatment while retaining:

- Sign-in/sign-up mode state.
- Email/password controlled inputs.
- Sign-up 6-character hint.
- Existing error and confirmation messages.
- Submit and mode-toggle controls.

Use this desktop/mobile structure:

```tsx
<main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[var(--paper)] px-4 py-8 text-[var(--charcoal)] sm:px-6 sm:py-12">
  <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[1rem] border border-[var(--rule)] bg-[var(--paper-white)] shadow-[0_18px_50px_rgba(24,52,47,0.12)] lg:min-h-[38rem] lg:grid-cols-[1fr_0.95fr]">
```

- [ ] **Step 3: Restyle the brand panel**

Use ink green for the left panel, warm paper text, brass for a small active/library marker, and an editorial heading without a kicker/eyebrow.

- [ ] **Step 4: Restyle form controls and states**

Use warm-white inputs, ink focus rings, oxblood submit action, sage success, and red error. Keep submit loading text and sign-up hint.

- [ ] **Step 5: Run targeted tests and visual smoke**

Run:

```bash
pnpm test src/components/auth/auth-panel.test.tsx
pnpm lint
pnpm typecheck
```

Expected: auth behavior tests pass and no lint/type errors remain.

- [ ] **Step 6: Commit**

```bash
git add src/components/auth/auth-panel.tsx src/components/auth/auth-panel.test.tsx
git commit -m "feat: redesign authentication surfaces"
```

### Task 3: Redesign the Authenticated App Shell

**Files:**
- Modify: `src/components/book-scanner-app.tsx`

**Interfaces:**
- Consumes: `session`, `activeTab`, `queueItems`, `saving`, `booksLoading`, and existing handlers.
- Produces: warm-paper app shell with Scan/Review/Catalog task index.

- [ ] **Step 1: Replace loading and setup shells**

Restyle initialization, setup-required, and sign-out-error states using the same paper/ink/oxblood vocabulary while preserving exact fallback behavior.

- [ ] **Step 2: Restyle header and identity**

Use an ink-green brand mark and header text, retain the signed-in email, and keep Sign Out reachable with an 44px minimum target.

- [ ] **Step 3: Add the active-task index band**

Keep existing tab state and aria-pressed behavior. Add a thin strip immediately below the tabs:

```tsx
<div
  aria-label={`${activeTab} active task`}
  className={`h-1.5 ${
    activeTab === "scan"
      ? "bg-[var(--brass)]"
      : activeTab === "review"
        ? "bg-[var(--oxblood)]"
        : "bg-[var(--sage)]"
  }`}
/>
```

- [ ] **Step 4: Preserve shell state behavior**

Do not alter session transition, queue clearing, books loading, save, or sign-out handlers.

- [ ] **Step 5: Run checks**

Run:

```bash
pnpm test
pnpm lint
pnpm typecheck
```

- [ ] **Step 6: Commit**

```bash
git add src/components/book-scanner-app.tsx
git commit -m "feat: restyle authenticated app shell"
```

### Task 4: Redesign the Scan Surface

**Files:**
- Modify: `src/components/scanner/scan-panel.tsx`
- Modify: `src/components/scanner/camera-capture.tsx`
- Test: `src/store/scan-queue.test.ts`

**Interfaces:**
- Consumes: `processImage`, `recognize`, `queueCount`, `CameraCapture.onCapture/onError`.
- Produces: dominant framed camera work area, fallback upload card, OCR/loading/error/success states.

- [ ] **Step 1: Update tests for queue-only behavior first**

Run the existing queue test and leave behavior unchanged:

```bash
pnpm test src/store/scan-queue.test.ts
```

- [ ] **Step 2: Add next-action index treatment**

Add a compact brass task marker and queue count above or beside the scan heading. Remove the existing emerald eyebrow/kicker while preserving the heading copy.

- [ ] **Step 3: Restyle camera and fallback areas**

Preserve `CameraCapture` props and upload `handleFileChange`. Make camera framing dominant and the fallback a separate, non-nested panel.

- [ ] **Step 4: Restyle state feedback**

Use:

- Processing: sage/paper status with native progress.
- Camera/processing error: red alert.
- Camera warning: amber alert.
- Success: sage/green success.

- [ ] **Step 5: Run checks**

```bash
pnpm test src/store/scan-queue.test.ts
pnpm lint
pnpm typecheck
```

- [ ] **Step 6: Commit**

```bash
git add src/components/scanner/scan-panel.tsx src/components/scanner/camera-capture.tsx
git commit -m "feat: redesign book scanning surface"
```

### Task 5: Redesign Review Queue

**Files:**
- Modify: `src/components/books/review-queue.tsx`
- Test: `src/components/books/review-queue.test.tsx`

**Interfaces:**
- Consumes: `items`, `onUpdate`, `onRemove`, `onReset`, `onSave`, `saving`.
- Produces: aligned numbered review rows and persistent save action.

- **Step 1: Update or add empty-state assertions**

Keep the existing count, reset, remove, and save contracts covered; add assertions that saving disables Reset, Remove, and Save together.

- [ ] **Step 2: Restyle the batch heading**

Use the review oxblood task band established by the shell, a title without an eyebrow, and an explicit item count.

- [ ] **Step 3: Convert nested cards to aligned rows**

Each book remains one bounded row with:

- Stable two-digit accession/index mark.
- Title, Author, Publisher fields.
- Remove action.
- A full border and one soft shadow only if separation is required.

- [ ] **Step 4: Restyle empty and save footer**

Keep the queue-empty illustration-free empty state. Make the save footer persist at the end and show the saving label.

- [ ] **Step 5: Run targeted checks**

```bash
pnpm test src/components/books/review-queue.test.tsx
pnpm lint
pnpm typecheck
```

- [ ] **Step 6: Commit**

```bash
git add src/components/books/review-queue.tsx src/components/books/review-queue.test.tsx
git commit -m "feat: redesign review queue"
```

### Task 6: Redesign Catalog Surface

**Files:**
- Modify: `src/components/books/catalog-panel.tsx`
- Test: `src/components/books/catalog-panel.test.tsx`

**Interfaces:**
- Consumes: `books`, `loading`, `error`, existing formatter helpers.
- Produces: numbered green/paper catalog rows and accessible copy/export actions.

- [ ] **Step 1: Preserve catalog behavior tests**

Cover loading, load error, empty catalog, Copy All, item Copy, Export, action success, and action error states.

- [ ] **Step 2: Restyle heading and actions**

Use no duplicate eyebrow, a clear count, and a compact action group. Keep Copy All and Export `.txt` labels unchanged.

- [ ] **Step 3: Restyle numbered rows**

Use ink-green accession marks and one-row separators/cards. Keep `formatCatalogEntry` output unchanged.

- [ ] **Step 4: Restyle status and empty states**

Use existing role/aria contracts and the shared sage/red/paper palette.

- [ ] **Step 5: Run targeted checks**

```bash
pnpm test src/components/books/catalog-panel.test.tsx
pnpm lint
pnpm typecheck
```

- [ ] **Step 6: Commit**

```bash
git add src/components/books/catalog-panel.tsx src/components/books/catalog-panel.test.tsx
git commit -m "feat: redesign saved catalog"
```

### Task 7: Responsive and Browser Verification

**Files:**
- Modify: files changed in Tasks 2–6 if overflow or state issues are found.
- Test: existing component and Vitest suite.

- [ ] **Step 1: Start the application**

```bash
pnpm dev
```

Open `http://localhost:3000`.

- [ ] **Step 2: Capture batched responsive checks**

Inspect at 320px, 390px, 768px, 1440px, and 1920px. Check the auth sign-in/sign-up modes and, when a signed-in session is available, Scan/Review/Catalog.

Verify:
- No horizontal overflow.
- Tabs and buttons remain reachable.
- Camera and upload fallback retain separation.
- Review fields remain usable.
- Catalog actions wrap safely.
- Focus rings are visible.
- Loading, error, empty, success, and disabled states remain legible.

- [ ] **Step 3: Run complete verification**

```bash
pnpm test
pnpm lint
pnpm typecheck
pnpm build
```

Expected: all checks pass or any environment-only Supabase/camera limitation is explicitly identified.

- [ ] **Step 4: Run the design detector**

```bash
.agents/skills/impeccable/scripts/impeccable.cmd detect
```

Fix real findings before adding any ignore.

- [ ] **Step 5: Commit verification fixes**

```bash
git add -A
git commit -m "fix: complete responsive redesign verification"
```
