"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Download,
  Eye,
  FileDown,
  FileText,
  LockKeyhole,
  RotateCcw,
  Stethoscope,
  Trash2,
  Upload,
  UserRound,
  ChevronDown,
} from "lucide-react";
import { useReducedMotion } from "../components/use-reduced-motion";
import { DynamicThemeStyles, useMagangTheme } from "../components/magang-theme";
import { members } from "../../lib/members";

// ========================================
// TEMPLATE SURAT IZIN — DOCX DAN PDF
// Install: npm install docx pdf-lib
// ========================================

const LEAVE_TITLE = "SURAT PERMOHONAN IZIN";
const LEAVE_PROGRAM = "MagangHub Kementerian Ketenagakerjaan Batch II";
const LEAVE_RECIPIENT = [
  "Yth. Mentor Program MagangHub",
  "Badan Pusat Statistik Kabupaten Karangasem",
  "di tempat",
];
const LEAVE_CLOSING = "Demikian surat permohonan izin ini saya sampaikan. Atas perhatian dan pengertian Bapak/Ibu, saya mengucapkan terima kasih.";

const leaveTypes = [
  { id: "sakit", label: "Izin Sakit", description: "Kondisi kesehatan", icon: Stethoscope },
  { id: "kegiatan", label: "Izin Kegiatan", description: "Mengikuti suatu kegiatan", icon: CalendarDays },
  { id: "khusus", label: "Izin Khusus", description: "Keperluan pribadi lainnya", icon: FileText },
] as const;

type LeaveType = (typeof leaveTypes)[number]["id"];
type LeaveForm = {
  type: LeaveType;
  memberId: string;
  name: string;
  position: string;
  city: string;
  letterDate: string;
  startDate: string;
  endDate: string;
  activityReason: string;
  reason: string;
};
// Foto tanda tangan diproses di perangkat pengguna, tanpa upload ke server.
type LeaveSignature = {
  name: string;
  dataUrl: string;
  bytes: Uint8Array;
  width: number;
  height: number;
};

const LEAVE_SIGNATURE_MAX_BYTES = 5 * 1024 * 1024;
const LEAVE_SIGNATURE_WIDTH_PT = 198;
const LEAVE_SIGNATURE_HEIGHT_PT = 72;
const LEAVE_SIGNATURE_SPACE_PT = 84;
const LEAVE_UNSIGNED_SIGNATURE_SPACE_PT = 58;

function fitLeaveSignature(signature: Pick<LeaveSignature, "width" | "height">) {
  const scale = Math.min(
    LEAVE_SIGNATURE_WIDTH_PT / signature.width,
    LEAVE_SIGNATURE_HEIGHT_PT / signature.height,
  );
  return { width: signature.width * scale, height: signature.height * scale };
}

async function readLeaveSignature(file: File): Promise<LeaveSignature> {
  if (!file.size || file.size > LEAVE_SIGNATURE_MAX_BYTES) {
    throw new Error("Ukuran gambar harus lebih dari 0 dan maksimal 5 MB.");
  }
  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const png = [137, 80, 78, 71, 13, 10, 26, 10].every((byte, i) => header[i] === byte);
  const jpeg = header[0] === 255 && header[1] === 216 && header[2] === 255;
  if (!png && !jpeg) throw new Error("Pilih gambar tanda tangan dalam format PNG atau JPG/JPEG.");

  const url = URL.createObjectURL(new Blob([file], { type: png ? "image/png" : "image/jpeg" }));
  try {
    const image = document.createElement("img");
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("Gambar tidak dapat dibaca. Pilih PNG atau JPG yang valid."));
      image.src = url;
    });
    if (!image.naturalWidth || !image.naturalHeight || image.naturalWidth * image.naturalHeight > 25000000) {
      throw new Error("Resolusi gambar terlalu besar atau tidak valid. Gunakan gambar yang lebih kecil.");
    }
    // Simpan sebagai PNG untuk kedua jenis ekspor dan pertahankan aspek serta transparansi.
    const scale = Math.min(1, 1200 / image.naturalWidth, 600 / image.naturalHeight);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Browser tidak dapat memproses gambar tanda tangan.");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((result) => result ? resolve(result) : reject(new Error("Gambar gagal diproses.")), "image/png");
    });
    return {
      name: file.name,
      dataUrl: canvas.toDataURL("image/png"),
      bytes: new Uint8Array(await blob.arrayBuffer()),
      width: canvas.width,
      height: canvas.height,
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}


type LeaveLetter = {
  title: string;
  name: string;
  position: string;
  program: string;
  paragraphs: string[];
  signatureDate: string;
  signature: LeaveSignature | null;
};

function leaveToday() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Asia/Makassar",
  }).formatToParts(new Date());
  const get = (key: string) => parts.find((part) => part.type === key)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

function emptyLeaveForm(today = ""): LeaveForm {
  return {
    type: "sakit", memberId: "", name: "", position: "", city: "Amlapura",
    letterDate: today, startDate: "", endDate: "",
    activityReason: "", reason: "",
  };
}

