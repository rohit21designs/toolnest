import JSZip from 'jszip';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import PptxGenJS from 'pptxgenjs';
import { extractPdfPagesText, MAX_DOCUMENT_FILE_BYTES, renderBlocksToPdf } from './documentConverters';

let workerReady = false;
function ensurePdfWorker() {
  if (!workerReady && typeof window !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;
    workerReady = true;
  }
}

export interface ExtractedSlide {
  slideNumber: number;
  lines: string[];
}

export function validatePptxFile(file: File): string | null {
  const name = file.name.toLowerCase();
  if (/\.ppt$/i.test(name) && !/\.pptx$/i.test(name)) {
    return 'Legacy binary .ppt format detected. Accurate binary PowerPoint (.ppt) conversion requires server-side LibreOffice or Microsoft PowerPoint rendering. Please save the deck as .pptx to extract slide outlines in the browser.';
  }
  if (
    !name.endsWith('.pptx') &&
    file.type !== 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  ) {
    return 'Unsupported file format. Please upload a PowerPoint (.pptx) presentation.';
  }
  if (file.size === 0) {
    return 'This presentation file appears to be empty.';
  }
  if (file.size > MAX_DOCUMENT_FILE_BYTES) {
    return 'File exceeds the 50 MB browser processing limit.';
  }
  return null;
}

export async function powerpointToPdfOutline(file: File): Promise<{
  blob: Blob;
  objectUrl: string;
  pageCount: number;
  slideCount: number;
  slides: ExtractedSlide[];
}> {
  const err = validatePptxFile(file);
  if (err) throw new Error(err);

  const buffer = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(buffer);

  const slideEntries = Object.keys(zip.files)
    .filter((path) => /^ppt\/slides\/slide\d+\.xml$/i.test(path))
    .sort((a, b) => {
      const numA = parseInt(a.match(/slide(\d+)\.xml/i)?.[1] ?? '0', 10);
      const numB = parseInt(b.match(/slide(\d+)\.xml/i)?.[1] ?? '0', 10);
      return numA - numB;
    });

  if (slideEntries.length === 0) {
    throw new Error('No slides were found inside this .pptx archive.');
  }

  const parser = new DOMParser();
  const slides: ExtractedSlide[] = [];

  for (let idx = 0; idx < slideEntries.length; idx++) {
    const xmlStr = await zip.files[slideEntries[idx]].async('string');
    const doc = parser.parseFromString(xmlStr, 'application/xml');
    const paragraphNodes = Array.from(doc.getElementsByTagName('a:p'));
    const lines: string[] = [];

    for (const pNode of paragraphNodes) {
      const textRuns = Array.from(pNode.getElementsByTagName('a:t'));
      const line = textRuns
        .map((t) => t.textContent ?? '')
        .join('')
        .replace(/\s+/g, ' ')
        .trim();
      if (line) lines.push(line);
    }

    slides.push({
      slideNumber: idx + 1,
      lines,
    });
  }

  const blocks = slides.flatMap((slide, sIdx) => {
    const slideBlocks = [
      {
        text: `${sIdx > 0 ? '\n' : ''}Slide ${slide.slideNumber}`,
        size: 15,
        bold: true,
        spacingAfter: 6,
        indent: 0,
      },
    ];
    if (slide.lines.length === 0) {
      slideBlocks.push({
        text: '(No extractable text on this slide — slide may contain only images or vector graphics)',
        size: 10.5,
        bold: false,
        spacingAfter: 10,
        indent: 8,
      });
    } else {
      slide.lines.forEach((line, lIdx) => {
        slideBlocks.push({
          text: lIdx === 0 ? line : `* ${line}`,
          size: lIdx === 0 ? 12.5 : 11,
          bold: lIdx === 0,
          spacingAfter: 5,
          indent: lIdx === 0 ? 0 : 12,
        });
      });
    }
    return slideBlocks;
  });

  const pdf = await renderBlocksToPdf(blocks);
  return {
    ...pdf,
    slideCount: slides.length,
    slides,
  };
}

