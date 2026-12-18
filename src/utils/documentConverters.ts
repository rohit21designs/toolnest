import { Document, HeadingLevel, Packer, PageBreak, Paragraph, TextRun } from 'docx';
import DOMPurify from 'dompurify';
import { marked } from 'marked';
import mammoth from 'mammoth';
import { PDFDocument, PDFFont, StandardFonts, rgb } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

let workerReady = false;
function ensurePdfWorker() {
  if (!workerReady && typeof window !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;
    workerReady = true;
  }
}

export const MAX_DOCUMENT_FILE_BYTES = 50 * 1024 * 1024;

export function stripFileExtension(filename: string): string {
  return filename.replace(/\.[^.]+$/, '') || 'document';
}

export function validateDocxFile(file: File): string | null {
  const name = file.name.toLowerCase();
  if (/\.doc$/i.test(name) && !/\.docx$/i.test(name)) {
    return 'Legacy binary .doc format detected. Please save the file as .docx in Word or use the DOC to DOCX tool for text-based .doc files.';
  }
  if (
    !name.endsWith('.docx') &&
    file.type !== 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    return 'Unsupported format. Please upload a valid Word document (.docx).';
  }
  if (file.size === 0) return 'This file appears to be empty.';
  if (file.size > MAX_DOCUMENT_FILE_BYTES) {
    return 'File exceeds the 50 MB browser processing limit.';
  }
  return null;
}

export function normalizeWinAnsi(text: string): string {
  return text
    .replace(/[\u2018\u2019\u201A]/g, "'")
    .replace(/[\u201C\u201D\u201E]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u2022/g, '*')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, '?');
}

interface TextBlock {
  text: string;
  size: number;
  bold: boolean;
  spacingAfter: number;
  indent: number;
}

