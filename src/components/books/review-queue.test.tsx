// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReviewBook } from "@/lib/books/types";
import { ReviewQueue } from "./review-queue";

afterEach(cleanup);

const book: ReviewBook = {
  id: "dune",
  title: "Dune",
  author: "Frank Herbert",
  publisher: "Ace Books",
  rawText: "Dune\nFrank Herbert\nAce Books",
};

function renderQueue(items: ReviewBook[] = [book]) {
  const onUpdate = vi.fn();
  const onRemove = vi.fn();
  const onReset = vi.fn();
  const onSave = vi.fn();

  render(
    <ReviewQueue
      items={items}
      onRemove={onRemove}
      onReset={onReset}
      onSave={onSave}
      onUpdate={onUpdate}
      saving={false}
    />,
  );

  return { onUpdate, onRemove, onReset, onSave };
}

describe("ReviewQueue", () => {
  it("shows the count and sends inline edits to the owner", () => {
    const { onUpdate } = renderQueue();
    fireEvent.change(screen.getByLabelText("Title for Dune"), {
      target: { value: "Dune Messiah" },
    });

    expect(screen.getByText("1 book ready for review")).toBeTruthy();
    expect(onUpdate).toHaveBeenCalledWith("dune", { title: "Dune Messiah" });
  });

  it("supports individual removal and batch reset", () => {
    const { onRemove, onReset } = renderQueue();
    fireEvent.click(screen.getByRole("button", { name: "Remove Dune" }));
    fireEvent.click(screen.getByRole("button", { name: "Reset batch" }));

    expect(onRemove).toHaveBeenCalledWith("dune");
    expect(onReset).toHaveBeenCalledOnce();
  });

  it("disables saving when there are no books", () => {
    renderQueue([]);

    expect(screen.getByRole("button", { name: "Save batch" })).toHaveProperty(
      "disabled",
      true,
    );
  });
});