export type PdfToPptxMode = 'image-slides' | 'text-slides';

export async function pdfToPowerpoint(
  file: File,
  mode: PdfToPptxMode,
  onProgress?: (current: number, total: number) => void
): Promise<{
  blob: Blob;
  objectUrl: string;
  slideCount: number;
}> {
  if (file.size === 0) throw new Error('This PDF file appears to be empty.');
  if (file.size > MAX_DOCUMENT_FILE_BYTES) {
    throw new Error('File exceeds the 50 MB browser processing limit.');
  }

  const pptx = new PptxGenJS();
  pptx.title = file.name.replace(/\.pdf$/i, '');

  if (mode === 'text-slides') {
    const extracted = await extractPdfPagesText(file);
    if (!extracted.hasSelectableText) {
      throw new Error(
        'No selectable text was found in this PDF. Switch to "Page-Image Slides" mode to convert scanned or image-based PDF pages into PowerPoint slides.'
      );
    }

    pptx.layout = 'LAYOUT_16x9';
    extracted.pages.forEach((page, idx) => {
      onProgress?.(idx + 1, extracted.pages.length);
      const slide = pptx.addSlide();
      slide.addText(`Page ${page.pageNumber}`, {
        x: 0.5,
        y: 0.35,
        w: 9.0,
        h: 0.45,
        fontSize: 18,
        bold: true,
        color: '0F172A',
      });
      const bodyText = page.lines.length > 0 ? page.lines.join('\n') : '(No selectable text on this page)';
      slide.addText(bodyText, {
        x: 0.5,
        y: 0.9,
        w: 9.0,
        h: 4.4,
        fontSize: 12,
        color: '334155',
        valign: 'top',
      });
    });

    const blob = (await pptx.write({ outputType: 'blob' })) as Blob;
    return {
      blob,
      objectUrl: URL.createObjectURL(blob),
      slideCount: extracted.pages.length,
    };
  }

  // Image-slides mode: render every PDF page accurately into PNG slide graphics
  ensurePdfWorker();
  const bytes = new Uint8Array(await file.arrayBuffer());
  const loadingTask = pdfjsLib.getDocument({ data: bytes });
  const pdf = await loadingTask.promise;

  if (pdf.numPages === 0) {
    await loadingTask.destroy();
    throw new Error('This PDF contains zero pages.');
  }

  const firstPage = await pdf.getPage(1);
  const firstVp = firstPage.getViewport({ scale: 1 });
  const slideWInches = Math.max(4, Math.min(20, firstVp.width / 72));
  const slideHInches = Math.max(3, Math.min(20, firstVp.height / 72));
  pptx.defineLayout({ name: 'PDF_MATCH', width: slideWInches, height: slideHInches });
  pptx.layout = 'PDF_MATCH';

  for (let p = 1; p <= pdf.numPages; p++) {
    onProgress?.(p, pdf.numPages);
    const page = await pdf.getPage(p);
    const baseVp = page.getViewport({ scale: 1 });
    const scale = Math.min(2, 1600 / Math.max(baseVp.width, baseVp.height));
    const vp = page.getViewport({ scale: Math.max(1, scale) });

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(vp.width);
    canvas.height = Math.round(vp.height);
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      await loadingTask.destroy();
      throw new Error('Canvas 2D context is not available in this browser.');
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvasContext: ctx, viewport: vp, canvas }).promise;
    const dataUrl = canvas.toDataURL('image/png');

    const slide = pptx.addSlide();
    slide.addImage({
      data: dataUrl,
      x: 0,
      y: 0,
      w: slideWInches,
      h: slideHInches,
    });
  }

  await loadingTask.destroy();

  const blob = (await pptx.write({ outputType: 'blob' })) as Blob;
  return {
    blob,
    objectUrl: URL.createObjectURL(blob),
    slideCount: pdf.numPages,
  };
}
