import { AlertTriangle, Download, Loader2, Presentation, RotateCcw, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ToolLayout } from '../../components/ToolLayout';
import { getToolByPath } from '../../config/tools';
import { stripFileExtension } from '../../utils/documentConverters';
import { formatFileSize } from '../../utils/imageTools';
import { validatePdfFile } from '../../utils/pdfTools';
import { pdfToPowerpoint, PdfToPptxMode } from '../../utils/presentationConverters';

export default function PdfToPowerpointPage() {
  const tool = getToolByPath('/tools/pdf-to-powerpoint')!;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [mode, setMode] = useState<PdfToPptxMode>('image-slides');
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);
  const [result, setResult] = useState<{
    blob: Blob;
    objectUrl: string;
    slideCount: number;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (result?.objectUrl) URL.revokeObjectURL(result.objectUrl);
    };
  }, [result]);

  const convertFile = async (file: File, selectedMode: PdfToPptxMode) => {
    setError(null);
    setResult(null);
    setIsProcessing(true);
    setProgress(null);
    try {
      const converted = await pdfToPowerpoint(file, selectedMode, (current, total) => {
        setProgress({ current, total });
      });
      setSourceFile(file);
      setResult(converted);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to convert PDF to PowerPoint.');
    } finally {
      setIsProcessing(false);
      setProgress(null);
    }
  };

  const handleFile = async (file: File) => {
    const err = validatePdfFile(file);
    if (err) {
      setError(err);
      return;
    }
    await convertFile(file, mode);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleModeChange = async (nextMode: PdfToPptxMode) => {
    setMode(nextMode);
    if (sourceFile) {
      await convertFile(sourceFile, nextMode);
    }
  };

  const handleDownload = () => {
    if (!result || !sourceFile) return;
    const a = document.createElement('a');
    a.href = result.objectUrl;
    a.download = `${stripFileExtension(sourceFile.name)}.pptx`;
    a.click();
  };

  const handleReset = () => {
    setSourceFile(null);
    setResult(null);
    setError(null);
    setProgress(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs leading-relaxed text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          <span>
            <strong>Conversion Modes Disclosure:</strong> Pure browser conversion cannot reconstruct arbitrary PDF vector graphics into individually editable PowerPoint shapes (which requires server-side layout reconstruction). Choose <strong>Page-Image Slides</strong> to preserve exact visual design per slide, or <strong>Editable Text Slides</strong> to place extracted text into editable PowerPoint text boxes.
          </span>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          id="pdf-to-pptx-input"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => handleModeChange('image-slides')}
            className={`rounded-2xl border p-4 text-left transition-colors ${
              mode === 'image-slides'
                ? 'border-[#2563EB] bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/40'
                : 'border-slate-200 bg-white hover:bg-[#F8FAFC] dark:border-slate-800 dark:bg-slate-900/70'
            }`}
          >
            <div className="font-display text-sm font-bold text-[#0F172A] dark:text-white">
              Page-Image Slides (Recommended)
            </div>
            <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
              Renders each PDF page at high resolution onto its own slide—preserving exact charts, fonts, and layout.
            </p>
          </button>
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => handleModeChange('text-slides')}
            className={`rounded-2xl border p-4 text-left transition-colors ${
              mode === 'text-slides'
                ? 'border-[#2563EB] bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/40'
                : 'border-slate-200 bg-white hover:bg-[#F8FAFC] dark:border-slate-800 dark:bg-slate-900/70'
            }`}
          >
            <div className="font-display text-sm font-bold text-[#0F172A] dark:text-white">
              Editable Text Slides
            </div>
            <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
              Extracts selectable PDF text into native editable PowerPoint text boxes on 16:9 widescreen slides.
            </p>
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          >
            {error}
          </div>
        )}

        {!result || !sourceFile ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleFile(file);
            }}
            className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 text-center transition-colors sm:p-14 ${
              isDragging
                ? 'border-[#2563EB] bg-blue-50/70 dark:border-blue-400 dark:bg-blue-950/30'
                : 'border-slate-300 bg-[#F8FAFC] hover:border-[#2563EB]/60 dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-blue-500/60'
            }`}
          >
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-[#2563EB] dark:bg-blue-950 dark:text-blue-400">
              {isProcessing ? (
                <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
              ) : (
                <Upload className="h-6 w-6" aria-hidden="true" />
              )}
            </div>
            <h2 className="font-display text-lg font-semibold text-[#0F172A] dark:text-white">
              {isProcessing
                ? progress
                  ? `Building slide ${progress.current} of ${progress.total}...`
                  : 'Converting PDF to PowerPoint (.pptx)...'
                : 'Drop a PDF document here'}
            </h2>
            <p className="mt-1.5 max-w-md text-sm text-[#64748B] dark:text-slate-400">
              Generates a genuine Microsoft PowerPoint (.pptx) presentation right inside your browser.
            </p>
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => fileInputRef.current?.click()}
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              Select PDF File
            </button>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900/70">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
              <div className="flex min-w-0 items-center gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB] dark:bg-blue-950 dark:text-blue-400">
                  <Presentation className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="truncate font-display text-base font-semibold text-[#0F172A] dark:text-white">
                    {sourceFile.name}
                  </h2>
                  <p className="mt-0.5 font-mono text-xs text-[#64748B] tabular-nums dark:text-slate-400">
                    {result.slideCount} slides generated · {formatFileSize(result.blob.size)} ·{' '}
                    {mode === 'image-slides' ? 'Page-Image Slides' : 'Editable Text Slides'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-[#64748B] hover:bg-slate-50 hover:text-[#0F172A] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={isProcessing}
                onClick={handleDownload}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download PowerPoint (.pptx)
              </button>
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Convert Another PDF
              </button>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
