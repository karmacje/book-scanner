# Book Scanner Sign-up and Main App Redesign

## Summary

Redesign the signed-out authentication surface and the authenticated scan, review,
and catalog surfaces in the existing Next.js application. The implementation
uses the selected "Modern Library Index" visual direction: warm paper, ink-green,
oxblood, muted sage, and brass accents; hairline rules; standard web controls;
and a one-task-at-a-time index band.

This is a visual redesign, not a workflow or data-model redesign. Authentication,
camera capture, local OCR, the in-memory queue, Supabase storage, copy/export,
and private-row behavior remain unchanged.

## Visual direction

- Platform: responsive web, with the phone as the primary composition.
- Ground: warm off-white (`#f4f1e8`) with clean paper-like surfaces.
- Primary structure: dark ink green (`#18342f`) for the app shell and primary
  navigation.
- Signature action: oxblood (`#dc5a42`) for capture/save actions.
- Supporting status: muted sage (`#4f765f`) for success/private-state cues.
- Brass (`#f4c84a`) identifies the active next action and queue framing.
- Typography: a strong but practical sans for interface copy, with a restrained
  editorial heading treatment only where established hierarchy already calls
  for a title.
- Components use 12–16px radii, hairline borders, and one elevation system:
  borders first and soft shadows only where a surface needs separation.
- Decorative motion is excluded. Only state transitions, loading feedback, and
  focus/hover responses use short transitions.

## Authentication surface

On desktop, the signed-out page uses a split layout: a branded library panel on
the left and a focused form panel on the right. On mobile, the brand panel
collapses to a compact header and the form occupies the first viewport.

Required behavior:

- Preserve sign-in/sign-up mode switching.
- Keep email and password fields stable and easy to target.
- Display submit, loading, validation, success, and error states.
- Keep account-confirmation messaging visible and actionable.
- Retain keyboard focus, 4.5:1 text contrast, and visible focus rings.
- Do not move factual copy or authentication behavior from the existing panel.

## Authenticated app shell

The current header, three task tabs, and content region remain as the structural
navigation model.

The shell is restyled with:

- A compact ink-green header on desktop and mobile.
- A warm-paper content ground.
- The three tabs presented as familiar full-width controls.
- A thin active-task index band below the tabs:
  - brass for Scan,
  - oxblood or muted warm tint for Review,
  - green for Catalog.
- The queue count remains visible in the header/tab and in the Scan task.
- Sign-out remains in the header and is never obscured by the active-task band.

## Scan surface

The selected phone sketch establishes the scan viewport:

- A small heading and contextual copy sit above the camera area.
- The camera/book frame is dominant and uses a hard border and brass corner
  framing.
- Queue status is visible beside the task heading or tab.
- Capture is a stable bottom action, not a floating control.
- Photo upload remains a clearly separated fallback.
- OCR progress, camera error, processing error, and success feedback remain
  visible and associated with the current task.

On desktop, the camera and photo fallback may occupy a two-column work area.
On mobile, they stack; the capture action remains reachable and does not float
over camera content.

## Review surface

Review uses aligned rows rather than nested cards:

- A concise batch heading and item count lead the surface.
- Each book is one row/plate with a stable index mark, editable fields, and
  remove action.
- The save area remains persistent and visually distinct at the bottom of the
  review content.
- Empty and saving states replace data without removing the batch context.
- The save button is disabled when the queue is empty or while saving.

## Catalog surface

Catalog uses a numbered, ink-green-and-paper reading system:

- The heading, count, Copy All, and Export .TXT actions remain at the top.
- Saved books use numbered rows with clear copy actions.
- Loading, load error, action error, success, and empty states remain explicit.
- On narrow screens, catalog actions wrap but retain stable target sizes.

## Responsive behavior

- Mobile: compact header, full-width tabs, stackable content, minimum 44px
  targets, and no horizontal overflow.
- Desktop: maximum content width, wider scan/catalog areas, and aligned review
  fields.
- Breakpoints follow existing Tailwind layout behavior.
- Browser overflow remains prevented at 320px, 390px, 768px, 1440px, and 1920px.

## Accessibility

- Use semantic main, header, nav, section, article, label, and button elements.
- Preserve accessible names for remove/copy controls.
- Maintain visible keyboard focus and native input behavior.
- Respect `prefers-reduced-motion`.
- Verify text and control contrast across paper, green, red, brass, and sage
  surfaces.
- Preserve live-region status feedback for queue, save, copy, export, OCR, and
  authentication operations.

## Verification

- Run focused component tests and the existing Vitest suite.
- Run ESLint and TypeScript checks.
- Run a production build.
- Inspect rendered auth and authenticated surfaces at mobile and desktop sizes.
- Check auth modes, tab switching, empty states, review editing, saving feedback,
  catalog loading, copy/export, and camera/upload fallbacks.
- Keep existing behavior tests passing unless their assertions intentionally
  target prior visual copy or structure.
