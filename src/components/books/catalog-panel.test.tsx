// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { BookRecord } from "@/lib/books/types";
import { CatalogPanel } from "./catalog-panel";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const books: BookRecord[] = [
  {
    id: "dune",
    user_id: "reader",
    title: "Dune",
    author: "Frank Herbert",
    publisher: "Ace Books",
    raw_text: "Dune\nFrank Herbert\nAce Books",
    created_at: "2026-12-01T00:00:00Z",
  },
];

describe("CatalogPanel", () => {
  it("copies the complete formatted catalog", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    render(<CatalogPanel books={books} error={null} loading={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Copy all" }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(
        '1. "Dune" by Frank Herbert (Publisher: Ace Books)',
      );
    });
  });

  it("copies a single numbered catalog entry", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    render(<CatalogPanel books={books} error={null} loading={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Copy Dune" }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(
        '1. "Dune" by Frank Herbert (Publisher: Ace Books)',
      );
    });
  });

  it("downloads a dated text file", () => {
    const createObjectURL = vi.fn().mockReturnValue("blob:catalog");
    const revokeObjectURL = vi.fn();
    vi.stubGlobal("URL", { createObjectURL, revokeObjectURL });
    let downloadName = "";
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(
      function (this: HTMLAnchorElement) {
        downloadName = this.download;
      },
    );
    render(<CatalogPanel books={books} error={null} loading={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Export .txt" }));

    expect(createObjectURL).toHaveBeenCalledOnce();
    expect(downloadName).toMatch(/^Book_Batch_\d{4}-\d{2}-\d{2}\.txt$/);
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:catalog");
  });
});
