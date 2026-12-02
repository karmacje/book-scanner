import { describe, expect, it } from "vitest";
import { formatCatalog, formatCatalogEntry, getCatalogFilename } from "./format-catalog";

describe("formatCatalogEntry", () => {
  it("formats one book with a one-based number", () => {
    expect(
      formatCatalogEntry(
        {
          title: "The Hobbit",
          author: "J.R.R. Tolkien",
          publisher: "HarperCollins",
        },
        0,
      ),
    ).toBe('1. "The Hobbit" by J.R.R. Tolkien (Publisher: HarperCollins)');
  });
});

describe("formatCatalog", () => {
  it("joins entries in their original order", () => {
    expect(
      formatCatalog([
        { title: "Dune", author: "Frank Herbert", publisher: "Ace Books" },
        { title: "Kindred", author: "Octavia Butler", publisher: "Beacon Press" },
      ]),
    ).toBe(
      '1. "Dune" by Frank Herbert (Publisher: Ace Books)\n2. "Kindred" by Octavia Butler (Publisher: Beacon Press)',
    );
  });
});

describe("getCatalogFilename", () => {
  it("uses the local date in the export filename", () => {
    expect(getCatalogFilename(new Date(2026, 11, 1))).toBe(
      "Book_Batch_2026-12-01.txt",
    );
  });
});