function formatLeaveDate(date: string) {
  if (!date) return "[tanggal]";
  const value = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(value.getTime())) return "[tanggal]";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  }).format(value);
}

// Kolom alasan adalah kelanjutan dari "sehubungan dengan". Jika pengguna
// menyalin awalan tersebut atau tanda baca di akhir, rapikan agar tidak berulang.
function normalizeLeaveReason(value: string): string {
  return value
    .trim()
    .replace(/\s+/g, " ")
    .replace(/^sehubungan\s+dengan(?:\s+|$)/i, "")
    .replace(/[.!?]+$/, "")
    .trim()
    .replace(/^(Keperluan|Keikutsertaan|Menghadiri|Mengikuti|Adanya|Pelaksanaan)\b/i, (word) => word.toLowerCase());
}

function hasLeaveReason(value: string): boolean {
  return /[\p{L}\p{N}]/u.test(normalizeLeaveReason(value));
}

// Satu sumber redaksi untuk preview, Word dan PDF.
function buildLeaveLetter(form: LeaveForm, signature: LeaveSignature | null = null): LeaveLetter {
  const clean = (value: string, placeholder: string) => value.trim().replace(/\s+/g, " ") || placeholder;
  const name = clean(form.name, "[nama lengkap]");
  const position = clean(form.position, "[posisi magang]");
  const title = LEAVE_TITLE;
  const dateText = form.startDate && form.startDate === form.endDate
    ? `pada tanggal ${formatLeaveDate(form.startDate)}`
    : `terhitung mulai tanggal ${form.startDate ? formatLeaveDate(form.startDate) : "[tanggal mulai]"} sampai dengan ${form.endDate ? formatLeaveDate(form.endDate) : "[tanggal selesai]"}`;
  const opening = `Dengan ini mengajukan permohonan izin untuk tidak mengikuti kegiatan magang ${dateText}, sehubungan dengan `;
  let reason: string;
  if (form.type === "sakit") {
    reason = "kondisi kesehatan saya yang kurang baik sehingga memerlukan waktu untuk beristirahat dan memulihkan diri.";
  } else {
    const inputReason = form.type === "kegiatan" ? form.activityReason : form.reason;
    const fallback = form.type === "kegiatan" ? "[alasan izin kegiatan]" : "[alasan izin khusus]";
    reason = `${hasLeaveReason(inputReason) ? normalizeLeaveReason(inputReason) : fallback}.`;
  }
  return {
    title, name, position: `Peserta Magang (${position})`, program: LEAVE_PROGRAM,
    paragraphs: [opening + reason, LEAVE_CLOSING],
    signatureDate: `${clean(form.city, "[tempat]")}, ${formatLeaveDate(form.letterDate)}`,
    signature,
  };
}

function saveLeaveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}

// Word asli .docx (bukan HTML yang hanya diubah ekstensinya).
async function createLeaveWord(letter: LeaveLetter) {
  const { Document, Packer, Paragraph, TextRun, ImageRun, AlignmentType, LineRuleType, TabStopType } = await import("docx");
  const run = (text: string, bold = false) => new TextRun({
    text, font: "Times New Roman", size: 24, color: "000000", bold,
  });
  const spacing = (before = 0, after = 0) => ({
    before: before * 20, after: after * 20, line: 414, lineRule: LineRuleType.EXACT,
  });
  // Ukuran Letter dan margin 1 inci sesuai dokumen contoh.
  const rows = [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: spacing(0, 20.7), children: [run(letter.title, true)], keepNext: true }),
    ...LEAVE_RECIPIENT.map((line, index) => new Paragraph({
      spacing: spacing(0, index === 2 ? 20.7 : 0), children: [run(line)], keepNext: true,
    })),
    new Paragraph({ spacing: spacing(), children: [run("Dengan hormat,")], keepNext: true }),
    new Paragraph({ spacing: spacing(), children: [run("Saya yang bertanda tangan di bawah ini:")], keepNext: true }),
    ...([["Nama", letter.name], ["Posisi", letter.position], ["Program", letter.program]]).map(([label, value]) =>
      new Paragraph({
        indent: { left: 566 },
        tabStops: [{ type: TabStopType.LEFT, position: 1420 }],
        spacing: spacing(), children: [run(`${label}\t: ${value}`)], keepNext: true,
      })
    ),
    ...letter.paragraphs.map((text, index) => new Paragraph({
      alignment: AlignmentType.JUSTIFIED,
      indent: { firstLine: 850 },
      spacing: spacing(index === 0 ? 13 : 0),
      children: [run(text)],
      widowControl: true,
    })),
    new Paragraph({ alignment: AlignmentType.RIGHT, spacing: spacing(35), children: [run(letter.signatureDate)], keepNext: true, keepLines: true }),
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      spacing: spacing(0, letter.signature ? 0 : LEAVE_UNSIGNED_SIGNATURE_SPACE_PT),
      children: [run("Hormat saya,")], keepNext: true,
    }),
    ...(letter.signature ? [new Paragraph({
      alignment: AlignmentType.RIGHT,
      spacing: { before: 0, after: 0, line: LEAVE_SIGNATURE_SPACE_PT * 20, lineRule: LineRuleType.AT_LEAST },
      children: [new ImageRun({
        type: "png",
        data: letter.signature.bytes,
        transformation: {
          width: Math.max(1, Math.round(fitLeaveSignature(letter.signature).width * 4 / 3)),
          height: Math.max(1, Math.round(fitLeaveSignature(letter.signature).height * 4 / 3)),
        },
      })],
      keepNext: true, keepLines: true,
    })] : []),
    new Paragraph({ alignment: AlignmentType.RIGHT, spacing: spacing(), children: [run(letter.name, true)], keepLines: true }),
  ];
  const doc = new Document({
    title: letter.title,
    sections: [{
      properties: {
        page: {
          size: { width: 12240, height: 15840 },
          margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 },
        },
      },
      children: rows,
    }],
  });
  return Packer.toBlob(doc);
}

