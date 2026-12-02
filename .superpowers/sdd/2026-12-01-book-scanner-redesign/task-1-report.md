# Task 1 Report: Shared Visual Tokens

## Status

Implemented Task 1 only. Shared visual tokens and browser defaults are in
`src/app/globals.css`. No layout edit was necessary: `src/app/layout.tsx`
already preserves both Geist font variables and imports the global stylesheet.
The warm-paper auth contract test specified in Task 1 was added.

## Changes

- Added `--paper`, `--paper-white`, `--ink`, `--oxblood`, `--sage`, `--brass`,
  `--charcoal`, and `--rule` to `:root`.
- Set `--background` and `--foreground` from the paper and charcoal tokens;
  body colors use those aliases.
- Added brass/charcoal text selection, ink focus-visible outlines, ink caret,
  and paper/rule scrollbar colors.
- Kept the existing Geist font variables and body font stack.
- Added the Task 1 warm-paper auth surface assertion to
  `src/components/auth/auth-panel.test.tsx`.
- Did not edit application components or change application behavior.

## Verification

- `pnpm test src/components/auth/auth-panel.test.tsx` — failed: 2 passed,
  2 failed.
  - The new warm-paper contract fails because the auth surface still has
    `bg-stone-100`; changing that surface belongs to Task 2.
  - The existing signup test fails at `getByLabelText("Password")` because
    the current nested label also contains the password-hint text.
- `pnpm typecheck` — passed.
- `git diff --check` — passed.

## Commits

None. The working tree contained unrelated pre-existing modifications, so no
commit was created.

## Concerns

- The Task 1 contract test intentionally remains red until Task 2 applies the
  auth redesign; no out-of-scope component edits were made to satisfy it.
- The signup test query failure is outside Task 1 and was left unchanged.
- `src/app/globals.css` and `src/app/layout.tsx` already had uncommitted changes
  before this task. Existing Geist styling and layout metadata were preserved;
  only `globals.css` and the explicitly required auth test were edited here.
