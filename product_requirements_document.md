# Product Requirements Document (PRD)

## 1. Product Overview

**Product Name:** Book Bulk Scanner MVP

**Type:** Web-Based Mobile-First Application (Next.js PWA + Supabase Backend)

**Core Purpose:** Enable users to rapidly capture book covers via their mobile device camera, extract text client-side via Tesseract.js (WASM), organize items into an in-memory batch queue (Zustand), persist validated book metadata directly to a **Supabase PostgreSQL database**, and format/export the finalized list.

## 2. Goals & Key Objectives

* **Cloud Persistence & Sync:** Move beyond local single-device storage by leveraging Supabase for cloud database management and optional user/session data sync.

* **Zero AI Overhead:** Perform text extraction entirely on-device via WebAssembly (Tesseract.js), eliminating third-party AI vision API costs and latency.

* **Streamlined Tech Stack:** Eliminate traditional ORM setup (Prisma) and local SQLite management by using Supabase’s native JavaScript/TypeScript client SDK (`@supabase/supabase-js`).

* **Bulk Scanning Flow:** Deliver an uninhibited, fast mobile workflow allowing users to capture multiple book covers in a single session before reviewing and batch-saving.

* **Mobile-First Experience:** Deliver a responsive UI tailored for mobile browsers utilizing accessible UI primitives (`shadcn/ui`).

## 3. Target User & Core Personas

* **Private Book Collectors & Resellers:** Users organizing personal libraries or inventory stacks into catalog lists accessible across devices.

* **Librarians & Archivists:** Users taking quick inventory counts of physical books without dedicated handheld barcode scanners.

* **Students & Researchers:** Users assembling bibliographies and reading lists directly from physical book covers into a centralized database.

## 4. User Stories

### 4.1 Camera & Capture

* **US-1.1:** *As a mobile user*, I want the live camera viewport to default to the rear lens (`facingMode: "environment"`) so that I can immediately point my device at physical book covers without manually switching views.

* **US-1.2:** *As a user*, I want a visual framing target on top of the live video feed so that I know where to position the book cover for optimal text recognition.

* **US-1.3:** *As a user*, I want an image upload fallback option so that I can process photos from my camera roll if browser camera permissions are unavailable.

### 4.2 Local OCR Processing

* **US-2.1:** *As a user*, I want text extraction to execute directly inside my browser so that scanning works quickly and offline without sending image data to third-party AI servers.

* **US-2.2:** *As a user*, I want raw extracted text parsed into estimated `Title`, `Author`, and `Publisher` fields with `"Unknown"` fallback defaults.

### 4.3 Batch Queue & Editing

* **US-3.1:** *As a user*, I want scanned items added immediately to an in-memory queue (with a live count badge) so that I can scan 10-20 books continuously.

* **US-3.2:** *As a user*, I want a dedicated review tab where I can edit `Title`, `Author`, and `Publisher` values inline to fix OCR inaccuracies before saving to Supabase.

* **US-3.3:** *As a user*, I want to delete individual incorrect entries or reset the batch with a single action.

### 4.4 Supabase Storage & Export

* **US-4.1:** *As a user*, I want to confirm my batch scan and insert all items directly into my Supabase `books` database table in a single bulk operation.

* **US-4.2:** *As a user*, I want to view a formatted, numbered catalog list (e.g., `1. "Title" by Author (Publisher: Pub)`) compiled from my batch.

* **US-4.3:** *As a user*, I want "Copy All" and "Export .TXT" actions so that I can transfer the formatted catalog to external applications.

## 5. Feature Specifications

### 5.1 Camera Viewport & Capture

* WebRTC `MediaDevices.getUserMedia()` video stream integration.

* Visual overlay guide (vertical rectangular book frame).

* Canvas buffer capture for local Tesseract.js processing.

### 5.2 Client-Side OCR Engine

* `tesseract.js` WASM execution inside a Web Worker.

* Text heuristic parser:

  * **Title:** First prominent non-empty line extracted.

  * **Author:** Secondary text block or lines containing author indicators (`by`, `author`).

  * **Publisher:** Bottommost line or text matching publisher patterns.

### 5.3 Batch Queue & Supabase Integration

* In-memory client state managed by **Zustand**.

* Database persistence via **Supabase JavaScript Client** (`@supabase/supabase-js`).

* Bulk database insertion using Supabase's native `.from('books').insert([...])` query method.

### 5.4 Output & Export Suite

* Monospaced text preview with item-level copy actions.

* One-tap Clipboard Copy API integration.

* `.txt` file export downloader (`Book_Batch_YYYY-MM-DD.txt`).

## 6. Technical Stack

| Layer | Technology / Library | Purpose |
| ----- | ----- | ----- |
| **Framework** | Next.js 14+ (App Router, TypeScript) | Fullstack React framework for application rendering and routing. |
| **Styling** | Tailwind CSS + `clsx` + `tailwind-merge` | Utility-first styling engine. |
| **UI Components** | `shadcn/ui` (Radix UI Primitives) | UI component primitives (Button, Card, Input, Tabs, Dialog, Table, Toast). |
| **Icons** | `lucide-react` | Interface icons. |
| **State Management** | Zustand | Client-side reactive store for managing the scanning batch queue. |
| **OCR Processing** | `tesseract.js` | WebAssembly optical character recognition running client-side. |
| **Backend & Database** | Supabase (PostgreSQL) | Managed cloud database, REST API layer, and real-time database client. |
| **Database Client** | `@supabase/supabase-js` | Official Supabase client for database operations. |

## 7. Supabase Database Schema

### Table: `books`

```sql
create table public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null default 'Unknown Title',
  author text not null default 'Unknown Author',
  publisher text not null default 'Unknown Publisher',
  raw_text text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Row Level Security (RLS) Policy (Public read/insert for MVP)
alter table public.books enable row level security;

create policy "Allow public read access"
  on public.books for select
  using (true);

create policy "Allow public insert access"
  on public.books for insert
  with check (true);
```

## 8. Non-Functional & Performance Requirements

1. **OCR Speed:** On-device OCR extraction should execute in **< 3 seconds** on standard modern mobile browsers.

2. **Secure Context:** Application must run over `https://` (or `localhost`) to enable camera hardware access (`getUserMedia`).

3. **Supabase Bulk Operations:** Batch submission must execute a single bulk `INSERT` query to Supabase to minimize network roundtrips.