// PDF berupa teks yang dapat diseleksi, bukan screenshot halaman web.
async function createLeavePdf(letter: LeaveLetter) {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const pdf = await PDFDocument.create();
  pdf.setTitle(letter.title);
  const regular = await pdf.embedFont(StandardFonts.TimesRoman);
  const bold = await pdf.embedFont(StandardFonts.TimesRomanBold);
  const pageWidth = 612;
  const pageHeight = 792;
  const margin = 72;
  const size = 12;
  const lineHeight = 20.7;
  const right = pageWidth - margin;
  const usableWidth = pageWidth - margin * 2;
  let page = pdf.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin - size;
  const width = (text: string, font = regular) => font.widthOfTextAtSize(text, size);

  // Built-in Times Roman memakai WinAnsi. Gagal dengan pesan jelas bila karakter
  // yang tidak didukung dimasukkan; Word tetap dapat menyimpan karakter Unicode.
  try {
    [...LEAVE_RECIPIENT, letter.title, letter.name, letter.position, letter.program, letter.signatureDate, ...letter.paragraphs].forEach((text) => regular.encodeText(text));
  } catch {
    throw new Error("PDF tidak mendukung salah satu karakter yang diisi. Gunakan huruf Latin atau unduh versi Word.");
  }

  function newPage() {
    page = pdf.addPage([pageWidth, pageHeight]);
    y = pageHeight - margin - size;
  }
  function ensureSpace(height: number) {
    if (y - height < margin - 2) newPage();
  }
  function drawLine(text: string, x: number, font = regular) {
    page.drawText(text, { x, y, size, font, color: rgb(0, 0, 0) });
  }
  function wrapText(text: string, maxWidth: number, firstIndent = 0, font = regular) {
    const lines: string[] = [];
    let line = "";
    let limit = maxWidth - firstIndent;
    for (const word of text.trim().split(/\s+/)) {
      if (!word) continue;
      const combined = line ? `${line} ${word}` : word;
      if (width(combined, font) <= limit) {
        line = combined;
        continue;
      }
      if (line) {
        lines.push(line);
        line = "";
        limit = maxWidth;
      }
      for (const character of word) {
        if (line && width(line + character, font) > limit) {
          lines.push(line);
          line = "";
          limit = maxWidth;
        }
        line += character;
      }
    }
    if (line) lines.push(line);
    return lines;
  }
  function textBlock(text: string, options: {
    align?: "left" | "center" | "right" | "justify";
    indent?: number; before?: number; after?: number; bold?: boolean;
  } = {}) {
    const { align = "left", indent = 0, before = 0, after = 0, bold: isBold = false } = options;
    const font = isBold ? bold : regular;
    const lines = wrapText(text, usableWidth, indent, font);
    if (y - before < margin) newPage();
    else y -= before;
    lines.forEach((line, index) => {
      ensureSpace(0);
      const lineIndent = index === 0 ? indent : 0;
      let x = margin + lineIndent;
      if (align === "center") x = (pageWidth - width(line, font)) / 2;
      if (align === "right") x = right - width(line, font);
      const words = line.split(" ");
      if (align === "justify" && index < lines.length - 1 && words.length > 1) {
        const total = words.reduce((sum, word) => sum + width(word, font), 0);
        const gap = (usableWidth - lineIndent - total) / (words.length - 1);
        for (const word of words) {
          drawLine(word, x, font);
          x += width(word, font) + gap;
        }
      } else {
        drawLine(line, x, font);
      }
      y -= lineHeight;
    });
    y -= after;
  }

  textBlock(letter.title, { align: "center", bold: true, after: 20.7 });
  LEAVE_RECIPIENT.forEach((line, index) => textBlock(line, { after: index === 2 ? 20.7 : 0 }));
  textBlock("Dengan hormat,");
  textBlock("Saya yang bertanda tangan di bawah ini:");
  for (const [label, value] of [["Nama", letter.name], ["Posisi", letter.position], ["Program", letter.program]]) {
    const labelX = margin + 28.3;
    const colonX = margin + 71;
    const valueX = colonX + 7;
    const lines = wrapText(value, right - valueX);
    lines.forEach((line, index) => {
      ensureSpace(0);
      if (index === 0) {
        drawLine(label, labelX);
        drawLine(":", colonX);
      }
      drawLine(line, valueX);
      y -= lineHeight;
    });
  }
  letter.paragraphs.forEach((text, index) => textBlock(text, { align: "justify", indent: 42.5, before: index === 0 ? 13 : 0 }));
  // Blok tanda tangan tetap utuh. Jika ada gambar, tempatkan pada ruang yang sama.
  const signatureLines = wrapText(letter.signatureDate, usableWidth).length + 1 + wrapText(letter.name, usableWidth, 0, bold).length;
  const signatureSpace = letter.signature ? LEAVE_SIGNATURE_SPACE_PT : LEAVE_UNSIGNED_SIGNATURE_SPACE_PT;
  const signatureHeight = 35 + signatureLines * lineHeight + signatureSpace;
  if (y - signatureHeight < margin - lineHeight) newPage();
  textBlock(letter.signatureDate, { align: "right", before: 35 });
  textBlock("Hormat saya,", { align: "right" });
  if (letter.signature) {
    const image = await pdf.embedPng(letter.signature.bytes);
    const fitted = fitLeaveSignature(letter.signature);
    page.drawImage(image, {
      x: right - fitted.width,
      y: y - (signatureSpace + fitted.height) / 2 + 8,
      width: fitted.width,
      height: fitted.height,
    });
  }
  y -= signatureSpace;
  textBlock(letter.name, { align: "right", bold: true });
  const bytes = await pdf.save();
  return new Blob([Uint8Array.from(bytes).buffer], { type: "application/pdf" });
}

