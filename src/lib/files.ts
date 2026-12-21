// File rules shared by the browser and the server. The server never trusts the browser's
// MIME type: it checks the first bytes of every uploaded file against the expected signature.

export type FileRule = { ext: string; mime: string; magic: (b: Uint8Array) => boolean; image: boolean };

const starts = (b: Uint8Array, sig: number[], at = 0) => sig.every((v, i) => b[at + i] === v);
const ascii = (s: string) => [...s].map((c) => c.charCodeAt(0));

export const FILE_RULES: FileRule[] = [
  { ext: ".pdf", mime: "application/pdf", magic: (b) => starts(b, ascii("%PDF-")), image: false },
  { ext: ".png", mime: "image/png", magic: (b) => starts(b, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), image: true },
  { ext: ".jpg", mime: "image/jpeg", magic: (b) => starts(b, [0xff, 0xd8, 0xff]), image: true },
  { ext: ".jpeg", mime: "image/jpeg", magic: (b) => starts(b, [0xff, 0xd8, 0xff]), image: true },
  { ext: ".webp", mime: "image/webp", magic: (b) => starts(b, ascii("RIFF")) && starts(b, ascii("WEBP"), 8), image: true },
  { ext: ".doc", mime: "application/msword", magic: (b) => starts(b, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]), image: false },
  { ext: ".docx", mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", magic: (b) => starts(b, [0x50, 0x4b, 0x03, 0x04]), image: false },
];

// What each upload path accepts.
export const INQUIRY_UPLOADS = { exts: [".pdf", ".doc", ".docx", ".png", ".jpg", ".jpeg"], maxBytes: 10 * 1024 * 1024, maxFiles: 3 };
export const MEDIA_UPLOADS = { exts: [".png", ".jpg", ".jpeg", ".webp", ".pdf", ".doc", ".docx"], maxBytes: 15 * 1024 * 1024 };

export const extOf = (name: string) => {
  const i = name.lastIndexOf(".");
  return i < 0 ? "" : name.slice(i).toLowerCase();
};
export const ruleFor = (name: string) => FILE_RULES.find((r) => r.ext === extOf(name));

// Keeps a readable name for downloads, with anything odd replaced.
export function safeFilename(name: string): string {
  const ext = extOf(name);
  const base = name.slice(0, name.length - ext.length).normalize("NFKD").replace(/[^\w.-]+/g, "-").replace(/^[-.]+|[-.]+$/g, "").slice(0, 80) || "file";
  return base + ext;
}

// Total storage allowed for the media library (MEDIA_QUOTA_MB, default 2 GB).
export const mediaQuotaBytes = () => Number(process.env.MEDIA_QUOTA_MB || 2048) * 1024 * 1024;
