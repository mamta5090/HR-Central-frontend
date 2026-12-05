"use client";

/**
 * Browser-only PDF text extraction.
 *
 * PDF.js depends on DOM APIs (for example `DOMMatrix`) that do not exist in
 * the Node/serverless runtime, so it must never be imported during SSR. Both
 * the library and its worker are loaded with dynamic imports inside this
 * function, which only runs from client-side event handlers.
 */

const LINE_THRESHOLD = 4.6;

// Guard against unexpectedly large text payloads. Multer's default field
// limit is 1 MB, so stay comfortably below it.
const MAX_TEXT_LENGTH = 800_000;

type PdfTextItem = {
  str?: string;
  transform?: number[];
  width?: number;
  height?: number;
  hasEOL?: boolean;
};

const getTextItem = (item: unknown): PdfTextItem | null => {
  if (!item || typeof item !== "object") return null;
  const value = item as PdfTextItem;
  return typeof value.str === "string" ? value : null;
};

/**
 * Extract text from a PDF in the browser, preserving the line structure the
 * holiday parser expects.
 *
 * Mirrors the line-enforcement logic PDF.js wrappers use: text items on the
 * same visual line are concatenated, while larger vertical gaps become
 * newlines. This keeps the holiday / month detection working unchanged.
 */
export async function extractPdfText(file: File): Promise<string> {
  if (typeof window === "undefined") {
    throw new Error("PDF parsing is only available in the browser.");
  }

  // Dynamic imports keep PDF.js out of the server bundle. Importing the
  // worker module sets `globalThis.pdfjsWorker`, which lets PDF.js run its
  // built-in (fake) worker on the main thread without needing a worker URL.
  let pdfjs: typeof import("pdfjs-dist");
  try {
    [pdfjs] = await Promise.all([
      import("pdfjs-dist"),
      import("pdfjs-dist/build/pdf.worker.min.mjs"),
    ]);
  } catch {
    throw new Error(
      "Unable to load the PDF parser. Please refresh the page and try again."
    );
  }

  const data = new Uint8Array(await file.arrayBuffer());
  const loadingTask = pdfjs.getDocument({ data, isEvalSupported: false });

  try {
    const pdf = await loadingTask.promise;
    const pageTexts: string[] = [];

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const viewport = page.getViewport({ scale: 1 });
      const textContent = await page.getTextContent();
      const buffer: string[] = [];

      let lastY: number | undefined;
      let lineHeight = 0;

      for (const rawItem of textContent.items) {
        const item = getTextItem(rawItem);
        if (!item) continue;

        const str = item.str ?? "";
        const transform = item.transform;
        if (!transform || transform.length < 6) continue;

        const [, y] = viewport.convertToViewportPoint(transform[4], transform[5]);

        if (lastY !== undefined && Math.abs(lastY - y) > LINE_THRESHOLD) {
          const lastItem = buffer.length ? buffer[buffer.length - 1] : undefined;
          const startsNewLine =
            str.startsWith("\n") || (str.trim() === "" && item.hasEOL === true);

          if (lastItem !== undefined && !lastItem.endsWith("\n") && !startsNewLine) {
            if (Math.abs(lastY - y) - 1 > lineHeight) {
              buffer.push("\n");
              lineHeight = 0;
            }
          }
        }

        buffer.push(str);
        lastY = y;
        lineHeight = Math.max(lineHeight, item.height ?? 0);

        if (item.hasEOL) buffer.push("\n");
        if (item.hasEOL || str.endsWith("\n")) lineHeight = 0;
      }

      pageTexts.push(buffer.join(""));
      page.cleanup();
    }

    const text = pageTexts.join("\n\n").replace(/\u0000/g, "").trim();

    if (!text) {
      throw new Error(
        "No readable text was found in this PDF. It may be image-based or empty."
      );
    }

    return text.slice(0, MAX_TEXT_LENGTH);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    if (message.startsWith("No readable text")) {
      throw error;
    }

    throw new Error(
      message || "Could not read the selected PDF. Please try again."
    );
  } finally {
    await loadingTask.destroy().catch(() => undefined);
  }
}
