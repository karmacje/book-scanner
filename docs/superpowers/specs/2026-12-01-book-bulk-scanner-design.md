# Book Bulk Scanner MVP Design

## Context and goals

The repository is a Next.js 16 App Router starter without an existing scanner,
authentication flow, data layer, or feature components. The MVP adds a private
book catalog and a mobile-first workflow for scanning, reviewing, saving, and
exporting books.

The PRD's example database schema is outdated for this implementation: it omits
`user_id` and describes public select/insert policies. The project owner's
existing schema is authoritative and includes `user_id` defaulting to
`auth.uid()` with authenticated-user-only RLS. No database changes, migrations,
or public policies are part of this design.

## Architecture

- Use the Supabase JavaScript client in the browser, configured with
  `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or an
  anon key). Never use a service-role key.
- Use email/password Supabase Auth. Keep the authenticated session in the
  browser client, subscribe to auth changes, and clear the in-memory scan queue
  when the user signs out or changes.
- Keep book reads and inserts in the browser under the signed-in session.
  Catalog reads are explicitly scoped to the current user's `user_id`, and RLS
  remains the actual authorization boundary.
- A bulk insert submits the reviewed queue as one
  `supabase.from("books").insert([...])` operation. Do not include `user_id` in
  inserted rows; let the database's `auth.uid()` default populate it.

## User experience and data flow

1. A signed-out user sees an email/password sign-in and sign-up view.
2. After authentication, the user can switch between Scan, Review, and Catalog.
3. Scan requests the rear camera with `facingMode: "environment"` and shows a
   book-shaped framing guide. A file input provides the camera-roll fallback.
4. Captured or selected image data is processed locally with Tesseract.js in a
   browser worker. No image is uploaded or persisted. OCR text is parsed into
   Title, Author, and Publisher fields using the PRD heuristics and the
   field-specific fallbacks `Unknown Title`, `Unknown Author`, and
   `Unknown Publisher` from the PRD's schema example.
5. Parsed books enter a Zustand in-memory review queue. The user can edit fields
   inline, remove individual entries, reset the queue, and save the complete
   queue in one insert.
6. On save failure, preserve the queue and show an error. On success, clear the
   queue and refresh the user's saved catalog.
7. Catalog entries render in numbered format:
   `1. "Title" by Author (Publisher: Publisher)`. Support item copy, copy-all,
   and a dated `.txt` download.

Camera streams and OCR workers are stopped when no longer needed. Camera
permission or processing failures are displayed and leave the upload fallback
available. Authentication, loading, read, and save errors are visible rather
than silently discarded. If email confirmation is enabled in Supabase, signup
explains that confirmation is required before sign-in.

## Configuration and project assumptions

The application requires the Supabase URL and publishable/anon key, an enabled
Supabase Email provider, and project URL/redirect settings that permit the
development origin and the forwarded HTTPS origin used on a phone. Local
`.env.local` already defines the expected URL and publishable-key variable
names; its values must not be copied into tracked files. Setup documentation
will use placeholders only.

The app expects `public.books` to expose `id`, `user_id`, `title`, `author`,
`publisher`, `raw_text`, and `created_at`; `user_id` must default to
`auth.uid()`, and authenticated users must have select and insert access only
to rows whose `user_id = auth.uid()`. The application cannot independently
inspect a remote Supabase project's actual schema or policies. It will not
change the database design if that project differs; any mismatch must be
reported for the owner to resolve.

## Development and verification

Use the installed Next.js 16 CLI's `next dev --hostname 0.0.0.0` command (port
3000 by default) so VS Code can forward the port. On a phone, use the forwarded
HTTPS URL because `getUserMedia` requires a secure context outside localhost.

Implementation verification will include focused checks for OCR parsing and
queue/save failure behavior where the repository's test setup permits, plus
ESLint, TypeScript, a production build, and a live response from the dev server
when the environment allows it.

## Scope exclusions

- No schema or RLS migration, public catalog, backend service-role access, or
  API route for database access.
- No image, OCR image, or review-queue persistence.
- No AI or third-party image-recognition service.
- No additional UI framework; use the existing Next.js, React, and Tailwind
  setup.
