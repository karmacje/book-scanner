import { create } from "zustand";
import type { ReviewBook } from "@/lib/books/types";

interface ScanQueueState {
  items: ReviewBook[];
  addBook: (book: ReviewBook) => void;
  updateBook: (
    id: string,
    patch: Partial<Pick<ReviewBook, "title" | "author" | "publisher">>,
  ) => void;
  removeBook: (id: string) => void;
  clearQueue: () => void;
}

export const useScanQueueStore = create<ScanQueueState>((set) => ({
  items: [],
  addBook: (book) =>
    set((state) => ({
      items: [...state.items, book],
    })),
  updateBook: (id, patch) =>
    set((state) => ({
      items: state.items.map((book) =>
        book.id === id ? { ...book, ...patch } : book,
      ),
    })),
  removeBook: (id) =>
    set((state) => ({
      items: state.items.filter((book) => book.id !== id),
    })),
  clearQueue: () => set({ items: [] }),
}));
