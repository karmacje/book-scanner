"use client";

import { useState } from "react";
import { CameraCapture } from "./camera-capture";
import { useOcr } from "./use-ocr";
import { parseOcrText } from "@/lib/books/parse-ocr";
import type { ReviewBook } from "@/lib/books/types";
import { useScanQueueStore } from "@/store/scan-queue";

function errorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return "Text recognition failed. Please try another image.";
}

export function ScanPanel() {
  const addBook = useScanQueueStore((state) => state.addBook);
  const queueCount = useScanQueueStore((state) => state.items.length);
  const { recognize, isProcessing, progress } = useOcr();
  const [cameraError, setCameraError] = useState("");
  const [processingError, setProcessingError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function processImage(image: Blob | File) {
    setCameraError("");
    setProcessingError("");
    setSuccessMessage("");

    try {
      const rawText = await recognize(image);
      const parsed = parseOcrText(rawText);
      const book: ReviewBook = {
        id: crypto.randomUUID(),
        ...parsed,
        rawText,
      };
      addBook(book);
      setSuccessMessage(`Added "${book.title}" to your review queue.`);
    } catch (error) {
      setProcessingError(errorMessage(error));
    }
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) {
      void processImage(file);
    }
  }

  return (
    <section className="space-y-6 lg:space-y-8">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800">
            Scan your collection
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Scan book covers
          </h2>
          <p className="mt-3 text-sm leading-6 text-stone-600 sm:text-base">
            Capture a cover or choose a photo. Review the recognized details
            before adding books to your catalog.
          </p>
        </div>
        <div className="flex w-fit items-center gap-3 rounded-2xl border border-stone-200 bg-white px-4 py-3 shadow-sm">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-lg font-semibold text-emerald-900">
            {queueCount}
          </span>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
              In this batch
            </p>
            <p className="text-sm font-semibold text-stone-800">
              {queueCount === 1 ? "book" : "books"}
            </p>
          </div>
        </div>
      </header>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(18rem,0.75fr)] lg:gap-6">
        <CameraCapture
          onCapture={(image) => void processImage(image)}
          onError={setCameraError}
        />

        <aside className="space-y-4">
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">
              Alternative
            </p>
            <label className="mt-3 block">
              <span className="text-lg font-semibold text-stone-900">
                Choose a photo
              </span>
              <span className="mt-1.5 block text-sm leading-6 text-stone-600">
                Select a book cover image from your device.
              </span>
              <input
                accept="image/*"
                capture="environment"
                className="mt-5 block min-h-12 w-full cursor-pointer rounded-xl border border-stone-300 bg-white text-sm text-stone-700 transition file:mr-3 file:min-h-12 file:border-0 file:bg-emerald-50 file:px-4 file:font-semibold file:text-emerald-950 hover:file:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
                disabled={isProcessing}
                onChange={handleFileChange}
                type="file"
              />
            </label>
          </div>

          <div className="rounded-2xl bg-emerald-950 p-5 text-white sm:p-6">
            <p className="text-sm font-semibold">Private, on-device scanning</p>
            <p className="mt-2 text-sm leading-6 text-emerald-100/85">
              Images stay on this device. Text recognition runs in your browser;
              only reviewed book details are saved.
            </p>
          </div>
        </aside>
      </div>

      {isProcessing && (
        <div
          aria-live="polite"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm text-emerald-950"
          role="status"
        >
          <div className="flex items-center justify-between gap-3">
            <span>Reading cover locally...</span>
            <span>{progress}%</span>
          </div>
          <progress
            aria-label="OCR progress"
            className="mt-2 h-2 w-full accent-emerald-800"
            max={100}
            value={progress}
          />
        </div>
      )}
      {cameraError && (
        <p
          className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-5 text-amber-900"
          role="alert"
        >
          {cameraError}
        </p>
      )}
      {processingError && (
        <p
          className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-800"
          role="alert"
        >
          {processingError}
        </p>
      )}
      {successMessage && (
        <p
          className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-5 text-emerald-900"
          role="status"
        >
          {successMessage}
        </p>
      )}
    </section>
  );
}
