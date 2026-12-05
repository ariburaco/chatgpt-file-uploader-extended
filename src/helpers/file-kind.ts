export type FileKind = "pdf" | "word" | "excel" | "zip" | "image" | "text";

const EXTENSION_KINDS: Record<string, FileKind> = {
  pdf: "pdf",
  docx: "word",
  xlsx: "excel",
  xls: "excel",
  xlsm: "excel",
  ods: "excel",
  zip: "zip",
  png: "image",
  jpg: "image",
  jpeg: "image",
  bmp: "image",
  webp: "image",
  gif: "image",
};

const MIME_KINDS: Record<string, FileKind> = {
  "application/pdf": "pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    "word",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "excel",
  // Windows reports .zip files as x-zip-compressed (#9, #10).
  "application/zip": "zip",
  "application/x-zip-compressed": "zip",
  "application/x-zip": "zip",
};

export function getExtension(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  return dot === -1 ? "" : fileName.slice(dot + 1).toLowerCase();
}

// The file name decides first. Browsers and operating systems report MIME types
// differently, and Windows even calls .csv files "application/vnd.ms-excel".
export function getFileKind(fileName: string, mimeType: string): FileKind {
  const byExtension = EXTENSION_KINDS[getExtension(fileName)];
  if (byExtension) return byExtension;
  if (mimeType.startsWith("image/")) return "image";
  return MIME_KINDS[mimeType] ?? "text";
}
