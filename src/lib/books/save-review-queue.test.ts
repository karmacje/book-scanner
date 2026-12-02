import { describe, expect, it, vi } from "vitest";
import type { ReviewBook } from "./types";
import { saveReviewQueue } from "./save-review-queue";

const books: ReviewBook[] = [
  {
    id: "first",
    title: "Dune",
    author: "Frank Herbert",
    publisher: "Ace Books",
    rawText: "Dune\nFrank Herbert\nAce Books",
  },
  {
    id: "second",
    title: "Kindred",
    author: "Octavia Butler",
    publisher: "Beacon Press",
    rawText: "Kindred\nOctavia Butler\nBeacon Press",
  },
];

describe("saveReviewQueue", () => {
  it("inserts all reviewed books once and clears only after success", async () => {
    const insertRows = vi.fn().mockResolvedValue({ error: null });
    const clearQueue = vi.fn();

    await saveReviewQueue(books, insertRows, clearQueue);

    expect(insertRows).toHaveBeenCalledOnce();
    expect(insertRows).toHaveBeenCalledWith([
      {
        title: "Dune",
        author: "Frank Herbert",
        publisher: "Ace Books",
        raw_text: "Dune\nFrank Herbert\nAce Books",
      },
      {
        title: "Kindred",
        author: "Octavia Butler",
        publisher: "Beacon Press",
        raw_text: "Kindred\nOctavia Butler\nBeacon Press",
      },
    ]);
    expect(clearQueue).toHaveBeenCalledOnce();
  });

  it("preserves the queue when the bulk insert fails", async () => {
    const insertRows = vi
      .fn()
      .mockResolvedValue({ error: { message: "insert denied" } });
    const clearQueue = vi.fn();

    await expect(saveReviewQueue(books, insertRows, clearQueue)).rejects.toThrow(
      "insert denied",
    );
    expect(insertRows).toHaveBeenCalledOnce();
    expect(clearQueue).not.toHaveBeenCalled();
  });
});
