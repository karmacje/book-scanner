import type { BookInsert, ReviewBook } from "./types";

interface InsertResult {
  error: { message: string } | null;
}

export async function saveReviewQueue(
  items: ReadonlyArray<ReviewBook>,
  insertRows: (rows: BookInsert[]) => PromiseLike<InsertResult>,
  clearQueue: () => void,
): Promise<void> {
  const rows = items.map(({ title, author, publisher, rawText }) => ({
    title,
    author,
    publisher,
    raw_text: rawText,
  }));
  const { error } = await insertRows(rows);

  if (error) {
    throw new Error(error.message);
  }

  clearQueue();
}
