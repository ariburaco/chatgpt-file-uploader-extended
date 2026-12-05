import { describe, expect, test } from "bun:test";
import { read, utils, write } from "xlsx";
import { getFileKind } from "../src/helpers/file-kind";
import { sheetToText } from "../src/helpers/sheet-text";
import { splitText } from "../src/helpers/split-text";

describe("getFileKind", () => {
  test("zip on Windows is still a zip (#9, #10)", () => {
    expect(getFileKind("project.zip", "application/x-zip-compressed")).toBe(
      "zip"
    );
  });

  test("legacy .xls is read as a spreadsheet, not as text (#10)", () => {
    expect(getFileKind("data.xls", "application/vnd.ms-excel")).toBe("excel");
  });

  test("csv stays text even when Windows calls it ms-excel", () => {
    expect(getFileKind("data.csv", "application/vnd.ms-excel")).toBe("text");
  });

  test("falls back to the MIME type when there is no known extension", () => {
    expect(getFileKind("report", "application/pdf")).toBe("pdf");
    expect(getFileKind("photo", "image/png")).toBe("image");
    expect(getFileKind("notes", "")).toBe("text");
  });

  test("extension check ignores case", () => {
    expect(getFileKind("REPORT.PDF", "")).toBe("pdf");
  });
});

describe("splitText", () => {
  test("short text is one part", async () => {
    expect(await splitText("hello", 500, 100)).toEqual(["hello"]);
  });

  test("the last part of the text is never lost (#16)", async () => {
    const lines = Array.from({ length: 400 }, (_, i) => `line ${i} of the file`);
    const text = lines.join("\n");
    const parts = await splitText(text, 500, 100);

    expect(parts.length).toBeGreaterThan(Math.ceil(text.length / 500));
    expect(parts[parts.length - 1]).toContain("line 399 of the file");
    for (const line of lines) {
      expect(parts.some((part) => part.includes(line))).toBe(true);
    }
  });

  test("an overlap bigger than the chunk does not throw", async () => {
    const parts = await splitText("word ".repeat(200), 50, 500);
    expect(parts.length).toBeGreaterThan(1);
  });
});

describe("sheetToText", () => {
  test("keeps numbers and dates, not only text cells", () => {
    const sheet = utils.aoa_to_sheet([
      ["name", "price", "count"],
      ["apple", 1.5, 10],
    ]);
    const book = utils.book_new();
    utils.book_append_sheet(book, sheet, "Sheet1");
    const xls = write(book, { type: "array", bookType: "biff8" });
    const parsed = read(new Uint8Array(xls), { type: "array" });

    expect(sheetToText(parsed.Sheets["Sheet1"])).toBe(
      "name,price,count\napple,1.5,10"
    );
  });
});
