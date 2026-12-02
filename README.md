# Book Bulk Scanner

A mobile-first book catalog that uses Supabase email/password authentication,
browser-side Tesseract.js OCR, an in-memory review queue, and a private
Supabase `public.books` table. Scanned images and review batches are not
persisted.

## Requirements

- Node.js 20.9 or newer
- pnpm 10.29.1 (the version declared in `package.json`)
- A Supabase project with the existing private `public.books` schema

## Configure Supabase

1. Copy `.env.example` to `.env.local` only if you do not already have a
   `.env.local` file. In PowerShell:

   ```powershell
   if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
   ```

2. Set `NEXT_PUBLIC_SUPABASE_URL` to the project's URL and
   `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to its publishable key. A legacy anon
   key can instead be set as `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. In Supabase, enable the Email provider. Set the local app URL to
   `http://localhost:3000` and allow the exact forwarded HTTPS URL used by
   VS Code in the project's Auth URL/redirect settings. If email confirmation
   is enabled, include both local and forwarded app URLs for confirmation
   redirects.
4. Confirm the existing `public.books` table has `id`, `user_id`, `title`,
   `author`, `publisher`, `raw_text`, and `created_at`; `user_id` must default
   to `auth.uid()`. Select and insert policies must restrict rows to
   `user_id = auth.uid()` for authenticated users.

The app uses only the public publishable/anon key; never put a service-role key
in a `NEXT_PUBLIC_` variable. The PRD's older example with public read/insert
policies is not applicable. This app does not create or alter database
objects. If the remote schema or policies differ from the requirements above,
resolve the mismatch in the Supabase project rather than making the catalog
public.

## Run locally

```powershell
pnpm install
pnpm dev
```

The development server binds to `0.0.0.0:3000`. Open
[http://localhost:3000](http://localhost:3000) on the development computer.

### Open on a phone

1. In VS Code, open the **Ports** view and forward port `3000`.
2. Use the HTTPS forwarded address shown by VS Code on the phone. Set the port
   visibility so the phone can reach it (and authenticate to the VS Code
   tunnel if prompted).
3. Allow camera access in the phone browser.

Do not use a plain HTTP LAN address for camera scanning: browsers require a
secure context for `getUserMedia` outside `localhost`.

## Scanning and privacy

Tesseract.js processes camera captures and selected image files in a browser
worker. The image is passed to the local worker and is never uploaded to
Supabase or another image-recognition service. The browser may need an internet
connection to fetch Tesseract's engine and English language assets on the first
scan. Only reviewed book fields and extracted raw text are inserted into the
user's private catalog. The scan queue is memory-only and is cleared after a
successful save or sign-out.

## Checks

```powershell
pnpm test
pnpm lint
pnpm typecheck
pnpm build
```