function wrapLine(text: string, font: PDFFont, fontSize: number, maxWidth: number): string[] {
  const safeText = normalizeWinAnsi(text).replace(/\r/g, '');
  if (!safeText.trim()) return [''];
  const words = safeText.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (font.widthOfTextAtSize(word, fontSize) <= maxWidth) {
        current = word;
      } else {
        // Break overly long token cleanly
        let chunk = '';
        for (const ch of word) {
          if (font.widthOfTextAtSize(chunk + ch, fontSize) <= maxWidth) {
            chunk += ch;
          } else {
            if (chunk) lines.push(chunk);
            chunk = ch;
          }
        }
        current = chunk;
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function renderBlocksToPdf(blocks: TextBlock[]): Promise<{ blob: Blob; objectUrl: string; pageCount: number }> {
  const pdfDoc = await PDFDocument.create();
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const pageW = 595.28; // A4
  const pageH = 841.89;
  const marginX = 50;
  const marginTop = 54;
  const marginBottom = 54;

  let page = pdfDoc.addPage([pageW, pageH]);
  let cursorY = pageH - marginTop;

  const ensureSpace = (needed: number) => {
    if (cursorY - needed < marginBottom) {
      page = pdfDoc.addPage([pageW, pageH]);
      cursorY = pageH - marginTop;
    }
  };

  for (const block of blocks) {
    const font = block.bold ? fontBold : fontRegular;
    const lineHeight = block.size * 1.42;
    const availW = pageW - marginX * 2 - block.indent;
    const rawParagraphs = block.text.split('\n');

    for (const para of rawParagraphs) {
      const wrapped = wrapLine(para, font, block.size, availW);
      for (const line of wrapped) {
        ensureSpace(lineHeight);
        if (line.trim()) {
          page.drawText(line, {
            x: marginX + block.indent,
            y: cursorY - block.size,
            size: block.size,
            font,
            color: rgb(0.06, 0.09, 0.16),
          });
        }
        cursorY -= lineHeight;
      }
    }
    cursorY -= block.spacingAfter;
  }

  const bytes = await pdfDoc.save({ useObjectStreams: true });
  const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
  return {
    blob,
    objectUrl: URL.createObjectURL(blob),
    pageCount: pdfDoc.getPageCount(),
  };
}

function extractBlocksFromHtml(htmlString: string): TextBlock[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlString, 'text/html');
  doc.querySelectorAll('script, style, noscript').forEach((el) => el.remove());

  const blocks: TextBlock[] = [];
  const walk = (node: Element) => {
    const tag = node.tagName.toLowerCase();
    if (tag === 'h1') {
      const t = node.textContent?.trim();
      if (t) blocks.push({ text: t, size: 20, bold: true, spacingAfter: 10, indent: 0 });
      return;
    }
    if (tag === 'h2') {
      const t = node.textContent?.trim();
      if (t) blocks.push({ text: t, size: 16, bold: true, spacingAfter: 8, indent: 0 });
      return;
    }
    if (tag === 'h3' || tag === 'h4') {
      const t = node.textContent?.trim();
      if (t) blocks.push({ text: t, size: 13.5, bold: true, spacingAfter: 6, indent: 0 });
      return;
    }
    if (tag === 'li') {
      const t = node.textContent?.trim();
      if (t) blocks.push({ text: `* ${t}`, size: 11, bold: false, spacingAfter: 4, indent: 14 });
      return;
    }
    if (tag === 'tr') {
      const cells = Array.from(node.querySelectorAll('th, td')).map(
        (c) => c.textContent?.trim() ?? ''
      );
      if (cells.some(Boolean)) {
        const isHeader = node.querySelector('th') !== null;
        blocks.push({
          text: cells.join('   |   '),
          size: 10,
          bold: isHeader,
          spacingAfter: 4,
          indent: 0,
        });
      }
      return;
    }
    if (tag === 'p' || tag === 'blockquote' || tag === 'pre') {
      const t = node.textContent?.trim();
      if (t) {
        blocks.push({
          text: t,
          size: tag === 'pre' ? 9.5 : 11,
          bold: false,
          spacingAfter: 7,
          indent: tag === 'blockquote' ? 16 : 0,
        });
      }
      return;
    }

    Array.from(node.children).forEach(walk);
  };

  Array.from(doc.body.children).forEach(walk);

  if (blocks.length === 0) {
    const fallback = doc.body.textContent?.trim();
    if (fallback) {
      blocks.push({ text: fallback, size: 11, bold: false, spacingAfter: 6, indent: 0 });
    }
  }
  return blocks;
}

export async function wordToPdfInBrowser(file: File): Promise<{
  blob: Blob;
  objectUrl: string;
  pageCount: number;
  previewHtml: string;
  warnings: string[];
}> {
  const err = validateDocxFile(file);
  if (err) throw new Error(err);

  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.convertToHtml({ arrayBuffer });
  const sanitizedHtml = DOMPurify.sanitize(result.value);
  const blocks = extractBlocksFromHtml(sanitizedHtml);

  if (blocks.length === 0) {
    throw new Error('This Word document contains no readable text content to convert.');
  }

  const pdf = await renderBlocksToPdf(blocks);
  return {
    ...pdf,
    previewHtml: sanitizedHtml,
    warnings: result.messages.map((m) => m.message),
  };
}

export async function wordToTextInBrowser(file: File): Promise<{
  text: string;
  wordCount: number;
  characterCount: number;
}> {
  const err = validateDocxFile(file);
  if (err) throw new Error(err);

  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  const text = result.value.trim();
  const words = text ? text.split(/\s+/).filter(Boolean).length : 0;

  return {
    text,
    wordCount: words,
    characterCount: text.length,
  };
}

export async function docxToHtmlInBrowser(file: File): Promise<{
  fragmentHtml: string;
  standaloneHtml: string;
  warnings: string[];
}> {
  const err = validateDocxFile(file);
  if (err) throw new Error(err);

  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.convertToHtml({ arrayBuffer });
  const fragmentHtml = DOMPurify.sanitize(result.value);
  const title = file.name.replace(/\.docx$/i, '');

  const standaloneHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; line-height: 1.65; max-width: 780px; margin: 2.5rem auto; padding: 0 1.25rem; color: #0f172a; }
    table { border-collapse: collapse; width: 100%; margin: 1rem 0; }
    th, td { border: 1px solid #cbd5e1; padding: 0.5rem 0.75rem; text-align: left; }
    img { max-width: 100%; height: auto; }
  </style>
</head>
<body>
${fragmentHtml}
</body>
</html>`;

  return {
    fragmentHtml,
    standaloneHtml,
    warnings: result.messages.map((m) => m.message),
  };
}

export async function extractPdfPagesText(file: File): Promise<{
  pages: { pageNumber: number; lines: string[]; text: string }[];
  fullTextWithHeaders: string;
  fullTextPlain: string;
  hasSelectableText: boolean;
}> {
  ensurePdfWorker();
  const bytes = new Uint8Array(await file.arrayBuffer());
  const loadingTask = pdfjsLib.getDocument({ data: bytes });
  const pdf = await loadingTask.promise;

  const pages: { pageNumber: number; lines: string[]; text: string }[] = [];

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();

    // Group text items into visual lines by vertical coordinate
    const lineBuckets = new Map<number, { x: number; str: string }[]>();
    for (const item of content.items) {
      if ('str' in item && item.str.trim() !== '') {
        const y = Math.round(item.transform[5] / 3) * 3;
        const x = item.transform[4];
        const bucket = lineBuckets.get(y) ?? [];
        bucket.push({ x, str: item.str });
        lineBuckets.set(y, bucket);
      }
    }

    const sortedYs = Array.from(lineBuckets.keys()).sort((a, b) => b - a);
    const lines = sortedYs.map((y) => {
      const chunks = lineBuckets.get(y)!.sort((a, b) => a.x - b.x);
      return chunks.map((c) => c.str).join(' ').replace(/\s{2,}/g, ' ').trim();
    });

    pages.push({
      pageNumber: p,
      lines,
      text: lines.join('\n'),
    });
  }

  await loadingTask.destroy();

  const fullTextPlain = pages.map((p) => p.text).filter(Boolean).join('\n\n');
  const fullTextWithHeaders = pages
    .map((p) => `--- Page ${p.pageNumber} ---\n${p.text || '(No selectable text on this page)'}`)
    .join('\n\n');

  return {
    pages,
    fullTextWithHeaders,
    fullTextPlain,
    hasSelectableText: fullTextPlain.trim().length > 0,
  };
}

export async function pdfToWordInBrowser(file: File): Promise<{
  blob: Blob;
  objectUrl: string;
  pageCount: number;
  previewText: string;
  hasSelectableText: boolean;
}> {
  const extracted = await extractPdfPagesText(file);
  if (!extracted.hasSelectableText) {
    throw new Error(
      'No selectable text was found in this PDF. Scanned image-only PDFs require OCR and cannot be converted to editable Word text in the browser.'
    );
  }

  const children: Paragraph[] = [];
  extracted.pages.forEach((page, pageIdx) => {
    if (pageIdx > 0) {
      children.push(new Paragraph({ children: [new PageBreak()] }));
    }
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_3,
        children: [new TextRun({ text: `Page ${page.pageNumber}`, bold: true })],
      })
    );

    if (page.lines.length === 0) {
      children.push(new Paragraph({ text: '' }));
    } else {
      page.lines.forEach((line) => {
        children.push(new Paragraph({ text: line }));
      });
    }
  });

  const doc = new Document({
    sections: [{ properties: {}, children }],
  });

  const blob = await Packer.toBlob(doc);
  return {
    blob,
    objectUrl: URL.createObjectURL(blob),
    pageCount: extracted.pages.length,
    previewText: extracted.fullTextWithHeaders,
    hasSelectableText: true,
  };
}

export async function docToDocxInBrowser(file: File): Promise<{
  blob: Blob;
  objectUrl: string;
  extractedPreview: string;
  sourceKind: string;
}> {
  if (file.size === 0) throw new Error('This file appears to be empty.');
  if (file.size > MAX_DOCUMENT_FILE_BYTES) {
    throw new Error('File exceeds the 50 MB browser processing limit.');
  }

  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);

  // Check OLE2 Compound File Binary signature (D0 CF 11 E0 A1 B1 1A E1) -> legacy binary .doc
  const isOle2Binary =
    bytes.length >= 8 &&
    bytes[0] === 0xd0 &&
    bytes[1] === 0xcf &&
    bytes[2] === 0x11 &&
    bytes[3] === 0xe0 &&
    bytes[4] === 0xa1 &&
    bytes[5] === 0xb1 &&
    bytes[6] === 0x1a &&
    bytes[7] === 0xe1;

  if (isOle2Binary) {
    throw new Error(
      'This is a legacy Microsoft Word 97–2003 binary (.doc) file. Accurate binary .doc to .docx conversion requires server-side LibreOffice or Microsoft Word processing and cannot be performed reliably in browser-only JavaScript.'
    );
  }

  // Check ZIP/DOCX signature (PK)
  const isZip = bytes.length >= 2 && bytes[0] === 0x50 && bytes[1] === 0x4b;
  if (isZip) {
    const raw = await mammoth.extractRawText({ arrayBuffer: buffer });
    const lines = raw.value.split(/\r?\n/);
    const doc = new Document({
      sections: [{ children: lines.map((line) => new Paragraph({ text: line })) }],
    });
    const blob = await Packer.toBlob(doc);
    return {
      blob,
      objectUrl: URL.createObjectURL(blob),
      extractedPreview: raw.value,
      sourceKind: 'OOXML (.docx)',
    };
  }

  // Check text/HTML/XML disguised .doc (commonly exported by web apps)
  const decoded = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
  let textLines: string[] = [];
  let sourceKind = 'Plain Text .doc';

  if (/<html|<body|<p|<div|<table/i.test(decoded)) {
    sourceKind = 'HTML-backed .doc';
    const blocks = extractBlocksFromHtml(decoded);
    textLines = blocks.map((b) => b.text);
  } else if (/^\{\\rtf/i.test(decoded.trim())) {
    throw new Error(
      'RTF-encoded .doc files with formatting controls cannot be converted with layout fidelity in browser-only mode. Please save as .docx in Word or LibreOffice first.'
    );
  } else {
    textLines = decoded.split(/\r?\n/);
  }

  const cleanPreview = textLines.join('\n').trim();
  if (!cleanPreview) {
    throw new Error('Could not extract readable text from this file.');
  }

  const outDoc = new Document({
    sections: [{ children: textLines.map((line) => new Paragraph({ text: line })) }],
  });
  const blob = await Packer.toBlob(outDoc);

  return {
    blob,
    objectUrl: URL.createObjectURL(blob),
    extractedPreview: cleanPreview,
    sourceKind,
  };
}

export async function htmlToPdfInBrowser(htmlInput: string): Promise<{
  blob: Blob;
  objectUrl: string;
  pageCount: number;
  sanitizedPreview: string;
}> {
  if (!htmlInput.trim()) {
    throw new Error('Enter HTML code or upload an .html file first.');
  }

  const sanitizedPreview = DOMPurify.sanitize(htmlInput);
  const blocks = extractBlocksFromHtml(sanitizedPreview);
  if (blocks.length === 0) {
    throw new Error('No visible text elements were found in the HTML input.');
  }

  const pdf = await renderBlocksToPdf(blocks);
  return {
    ...pdf,
    sanitizedPreview,
  };
}

export function markdownToHtmlInBrowser(
  markdownInput: string,
  standaloneDocument: boolean
): { fragmentHtml: string; outputHtml: string } {
  if (!markdownInput.trim()) {
    return { fragmentHtml: '', outputHtml: '' };
  }

  const rawHtml = marked.parse(markdownInput, { gfm: true, breaks: true }) as string;
  const fragmentHtml = DOMPurify.sanitize(rawHtml);

  if (!standaloneDocument) {
    return { fragmentHtml, outputHtml: fragmentHtml };
  }

  const outputHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Converted Markdown</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; line-height: 1.65; max-width: 780px; margin: 2.5rem auto; padding: 0 1.25rem; color: #0f172a; }
    pre, code { background: #f1f5f9; border-radius: 6px; padding: 0.15rem 0.35rem; font-family: ui-monospace, monospace; }
    pre { padding: 1rem; overflow-x: auto; }
    blockquote { border-left: 3px solid #cbd5e1; margin: 1rem 0; padding-left: 1rem; color: #475569; }
    table { border-collapse: collapse; width: 100%; margin: 1rem 0; }
    th, td { border: 1px solid #cbd5e1; padding: 0.5rem 0.75rem; text-align: left; }
  </style>
</head>
<body>
${fragmentHtml}
</body>
</html>`;

  return { fragmentHtml, outputHtml };
}
