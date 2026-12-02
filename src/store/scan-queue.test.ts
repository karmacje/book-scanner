import { beforeEach, describe, expect, it } from "vitest";
import type { ReviewBook } from "@/lib/books/types";
import { useScanQueueStore } from "./scan-queue";

const firstBook: ReviewBook = {
  id: "first",
  title: "Dune",
  author: "Frank Herbert",
  publisher: "Ace Books",
  rawText: "Dune\nFrank Herbert\nAce Books",
};

const secondBook: ReviewBook = {
  id: "second",
  title: "Kindred",
  author: "Octavia Butler",
  publisher: "Beacon Press",
  rawText: "Kindred\nOctavia Butler\nBeacon Press",
};

beforeEach(() => {
  useScanQueueStore.setState({ items: [] });
});

describe("useScanQueueStore", () => {
  it("adds a book and exposes the current count", () => {
    useScanQueueStore.getState().addBook(firstBook);

    expect(useScanQueueStore.getState().items).toEqual([firstBook]);
  });

  it("updates editable fields without changing id or raw text", () => {
    useScanQueueStore.getState().addBook(firstBook);
    useScanQueueStore.getState().updateBook("first", { title: "Dune Messiah" });

    expect(useScanQueueStore.getState().items[0]).toEqual({
      ...firstBook,
      title: "Dune Messiah",
    });
  });

  it("removes only the selected book", () => {
    useScanQueueStore.getState().addBook(firstBook);
    useScanQueueStore.getState().addBook(secondBook);
    useScanQueueStore.getState().removeBook("first");

    expect(useScanQueueStore.getState().items).toEqual([secondBook]);
  });

  it("clears every queued book", () => {
    useScanQueueStore.getState().addBook(firstBook);
    useScanQueueStore.getState().addBook(secondBook);
    useScanQueueStore.getState().clearQueue();

    expect(useScanQueueStore.getState().items).toEqual([]);
  });
});
