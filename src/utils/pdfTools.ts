import { PDFDocument } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { LoadedImage } from './imageTools';

let workerConfigured = false;
function ensurePdfJsWorker() {
  if (!workerConfigured && typeof window !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;
    workerConfigured = true;
  }
}

export const MAX_PDF_FILE_BYTES = 100 * 1024 * 1024; // 100 MB per file

export interface PdfInspectResult {
  pageCount: number;
}

export interface PdfOutputResult {
  blob: Blob;
  objectUrl: string;
  pageCount: number;
}

export interface PdfThumbnail {
  pageNumber: number;
  dataUrl: string;
  width: number;
  height: number;
}

export function validatePdfFile(file: File): string | null {
  const isPdfMime = file.type === 'application/pdf';
  const hasPdfExt = /\.pdf$/i.test(file.name);
  if (!isPdfMime && !hasPdfExt) {
    return `Unsupported file "${file.name}". Please select a valid PDF document (.pdf).`;
  }
  if (file.size === 0) {
    return `File "${file.name}" is empty.`;
  }
  if (file.size > MAX_PDF_FILE_BYTES) {
    return `File "${file.name}" exceeds the 100 MB browser processing limit. Please choose a smaller PDF.`;
  }
  return null;
}

function toFriendlyPdfError(err: unknown, filename?: string): Error {
  const msg = err instanceof Error ? err.message : String(err);
  const label = filename ? `"${filename}"` : 'this PDF';
  if (/encrypt|password/i.test(msg)) {
    return new Error(
      `Cannot process ${label} because it is password-protected or encrypted. Please remove the password first.`
    );
  }
  if (/invalid|header|xref|parse|pdf/i.test(msg)) {
    return new Error(`Unable to read ${label}. The file may be corrupted or not a valid PDF.`);
  }
  return new Error(msg || `Failed to process ${label}.`);
}

export async function inspectPdfFile(file: File): Promise<PdfInspectResult> {
  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: false });
    return { pageCount: doc.getPageCount() };
  } catch (err) {
    throw toFriendlyPdfError(err, file.name);
  }
}

export async function mergePdfFiles(files: File[]): Promise<PdfOutputResult> {
  if (files.length < 2) {
    throw new Error('Please add at least 2 PDF files to merge.');
  }

  const mergedPdf = await PDFDocument.create();
  let totalPages = 0;

  for (const file of files) {
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const srcDoc = await PDFDocument.load(bytes, { ignoreEncryption: false });
      const indices = srcDoc.getPageIndices();
      const copiedPages = await mergedPdf.copyPages(srcDoc, indices);
      copiedPages.forEach((page) => mergedPdf.addPage(page));
      totalPages += indices.length;
    } catch (err) {
      throw toFriendlyPdfError(err, file.name);
    }
  }

  const mergedBytes = await mergedPdf.save({ useObjectStreams: true });
  const blob = new Blob([new Uint8Array(mergedBytes)], { type: 'application/pdf' });
  return {
    blob,
    objectUrl: URL.createObjectURL(blob),
    pageCount: totalPages,
  };
}

export function parsePageRanges(
  input: string,
  totalPages: number
): { pages: number[]; error?: string } {
  const cleaned = input.trim();
  if (!cleaned) {
    return { pages: [], error: 'Enter page numbers or ranges (for example: 1-3, 5).' };
  }

  const parts = cleaned.split(',').map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) {
    return { pages: [], error: 'Enter at least one valid page number.' };
  }

  const seen = new Set<number>();
  const orderedPages: number[] = [];

  for (const part of parts) {
    if (/^\d+$/.test(part)) {
      const num = Number(part);
      if (num < 1 || num > totalPages) {
        return {
          pages: [],
          error: `Page ${num} is out of range. This document has ${totalPages} ${totalPages === 1 ? 'page' : 'pages'}.`,
        };
      }
      if (!seen.has(num)) {
        seen.add(num);
        orderedPages.push(num);
      }
    } else if (/^\d+\s*-\s*\d+$/.test(part)) {
      const [startStr, endStr] = part.split('-').map((s) => s.trim());
      const start = Number(startStr);
      const end = Number(endStr);
      if (start < 1 || end < 1 || start > totalPages || end > totalPages) {
        return {
          pages: [],
          error: `Range "${part}" is out of range (1–${totalPages}).`,
        };
      }
      if (start > end) {
        return {
          pages: [],
          error: `Invalid range "${part}". Start page must be less than or equal to end page.`,
        };
      }
      for (let p = start; p <= end; p++) {
        if (!seen.has(p)) {
          seen.add(p);
          orderedPages.push(p);
        }
      }
    } else {
      return {
        pages: [],
        error: `Invalid page syntax "${part}". Use single numbers or ranges like 1-3, 5.`,
      };
    }
  }

  return { pages: orderedPages };
}