const leaveInputClass =
  "w-full min-w-0 rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-[var(--mh-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--mh-primary)] disabled:opacity-50 [color-scheme:dark]";

function LeavePreview({ letter }: { letter: LeaveLetter }) {
  return (
    <article aria-label="Pratinjau isi surat" className="mx-auto aspect-[8.5/11] w-full max-w-[620px] break-words rounded-sm bg-[#FFFEFC] px-[8%] py-[9%] text-[clamp(11px,1.1vw,14px)] leading-[1.72] text-[#161616] shadow-[0_12px_35px_rgba(0,0,0,0.35)]" style={{ fontFamily: '"Times New Roman", Times, serif', fontWeight: 400 }}>
      <h3 className="mb-[1.72em] text-center font-bold">{letter.title}</h3>
      <div className="mb-[1.72em]">
        {LEAVE_RECIPIENT.map((line) => <p key={line}>{line}</p>)}
      </div>
      <p>Dengan hormat,</p>
      <p>Saya yang bertanda tangan di bawah ini:</p>
      <dl className="ml-[5%] grid grid-cols-[3.8em_0.6em_minmax(0,1fr)]">
        {[["Nama", letter.name], ["Posisi", letter.position], ["Program", letter.program]].map(([label, value]) => (
          <div key={label} className="contents"><dt>{label}</dt><dd aria-hidden="true">:</dd><dd>{value}</dd></div>
        ))}
      </dl>
      <div className="mt-[0.8em]">
        {letter.paragraphs.map((text, index) => <p key={index} className="text-justify indent-[2.8em]">{text}</p>)}
      </div>
      <div className="mt-[2.6em] text-right">
        <p>{letter.signatureDate}</p>
        <p>Hormat saya,</p>
        <div className={`flex items-center justify-end ${letter.signature ? "h-[7em]" : "h-[4.7em]"}`}>
          {letter.signature && (
            <Image
              src={letter.signature.dataUrl}
              alt="Tanda tangan peserta"
              width={letter.signature.width}
              height={letter.signature.height}
              unoptimized
              className="max-h-full max-w-[16.5em] object-contain"
              style={{ width: "auto", height: "auto", maxHeight: "6em" }}
            />
          )}
        </div>
        <p className="font-bold">{letter.name}</p>
      </div>
    </article>
  );
}

