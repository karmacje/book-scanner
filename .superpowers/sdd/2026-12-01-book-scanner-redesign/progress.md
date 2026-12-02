# SDD ledger — plan: E:\LKKS\book-scanner\docs\superpowers\plans\2026-12-01-book-scanner-redesign.md

## Preflight
- Task 1 creates shared CSS variables consumed by Tasks 2-6. Task 2 can ship after Task 1.
- Task 3 changes the shell consumed by Tasks 4-6; it preserves existing handlers and tab contracts.
- Tasks 4-6 touch separate feature components and have independent test surfaces.
- Task 7 verifies the integrated branch.
- Baseline test failure: sign-up mode label includes hint text, preventing `getByLabelText("Password")`. Ruling: fix the test contract in the auth implementation by placing the hint outside the label while retaining `aria-describedby`; this is a tightly coupled accessibility fix in Task 2.