export async function splitPdfSelectedPages(
  file: File,
  selectedPages: number[]
): Promise<PdfOutputResult> {
  if (selectedPages.length === 0) {
    throw new Error('Select at least one page to extract.');
  }

  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const srcDoc = await PDFDocument.load(bytes, { ignoreEncryption: false });
    const outDoc = await PDFDocument.create();
    const zeroBased = selectedPages.map((p) => p - 1);
    const copied = await outDoc.copyPages(srcDoc, zeroBased);
    copied.forEach((page) => outDoc.addPage(page));

    const outBytes = await outDoc.save({ useObjectStreams: true });
    const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
    return {
      blob,
      objectUrl: URL.createObjectURL(blob),
      pageCount: copied.length,
    };
  } catch (err) {
    throw toFriendlyPdfError(err, file.name);
  }
}

export async function splitPdfIntoSinglePages(
  file: File,
  pages: number[]
): Promise<{ pageNumber: number; blob: Blob; objectUrl: string }[]> {
  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const srcDoc = await PDFDocument.load(bytes, { ignoreEncryption: false });
    const results: { pageNumber: number; blob: Blob; objectUrl: string }[] = [];

    for (const pageNumber of pages) {
      const singleDoc = await PDFDocument.create();
      const [copied] = await singleDoc.copyPages(srcDoc, [pageNumber - 1]);
      singleDoc.addPage(copied);
      const outBytes = await singleDoc.save({ useObjectStreams: true });
      const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
      results.push({
        pageNumber,
        blob,
        objectUrl: URL.createObjectURL(blob),
      });
    }

    return results;
  } catch (err) {
    throw toFriendlyPdfError(err, file.name);
  }
}

export async function renderPdfThumbnails(
  file: File,
  maxPages = 20,
  scale = 0.35
): Promise<PdfThumbnail[]> {
  ensurePdfJsWorker();
  const bytes = new Uint8Array(await file.arrayBuffer());
  const loadingTask = pdfjsLib.getDocument({ data: bytes });
  const pdf = await loadingTask.promise;
  const count = Math.min(pdf.numPages, maxPages);
  const thumbs: PdfThumbnail[] = [];

  for (let i = 1; i <= count; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));
    const ctx = canvas.getContext('2d');
    if (ctx) {
      await page.render({ canvasContext: ctx, viewport, canvas }).promise;
      thumbs.push({
        pageNumber: i,
        dataUrl: canvas.toDataURL('image/jpeg', 0.72),
        width: canvas.width,
        height: canvas.height,
      });
    }
  }
  await loadingTask.destroy();
  return thumbs;
}

export interface ImagesToPdfOptions {
  pageSize: 'a4' | 'letter' | 'fit';
  orientation: 'auto' | 'portrait' | 'landscape';
  margin: 'none' | 'small' | 'standard';
}

async function imageToPngBytesViaCanvas(loaded: LoadedImage): Promise<Uint8Array> {
  const canvas = document.createElement('canvas');
  canvas.width = loaded.width;
  canvas.height = loaded.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is not available.');
  ctx.drawImage(loaded.image, 0, 0, loaded.width, loaded.height);
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Failed to encode image.'))), 'image/png');
  });
  return new Uint8Array(await blob.arrayBuffer());
}