export default function SuratIzinPage() {
  const [form, setForm] = useState<LeaveForm>(() => emptyLeaveForm());
  const [downloading, setDownloading] = useState<"docx" | "pdf" | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const [signature, setSignature] = useState<LeaveSignature | null>(null);
  const [signatureLoading, setSignatureLoading] = useState(false);
  const [signatureError, setSignatureError] = useState("");
  const signatureInputRef = useRef<HTMLInputElement>(null);
  const signatureRequest = useRef(0);
  const reduceMotion = useReducedMotion();
  const letter = buildLeaveLetter(form, signature);
  const themeStyles = useMagangTheme(reduceMotion);

  useEffect(() => {
    // Resolve the current Bali date after hydration so static rendering stays stable.
    const frame = window.requestAnimationFrame(() => {
      setForm((previous) => previous.letterDate ? previous : { ...previous, letterDate: leaveToday() });
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  function clearSignature() {
    signatureRequest.current += 1;
    setSignature(null);
    setSignatureLoading(false);
    setSignatureError("");
    if (signatureInputRef.current) signatureInputRef.current.value = "";
    setMessage("");
  }

  async function uploadSignature(file: File) {
    const request = ++signatureRequest.current;
    setSignature(null);
    setSignatureLoading(true);
    setSignatureError("");
    setError("");
    setMessage("");
    try {
      const result = await readLeaveSignature(file);
      if (request === signatureRequest.current) setSignature(result);
    } catch (cause) {
      if (request === signatureRequest.current) {
        setSignatureError(cause instanceof Error ? cause.message : "Gambar tanda tangan tidak dapat diproses.");
      }
    } finally {
      if (request === signatureRequest.current) {
        setSignatureLoading(false);
        if (signatureInputRef.current) signatureInputRef.current.value = "";
      }
    }
  }

  function update<K extends keyof LeaveForm>(key: K, value: LeaveForm[K]) {
    // Jangan membawa tanda tangan sebelumnya ketika nama penandatangan diganti.
    if (key === "name" && form.name !== value) clearSignature();
    setForm((previous) => ({ ...previous, ...(key === "name" ? { memberId: "" } : {}), [key]: value }));
    setError("");
    setMessage("");
  }

  function selectMember(id: string) {
    clearSignature();
    const member = members.find((item) => String(item.id) === id);
    setForm((previous) => ({
      ...previous,
      memberId: id,
      name: member?.name ?? "",
      position: member?.role ?? "",
    }));
    setError("");
    setMessage("");
  }

  async function download(format: "docx" | "pdf") {
    if (downloading || signatureLoading) return;
    setError("");
    setMessage("");
    if (!formRef.current?.reportValidity()) return;
    if (!form.name.trim() || !form.position.trim() || !form.city.trim()
      || (form.type === "kegiatan" && !hasLeaveReason(form.activityReason))
      || (form.type === "khusus" && !hasLeaveReason(form.reason))) {
      setError("Lengkapi semua kolom wajib sebelum mengunduh surat.");
      return;
    }
    if (form.endDate < form.startDate) {
      setError("Tanggal selesai izin tidak boleh sebelum tanggal mulai.");
      return;
    }
    setDownloading(format);
    try {
      const snapshot = buildLeaveLetter(form, signature);
      const blob = format === "docx" ? await createLeaveWord(snapshot) : await createLeavePdf(snapshot);
      const fileName = snapshot.name.replace(/[^\p{L}\p{N} ._-]/gu, "").trim().replace(/\s+/g, "_").slice(0, 100) || "Peserta";
      saveLeaveBlob(blob, `Surat_Izin_${form.type}_${fileName}.${format}`);
      setMessage(`File ${format === "docx" ? "Word" : "PDF"} siap diunduh.`);
    } catch (cause) {
      console.error("Gagal membuat surat izin:", cause);
      setError(cause instanceof Error && cause.message.startsWith("PDF tidak mendukung")
        ? cause.message
        : "Surat belum berhasil dibuat. Coba unduh kembali.");
    } finally {
      setDownloading(null);
    }
  }

  return (
    <main style={themeStyles} className="magang-theme relative isolate min-h-screen overflow-clip bg-[#09090B] text-white">
      <DynamicThemeStyles />
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="mh-grid-pattern absolute inset-0 opacity-[0.035]" />
        <div className="mh-bg-soft absolute -left-36 -top-36 h-[420px] w-[420px] rounded-full blur-[150px]" />
        <div className="mh-bg-subtle absolute -right-44 top-1/3 h-[420px] w-[420px] rounded-full blur-[140px]" />
      </div>

      <header className="mh-border sticky top-0 z-40 border-b bg-[#09090B]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">
          <Link href="/" aria-label="Beranda MagangHub" className="flex min-w-0 items-center gap-2.5 rounded-lg">
            <Image src="/logo.png" alt="" width={44} height={44} className="h-10 w-10 shrink-0 object-contain sm:h-11 sm:w-11" priority />
            <span className="min-w-0">
              <span className="block text-lg font-bold tracking-tight text-white sm:text-xl">MagangHub</span>
              <span className="hidden text-[10px] text-zinc-400 sm:block">BPS Kabupaten Karangasem</span>
            </span>
          </Link>
          <Link href="/#template-surat-izin" className="mh-social inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold sm:px-4 sm:text-sm">
            <ArrowLeft size={16} aria-hidden="true" /> Kembali
          </Link>
        </div>
      </header>

      <motion.div
        initial={reduceMotion ? false : "hidden"}
        animate="visible"
        variants={{
          hidden: {},
          visible: { transition: { staggerChildren: reduceMotion ? 0 : 0.09 } },
        }}
        className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pb-20 sm:pt-12 lg:px-10"
      >
        <motion.div
          variants={{ hidden: { opacity: 0, y: 18 }, visible: { opacity: 1, y: 0, transition: { duration: reduceMotion ? 0 : 0.45, ease: "easeOut" } } }}
          className="mb-8 sm:mb-10"
        >
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
            <Link href="/" className="mh-hover-text rounded-sm">Beranda</Link>
            <span aria-hidden="true">/</span>
            <span className="mh-text-light">Surat izin</span>
          </div>
          <h1 className="mt-5 text-[clamp(2.15rem,5.5vw,3.8rem)] font-bold leading-[1.1] tracking-tight">
            Template <span className="mh-gradient-text">Surat Izin.</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            Buat surat permohonan izin MagangHub BPS Kabupaten Karangasem dan unduh dalam format Word atau PDF.
          </p>
        </motion.div>

        <motion.div
          variants={{ hidden: { opacity: 0, y: 14 }, visible: { opacity: 1, y: 0, transition: { duration: reduceMotion ? 0 : 0.4 } } }}
          className="mb-7"
        >
          <h2 className="mb-3 text-sm font-semibold text-zinc-200">Jenis surat izin</h2>
          <div role="group" aria-label="Jenis surat izin" className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-3.5">
            {leaveTypes.map(({ id, label, description, icon: Icon }) => {
              const selected = form.type === id;
              return (
                <motion.button
                  key={id}
                  type="button"
                  disabled={!!downloading}
                  aria-pressed={selected}
                  onClick={() => update("type", id)}
                  whileTap={reduceMotion ? undefined : { scale: 0.985 }}
                  className={`relative isolate flex min-h-[78px] items-center gap-3 rounded-2xl border p-3.5 text-left transition-colors sm:p-4 ${selected ? "mh-border-strong bg-[#151418]" : "mh-border-soft mh-border-hover bg-[#141316]"}`}
                >
                  {selected && (
                    <motion.span
                      layoutId="selected-leave-type"
                      className="mh-bg-soft pointer-events-none absolute inset-0 -z-10 rounded-2xl"
                      transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 330, damping: 32 }}
                    />
                  )}
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${selected ? "mh-bg-soft mh-text-light" : "bg-white/5 text-zinc-400"}`}>
                    <Icon size={22} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-white">{label}</span>
                    <span className="mt-1 block text-xs leading-relaxed text-zinc-400">{description}</span>
                  </span>
                  <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${selected ? "mh-border-strong mh-text" : "border-white/15"}`}>
                    {selected && <CheckCircle2 size={18} aria-hidden="true" />}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] xl:gap-8">
          {/* FORMULIR */}
          <motion.section
            aria-labelledby="leave-form-title"
            variants={{ hidden: { opacity: 0, y: 18 }, visible: { opacity: 1, y: 0, transition: { duration: reduceMotion ? 0 : 0.45 } } }}
            className="mh-border relative min-w-0 rounded-3xl border bg-[#141316]"
          >
            <div aria-hidden="true" className="mh-top-line pointer-events-none absolute inset-x-7 top-0 h-px" />
            <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] px-4 py-5 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <span className="mh-bg-soft mh-text flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"><FileText size={22} aria-hidden="true" /></span>
                <div className="min-w-0">
                  <h2 id="leave-form-title" className="text-lg font-bold text-white sm:text-xl">Data surat</h2>
                  <p className="mt-1 text-xs text-zinc-400">Lengkapi kolom bertanda <span className="mh-text">*</span></p>
                </div>
              </div>
              <button
                type="button"
                disabled={!!downloading}
                onClick={() => { clearSignature(); setForm(emptyLeaveForm(leaveToday())); setMessage(""); setError(""); }}
                className="mh-hover-text flex shrink-0 items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-2 text-xs text-zinc-400 transition-colors disabled:opacity-50"
              >
                <RotateCcw size={14} aria-hidden="true" /> Reset
              </button>
            </div>

            <form id="leave-form" ref={formRef} onSubmit={(event) => { event.preventDefault(); void download("docx"); }} className="p-4 sm:p-6">
              <fieldset disabled={!!downloading || signatureLoading} className="min-w-0 space-y-6">
                <div className="space-y-4">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-white"><UserRound size={17} className="mh-text" aria-hidden="true" /> Identitas peserta</h3>
                  <label className="block text-sm font-medium text-zinc-300">
                    Pilih peserta magang
                    <span className="relative mt-2 block">
                      <select className={`${leaveInputClass} appearance-none pr-10`} value={form.memberId} onChange={(event) => selectMember(event.target.value)}>
                        <option value="">Isi identitas manual</option>
                        {members.map((member) => <option key={member.id} value={String(member.id)}>{member.name}</option>)}
                      </select>
                      <ChevronDown size={16} aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                    </span>
                  </label>
                  <label className="block text-sm font-medium text-zinc-300">
                    Nama lengkap <span className="mh-text">*</span>
                    <input required maxLength={120} className={`mt-2 ${leaveInputClass}`} value={form.name} onChange={(event) => update("name", event.target.value)} placeholder="Nama lengkap peserta" />
                  </label>
                  <label className="block text-sm font-medium text-zinc-300">
                    Posisi magang <span className="mh-text">*</span>
                    <input required maxLength={90} className={`mt-2 ${leaveInputClass}`} value={form.position} onChange={(event) => update("position", event.target.value)} placeholder="Contoh: Staf Umum" />
                  </label>
                </div>

                <div className="space-y-4 border-t border-white/[0.08] pt-6">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-white"><CalendarDays size={17} className="mh-text" aria-hidden="true" /> Tempat dan tanggal</h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="block min-w-0 text-sm font-medium text-zinc-300">
                      Tempat surat <span className="mh-text">*</span>
                      <input required maxLength={60} className={`mt-2 ${leaveInputClass}`} value={form.city} onChange={(event) => update("city", event.target.value)} placeholder="Amlapura" />
                    </label>
                    <label className="block min-w-0 text-sm font-medium text-zinc-300">
                      Tanggal surat <span className="mh-text">*</span>
                      <input required type="date" className={`mt-2 ${leaveInputClass}`} value={form.letterDate} onChange={(event) => update("letterDate", event.target.value)} />
                    </label>
                    <label className="block min-w-0 text-sm font-medium text-zinc-300">
                      Tanggal mulai izin <span className="mh-text">*</span>
                      <input required type="date" className={`mt-2 ${leaveInputClass}`} value={form.startDate} onChange={(event) => {
                        const startDate = event.target.value;
                        setForm((previous) => ({ ...previous, startDate, endDate: !previous.endDate || previous.endDate < startDate ? startDate : previous.endDate }));
                        setMessage(""); setError("");
                      }} />
                    </label>
                    <label className="block min-w-0 text-sm font-medium text-zinc-300">
                      Tanggal selesai izin <span className="mh-text">*</span>
                      <input required type="date" min={form.startDate || undefined} className={`mt-2 ${leaveInputClass}`} value={form.endDate} onChange={(event) => update("endDate", event.target.value)} />
                    </label>
                  </div>
                </div>

                <div className="space-y-3 border-t border-white/[0.08] pt-6">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-white"><FileText size={17} className="mh-text" aria-hidden="true" /> Alasan izin</h3>
                  <motion.div
                    key={form.type}
                    initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.22 }}
                  >
                    {form.type === "sakit" ? (
                      <div className="mh-bg-subtle mh-border-soft rounded-xl border p-3.5 text-xs leading-relaxed text-zinc-300">
                        Alasan sakit menggunakan redaksi standar. Tidak perlu menuliskan diagnosis atau informasi medis pribadi.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <label className="block text-sm font-medium text-zinc-300">
                          Keterangan <span className="mh-text">*</span>
                          <textarea
                            required
                            rows={3}
                            maxLength={240}
                            className={`mt-2 resize-y ${leaveInputClass}`}
                            value={form.type === "kegiatan" ? form.activityReason : form.reason}
                            onChange={(event) => update(form.type === "kegiatan" ? "activityReason" : "reason", event.target.value)}
                            placeholder={form.type === "kegiatan" ? "Contoh: keperluan mengikuti upacara keagamaan bersama keluarga" : "Contoh: keperluan keluarga di luar kota"}
                            aria-describedby="leave-reason-help"
                          />
                          <span className="mt-1 block text-right text-xs font-normal text-zinc-500">{(form.type === "kegiatan" ? form.activityReason : form.reason).length}/240</span>
                        </label>
                        <p id="leave-reason-help" className="text-xs leading-relaxed text-zinc-400">
                          Isi alasan sebagai lanjutan kalimat “sehubungan dengan”.
                        </p>
                      </div>
                    )}
                  </motion.div>
                </div>

                <div className="space-y-3 border-t border-white/[0.08] pt-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-white">Tanda tangan <span className="font-normal text-zinc-500">(opsional)</span></h3>
                    {signature && <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-400"><CheckCircle2 size={14} aria-hidden="true" /> Terpasang</span>}
                  </div>
                  <p id="leave-signature-help" className="text-xs leading-relaxed text-zinc-400">Unggah gambar tanda tangan milik sendiri. PNG atau JPG/JPEG, maksimal 5 MB.</p>
                  <input
                    id="leave-signature-file"
                    ref={signatureInputRef}
                    type="file"
                    accept="image/png,image/jpeg,.png,.jpg,.jpeg"
                    aria-label="Gambar tanda tangan"
                    aria-describedby="leave-signature-help"
                    className="sr-only"
                    tabIndex={-1}
                    onChange={(event) => { const file = event.currentTarget.files?.[0]; if (file) void uploadSignature(file); }}
                  />
                  <button
                    type="button"
                    onClick={() => signatureInputRef.current?.click()}
                    disabled={signatureLoading || !!downloading}
                    className="mh-border-strong mh-bg-subtle mh-hover-text group flex w-full items-center justify-center gap-3 rounded-xl border border-dashed px-4 py-5 text-sm font-semibold text-zinc-300 transition-colors disabled:opacity-50"
                  >
                    <span className="mh-bg-soft mh-text flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"><Upload size={19} aria-hidden="true" /></span>
                    <span className="text-left">
                      <span className="block">{signatureLoading ? "Memproses gambar..." : signature ? "Ganti tanda tangan" : "Unggah tanda tangan"}</span>
                      <span className="mt-1 block text-xs font-normal text-zinc-500">Pilih file dari perangkat</span>
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {signature && (
                      <motion.div
                        initial={{ opacity: 0, y: reduceMotion ? 0 : 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: reduceMotion ? 0 : 0.2 }}
                        className="flex min-w-0 items-center gap-3 rounded-xl border border-white/10 p-2.5"
                      >
                        <div className="relative flex h-14 w-24 shrink-0 items-center justify-center overflow-hidden rounded-md bg-white p-1">
                          <Image src={signature.dataUrl} alt="Gambar tanda tangan terpilih" width={signature.width} height={signature.height} unoptimized className="h-full w-full object-contain" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-medium text-zinc-200" title={signature.name}>{signature.name}</p>
                          <button type="button" onClick={clearSignature} className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-red-300 hover:text-red-200"><Trash2 size={13} aria-hidden="true" /> Hapus</button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  {signatureError && <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs leading-relaxed text-red-300">{signatureError}</p>}
                </div>
              </fieldset>

              <a href="#surat-preview" className="mh-social mt-6 flex w-full items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold lg:hidden">
                <Eye size={17} aria-hidden="true" /> Lihat pratinjau
              </a>
              <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-zinc-500">
                <LockKeyhole size={15} className="mh-text mt-0.5 shrink-0" aria-hidden="true" />
                Data dan tanda tangan diproses langsung di perangkatmu, tanpa dikirim ke server.
              </p>
            </form>
          </motion.section>

          {/* PRATINJAU DAN UNDUH */}
          <motion.section
            id="surat-preview"
            aria-labelledby="leave-preview-title"
            variants={{ hidden: { opacity: 0, y: 18 }, visible: { opacity: 1, y: 0, transition: { duration: reduceMotion ? 0 : 0.45 } } }}
            className="mh-border relative min-w-0 scroll-mt-24 rounded-3xl border bg-[#141316] lg:sticky lg:top-[92px]"
          >
            <div aria-hidden="true" className="mh-top-line pointer-events-none absolute inset-x-7 top-0 h-px" />
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] px-4 py-4 sm:px-6 sm:py-5">
              <div className="flex min-w-0 items-center gap-3">
                <span className="mh-text mh-bg-soft flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"><Eye size={21} aria-hidden="true" /></span>
                <div className="min-w-0">
                  <h2 id="leave-preview-title" className="font-bold text-white sm:text-lg">Pratinjau surat</h2>
                  <p className="mt-0.5 text-xs text-zinc-400">Times New Roman · 12 pt</p>
                </div>
              </div>
              <span className="flex items-center gap-1.5 text-xs text-zinc-400">
                <span className="mh-bg-solid h-1.5 w-1.5 rounded-full" aria-hidden="true" /> Langsung
              </span>
            </div>

            <div className="bg-[#252429] p-3 sm:p-5">
              <motion.div
                key={form.type}
                initial={reduceMotion ? false : { opacity: 0.6, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.28, ease: "easeOut" }}
              >
                <LeavePreview letter={letter} />
              </motion.div>
            </div>

            <div className="space-y-3 p-4 sm:p-6">
              <h3 className="text-sm font-semibold text-white">Unduh surat</h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <motion.button
                  type="submit"
                  form="leave-form"
                  disabled={!!downloading || signatureLoading}
                  whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                  className="mh-bg-solid flex min-w-0 items-center justify-center gap-2 rounded-xl px-3 py-3.5 text-sm font-bold text-[#09090B] transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <FileDown size={18} aria-hidden="true" /> {downloading === "docx" ? "Membuat Word..." : "Unduh Word"}
                </motion.button>
                <motion.button
                  type="button"
                  disabled={!!downloading || signatureLoading}
                  onClick={() => void download("pdf")}
                  whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                  className="mh-social flex min-w-0 items-center justify-center gap-2 rounded-xl border px-3 py-3.5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Download size={18} aria-hidden="true" /> {downloading === "pdf" ? "Membuat PDF..." : "Unduh PDF"}
                </motion.button>
              </div>
              <AnimatePresence initial={false}>
                {error && (
                  <motion.p key="error" role="alert" initial={{ opacity: 0, y: reduceMotion ? 0 : 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 0.2 }} className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs leading-relaxed text-red-300">{error}</motion.p>
                )}
                {message && (
                  <motion.p key="success" role="status" initial={{ opacity: 0, y: reduceMotion ? 0 : 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 0.2 }} className="flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs leading-relaxed text-emerald-300"><CheckCircle2 size={16} className="shrink-0" aria-hidden="true" />{message}</motion.p>
                )}
              </AnimatePresence>
              <p className="text-xs leading-relaxed text-zinc-500">
                Periksa isi surat sebelum mengunduh. Surat ini belum merupakan persetujuan izin dari mentor.
              </p>
            </div>
          </motion.section>
        </div>
      </motion.div>

      <footer className="mh-border-soft border-t">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-center text-xs text-zinc-500 sm:flex-row sm:px-6 lg:px-10">
          <span>© 2026 MagangHub BPS Kabupaten Karangasem</span>
          <Link href="/#template-surat-izin" className="mh-hover-text inline-flex items-center gap-1.5 rounded-sm">
            <ArrowLeft size={13} aria-hidden="true" /> Kembali ke beranda
          </Link>
        </div>
      </footer>
    </main>
  );
}
