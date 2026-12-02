const UNKNOWN_TITLE = "Unknown Title";
const UNKNOWN_AUTHOR = "Unknown Author";
const UNKNOWN_PUBLISHER = "Unknown Publisher";

const authorPrefix = /^(?:by|author)\s*[:\-]?\s*/i;
const publisherPrefix = /^publisher\s*[:\-]?\s*/i;

export function parseOcrText(
  rawText: string,
): { title: string; author: string; publisher: string } {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const [titleLine, ...detailLines] = lines;

  let authorIndex = detailLines.findIndex((line) => authorPrefix.test(line));
  if (authorIndex === -1 && detailLines.length > 0) {
    authorIndex = 0;
  }

  const authorLine = authorIndex === -1 ? "" : detailLines[authorIndex];
  const author = authorLine.replace(authorPrefix, "").trim();
  const publisherLines = detailLines.filter((_, index) => index !== authorIndex);
  const publisherLine = publisherLines[publisherLines.length - 1] ?? "";
  const publisher = publisherLine.replace(publisherPrefix, "").trim();

  return {
    title: titleLine || UNKNOWN_TITLE,
    author: author || UNKNOWN_AUTHOR,
    publisher: publisher || UNKNOWN_PUBLISHER,
  };
}