export async function imagesToPdf(
  items: { file: File; loaded: LoadedImage }[],
  options: ImagesToPdfOptions
): Promise<PdfOutputResult> {
  if (items.length === 0) {
    throw new Error('Please upload at least one image.');
  }

  const pdfDoc = await PDFDocument.create();
  const marginPt = options.margin === 'none' ? 0 : options.margin === 'small' ? 18 : 36;

  for (const item of items) {
    const mime = item.file.type.toLowerCase();
    let embedded;
    if (mime === 'image/jpeg' || mime === 'image/jpg') {
      const bytes = new Uint8Array(await item.file.arrayBuffer());
      embedded = await pdfDoc.embedJpg(bytes);
    } else if (mime === 'image/png') {
      const bytes = new Uint8Array(await item.file.arrayBuffer());
      embedded = await pdfDoc.embedPng(bytes);
    } else {
      // Convert WebP or other browser-decoded image into PNG bytes for pdf-lib
      const pngBytes = await imageToPngBytesViaCanvas(item.loaded);
      embedded = await pdfDoc.embedPng(pngBytes);
    }

    const imgW = embedded.width;
    const imgH = embedded.height;

    let pageW: number;
    let pageH: number;

    if (options.pageSize === 'fit') {
      pageW = imgW + marginPt * 2;
      pageH = imgH + marginPt * 2;
    } else {
      const baseW = options.pageSize === 'a4' ? 595.28 : 612;
      const baseH = options.pageSize === 'a4' ? 841.89 : 792;
      const isLandscape =
        options.orientation === 'landscape' ||
        (options.orientation === 'auto' && imgW > imgH);
      pageW = isLandscape ? baseH : baseW;
      pageH = isLandscape ? baseW : baseH;
    }

    const page = pdfDoc.addPage([pageW, pageH]);
    const availW = Math.max(10, pageW - marginPt * 2);
    const availH = Math.max(10, pageH - marginPt * 2);
    const scale = Math.min(availW / imgW, availH / imgH);
    const drawW = imgW * scale;
    const drawH = imgH * scale;
    const x = (pageW - drawW) / 2;
    const y = (pageH - drawH) / 2;

    page.drawImage(embedded, { x, y, width: drawW, height: drawH });
  }

  const outBytes = await pdfDoc.save({ useObjectStreams: true });
  const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
  return {
    blob,
    objectUrl: URL.createObjectURL(blob),
    pageCount: items.length,
  };
}

export type PdfCompressionMode = 'lossless' | 'balanced' | 'strong';

export interface PdfCompressResult extends PdfOutputResult {
  rasterized: boolean;
  note: string;
}

export async function compressPdfInBrowser(
  file: File,
  mode: PdfCompressionMode,
  qualityPercent = 70
): Promise<PdfCompressResult> {
  try {
    const bytes = new Uint8Array(await file.arrayBuffer());

    if (mode === 'lossless') {
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: false });
      // Strip optional metadata strings and rewrite with object stream compression
      doc.setTitle('');
      doc.setAuthor('');
      doc.setSubject('');
      doc.setKeywords([]);
      doc.setProducer('');
      doc.setCreator('');

      const outBytes = await doc.save({
        useObjectStreams: true,
        addDefaultPage: false,
      });
      const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
      return {
        blob,
        objectUrl: URL.createObjectURL(blob),
        pageCount: doc.getPageCount(),
        rasterized: false,
        note: 'Structure & object streams optimized without altering text or image quality.',
      };
    }

    // Rasterize + JPEG re-compression via PDF.js + pdf-lib
    ensurePdfJsWorker();
    const loadingTask = pdfjsLib.getDocument({ data: bytes });
    const pdf = await loadingTask.promise;
    const outDoc = await PDFDocument.create();

    const renderScale = mode === 'strong' ? 1.1 : 1.5;
    const jpegQuality = Math.min(0.95, Math.max(0.25, qualityPercent / 100));

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const baseViewport = page.getViewport({ scale: 1 });
      const renderViewport = page.getViewport({ scale: renderScale });

      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.floor(renderViewport.width));
      canvas.height = Math.max(1, Math.floor(renderViewport.height));
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D context is not available.');

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({ canvasContext: ctx, viewport: renderViewport, canvas }).promise;

      const jpgBlob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('Failed to encode compressed page.'))),
          'image/jpeg',
          jpegQuality
        );
      });
      const jpgBytes = new Uint8Array(await jpgBlob.arrayBuffer());
      const embeddedJpg = await outDoc.embedJpg(jpgBytes);

      const newPage = outDoc.addPage([baseViewport.width, baseViewport.height]);
      newPage.drawImage(embeddedJpg, {
        x: 0,
        y: 0,
        width: baseViewport.width,
        height: baseViewport.height,
      });
    }

    const totalPages = pdf.numPages;
    await loadingTask.destroy();

    const outBytes = await outDoc.save({ useObjectStreams: true });
    const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
    return {
      blob,
      objectUrl: URL.createObjectURL(blob),
      pageCount: totalPages,
      rasterized: true,
      note: `Pages re-compressed as JPEG at ${Math.round(jpegQuality * 100)}% quality (${renderScale}x scale).`,
    };
  } catch (err) {
    throw toFriendlyPdfError(err, file.name);
  }
}
