# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Private book collectors and resellers cataloging physical books with a phone.

## Product Purpose

Book Bulk Scanner helps users rapidly capture book covers, extract likely title,
author, and publisher fields, review a batch, and save the validated catalog to
their private Supabase account.

## Positioning

The product combines fast, on-device browser OCR with authenticated bulk
storage in a private user catalog, avoiding image uploads and third-party
AI vision services.

## Operating Context

Users typically work from a phone while holding or viewing stacks of physical
books. They need to capture several covers in succession, correct OCR mistakes,
and copy or export the finished catalog.

## Capabilities and Constraints

- Capture from the rear-facing mobile camera or upload a photo.
- Process images locally with Tesseract.js WebAssembly in a browser worker.
- Keep scan images and the review batch in browser memory only.
- Review and edit title, author, and publisher fields before saving.
- Save batches to the signed-in user's private `public.books` table.
- Copy a formatted catalog or export it as a text file.
- Require a secure context for camera access.
- Require Supabase Email/password authentication and private user-scoped data policies.

## Brand Commitments

- Preserve the existing product name: Book Bulk Scanner.
- Keep the product practical and mobile-first.
- Do not upload scan images to Supabase or another image-recognition service.

## Evidence on Hand

- Product requirements: `product_requirements_document.md`
- Runtime setup and privacy documentation: `README.md`
- Existing Next.js application and component implementation under `src/`
- Supabase configuration and private-catalog authentication implementation

The Supabase remote schema and RLS policies must match the requirements in
`README.md`; the app does not provision or alter them.

## Product Principles

- Capture first, correct later: scanning multiple books should remain fast.
- Privacy by default: process images locally and persist only reviewed fields.
- Accuracy is user-verifiable: expose extracted text and allow direct editing.
- Private cloud state: every saved catalog row belongs to the signed-in user.
- Responsive, task-focused operation: mobile use is primary, with desktop support.

## Accessibility & Inclusion

- Camera access must provide an image-upload fallback.
- Controls and status feedback must remain usable by keyboard and assistive technology.
- The interface should remain legible and operable across phone and desktop sizes.
