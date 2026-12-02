import { describe, expect, it } from "vitest";
import { parseOcrText } from "./parse-ocr";

describe("parseOcrText", () => {
  it("extracts a labeled author and the bottommost publisher", () => {
    expect(
      parseOcrText("The Hobbit\nby J.R.R. Tolkien\nHarperCollins"),
    ).toEqual({
      title: "The Hobbit",
      author: "J.R.R. Tolkien",
      publisher: "HarperCollins",
    });
  });

  it("uses the second line as author when there is no label", () => {
    expect(parseOcrText("Dune\nFrank Herbert\nAce Books")).toEqual({
      title: "Dune",
      author: "Frank Herbert",
      publisher: "Ace Books",
    });
  });

  it("uses field-specific fallbacks for empty OCR", () => {
    expect(parseOcrText(" \n \t")).toEqual({
      title: "Unknown Title",
      author: "Unknown Author",
      publisher: "Unknown Publisher",
    });
  });

  it("keeps a single detected line and fills missing fields", () => {
    expect(parseOcrText("The Left Hand of Darkness")).toEqual({
      title: "The Left Hand of Darkness",
      author: "Unknown Author",
      publisher: "Unknown Publisher",
    });
  });
});
