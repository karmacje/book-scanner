"use client";

import type { ReviewBook } from "@/lib/books/types";

interface ReviewQueueProps {
  items: ReadonlyArray<ReviewBook>;
  onUpdate: (
    id: string,
    patch: Partial<Pick<ReviewBook, "title" | "author" | "publisher">>,
  ) => void;
  onRemove: (id: string) => void;
  onReset: () => void;
  onSave: () => void;
  saving: boolean;
}

export function ReviewQueue({
  items,
  onUpdate,
  onRemove,
  onReset,
  onSave,
  saving,
}: ReviewQueueProps) {
  const empty = items.length === 0;

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800">
            Review and edit
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Review batch
          </h2>
          <p aria-live="polite" className="mt-2 text-sm leading-6 text-stone-600">
            {items.length} {items.length === 1 ? "book" : "books"} ready for
            review
          </p>
        </div>
        <button
          className="min-h-10 self-start rounded-xl border border-rose-200 bg-rose-50 px-4 text-sm font-semibold text-rose-800 transition hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700 disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
          disabled={empty || saving}
          onClick={onReset}
          type="button"
        >
          Reset batch
        </button>
      </header>

      {empty ? (
        <div className="rounded-3xl border border-dashed border-stone-300 bg-white px-5 py-14 text-center shadow-sm">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-2xl font-semibold text-emerald-900">
            +
          </span>
          <p className="mt-5 text-lg font-semibold text-stone-900">
            Your review batch is empty.
          </p>
          <p className="mt-2 text-sm leading-6 text-stone-600">
            Scan or upload a cover to add a book.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((book, index) => (
            <article
              className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6"
              key={book.id}
            >
              <div className="mb-5 flex items-center justify-between gap-3">
                <h3 className="flex items-center gap-3 font-semibold text-stone-900">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-sm font-bold text-emerald-900">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  Book {index + 1}
                </h3>
                <button
                  aria-label={`Remove ${book.title}`}
                  className="min-h-9 rounded-lg bg-rose-50 px-3 text-sm font-semibold text-rose-800 transition hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={saving}
                  onClick={() => onRemove(book.id)}
                  type="button"
                >
                  Remove
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <label
                  className="block text-sm font-semibold text-stone-700"
                  htmlFor={`title-${book.id}`}
                >
                  Title
                  <input
                    aria-label={`Title for ${book.title}`}
                    className="mt-2 min-h-12 w-full rounded-xl border border-stone-300 bg-stone-50 px-3 text-base font-normal text-stone-900 outline-none transition focus-visible:border-emerald-700 focus-visible:ring-4 focus-visible:ring-emerald-700/10"
                    id={`title-${book.id}`}
                    onChange={(event) =>
                      onUpdate(book.id, { title: event.target.value })
                    }
                    value={book.title}
                  />
                </label>
                <label
                  className="block text-sm font-semibold text-stone-700"
                  htmlFor={`author-${book.id}`}
                >
                  Author
                  <input
                    aria-label={`Author for ${book.title}`}
                    className="mt-2 min-h-12 w-full rounded-xl border border-stone-300 bg-stone-50 px-3 text-base font-normal text-stone-900 outline-none transition focus-visible:border-emerald-700 focus-visible:ring-4 focus-visible:ring-emerald-700/10"
                    id={`author-${book.id}`}
                    onChange={(event) =>
                      onUpdate(book.id, { author: event.target.value })
                    }
                    value={book.author}
                  />
                </label>
                <label
                  className="block text-sm font-semibold text-stone-700"
                  htmlFor={`publisher-${book.id}`}
                >
                  Publisher
                  <input
                    aria-label={`Publisher for ${book.title}`}
                    className="mt-2 min-h-12 w-full rounded-xl border border-stone-300 bg-stone-50 px-3 text-base font-normal text-stone-900 outline-none transition focus-visible:border-emerald-700 focus-visible:ring-4 focus-visible:ring-emerald-700/10"
                    id={`publisher-${book.id}`}
                    onChange={(event) =>
                      onUpdate(book.id, { publisher: event.target.value })
                    }
                    value={book.publisher}
                  />
                </label>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          {empty ? (
            <p className="text-sm text-stone-600">
              Scan a cover to add books before saving.
            </p>
          ) : (
            <>
              <p className="font-semibold text-stone-900">Ready to save?</p>
              <p className="mt-1 text-sm text-stone-600">
                {items.length} {items.length === 1 ? "book" : "books"} will be
                added to your catalog.
              </p>
            </>
          )}
        </div>
        <button
          className="min-h-12 w-full rounded-xl bg-emerald-900 px-6 font-semibold text-white transition hover:bg-emerald-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          disabled={empty || saving}
          onClick={onSave}
          type="button"
        >
          {saving ? "Saving books..." : "Save batch"}
        </button>
      </div>
    </section>
  );
}
