import type { BookRecord } from "./types";

type CatalogBook = Pick<BookRecord, "title" | "author" | "publisher">;

export function formatCatalogEntry(book: CatalogBook, index: number): string {
  return `${index + 1}. "${book.title}" by ${book.author} (Publisher: ${book.publisher})`;
}

export function formatCatalog(books: ReadonlyArray<CatalogBook>): string {
  return books.map(formatCatalogEntry).join("\n");
}

export function getCatalogFilename(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `Book_Batch_${year}-${month}-${day}.txt`;
}
