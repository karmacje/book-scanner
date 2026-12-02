"use client";

import { useState } from "react";
import {
  formatCatalog,
  formatCatalogEntry,
  getCatalogFilename,
} from "@/lib/books/format-catalog";
import type { BookRecord } from "@/lib/books/types";

interface CatalogPanelProps {
  books: ReadonlyArray<BookRecord>;
  loading: boolean;
  error: string | null;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return "The requested catalog action failed. Please try again.";
}

export function CatalogPanel({ books, loading, error }: CatalogPanelProps) {
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const catalogText = formatCatalog(books);

  async function copyText(text: string) {
    setActionMessage("");
    setActionError("");

    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard access is unavailable in this browser.");
      }
      await navigator.clipboard.writeText(text);
      setActionMessage("Catalog copied to clipboard.");
    } catch (copyError) {
      setActionError(getErrorMessage(copyError));
    }
  }

  function exportText() {
    setActionMessage("");
    setActionError("");

    let downloadUrl: string | null = null;
    let link: HTMLAnchorElement | null = null;
    try {
      const file = new Blob([catalogText], { type: "text/plain;charset=utf-8" });
      downloadUrl = URL.createObjectURL(file);
      link = document.createElement("a");
      link.href = downloadUrl;
      link.download = getCatalogFilename(new Date());
      document.body.append(link);
      link.click();
      setActionMessage("Catalog exported.");
    } catch (exportError) {
      setActionError(getErrorMessage(exportError));
    } finally {
      link?.remove();
      if (downloadUrl) {
        URL.revokeObjectURL(downloadUrl);
      }
    }
  }

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800">
            Your library
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Saved catalog
          </h2>
          <p className="mt-2 text-sm leading-6 text-stone-600">
            {books.length} {books.length === 1 ? "book" : "books"} in your
            private library
          </p>
        </div>
        <div className="flex flex-wrap gap-2 sm:justify-end">
          <button
            className="min-h-11 rounded-xl border border-emerald-200 bg-emerald-50 px-4 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={books.length === 0 || loading}
            onClick={() => void copyText(catalogText)}
            type="button"
          >
            Copy all
          </button>
          <button
            className="min-h-11 rounded-xl bg-emerald-900 px-4 text-sm font-semibold text-white transition hover:bg-emerald-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={books.length === 0 || loading}
            onClick={exportText}
            type="button"
          >
            Export .txt
          </button>
        </div>
      </header>

      {loading && (
        <p
          className="rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-600"
          role="status"
        >
          Loading your saved books...
        </p>
      )}
      {error && (
        <p
          className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-800"
          role="alert"
        >
          {error}
        </p>
      )}
      {actionError && (
        <p
          className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-800"
          role="alert"
        >
          {actionError}
        </p>
      )}
      {actionMessage && (
        <p
          className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-5 text-emerald-900"
          role="status"
        >
          {actionMessage}
        </p>
      )}

      {books.length === 0 ? (
        !loading && (
          <div className="rounded-3xl border border-dashed border-stone-300 bg-white px-5 py-14 text-center shadow-sm">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-lg font-bold text-emerald-900">
              B
            </span>
            <p className="mt-5 text-lg font-semibold text-stone-900">
              No books saved yet.
            </p>
            <p className="mt-2 text-sm leading-6 text-stone-600">
              Scan a batch to start your catalog.
            </p>
          </div>
        )
      ) : (
        <ol className="space-y-3">
          {books.map((book, index) => (
            <li
              className="flex items-start justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:items-center sm:p-5"
              key={book.id}
            >
              <div className="flex min-w-0 items-start gap-3 sm:gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-xs font-bold text-stone-600">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="min-w-0 break-words pt-1 text-sm leading-6 text-stone-800 sm:text-base">
                  {formatCatalogEntry(book, index)}
                </p>
              </div>
              <button
                aria-label={`Copy ${book.title}`}
                className="min-h-10 shrink-0 rounded-xl border border-emerald-200 bg-emerald-50 px-3 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
                onClick={() =>
                  void copyText(formatCatalogEntry(book, index))
                }
                type="button"
              >
                Copy
              </button>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
