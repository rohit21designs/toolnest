import { Download, FileDown, Loader2, RotateCcw, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ToolLayout } from '../../components/ToolLayout';
import { getToolByPath } from '../../config/tools';
import { formatFileSize, stripFileExtension } from '../../utils/imageTools';
import {
  compressPdfInBrowser,
  inspectPdfFile,
  PdfCompressionMode,
  PdfCompressResult,
  validatePdfFile,
} from '../../utils/pdfTools';

export default function PdfCompressorPage() {
  const tool = getToolByPath('/tools/pdf-compressor')!;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [mode, setMode] = useState<PdfCompressionMode>('balanced');
  const [quality, setQuality] = useState<number>(70);
  const [result, setResult] = useState<PdfCompressResult | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isInspecting, setIsInspecting] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (result?.objectUrl) URL.revokeObjectURL(result.objectUrl);
    };
  }, [result]);

  const handleFileSelected = async (file: File) => {
    const validationErr = validatePdfFile(file);
    if (validationErr) {
      setError(validationErr);
      return;
    }

    setError(null);
    setResult(null);
    setIsInspecting(true);

    try {
      const info = await inspectPdfFile(file);
      setSourceFile(file);
      setPageCount(info.pageCount);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to read this PDF file.');
    } finally {
      setIsInspecting(false);
    }
  };

  const handleCompress = async () => {
    if (!sourceFile) return;
    setError(null);
    setIsCompressing(true);
    try {
      const compressed = await compressPdfInBrowser(sourceFile, mode, quality);
      setResult(compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to compress PDF.');
    } finally {
      setIsCompressing(false);
    }
  };

  const handleReset = () => {
    setSourceFile(null);
    setPageCount(0);
    setResult(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const originalSize = sourceFile?.size ?? 0;
  const outputSize = result?.blob.size ?? 0;
  const rawSavedPct = originalSize > 0 ? ((originalSize - outputSize) / originalSize) * 100 : 0;
  const savedPct = Math.max(0, rawSavedPct);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          id="compress-pdf-input"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFileSelected(file);
          }}
        />

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          >
            {error}
          </div>
        )}

        {!sourceFile ? (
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
              if (file) handleFileSelected(file);
            }}
            className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 text-center transition-colors sm:p-14 ${
              isDragging
                ? 'border-[#2563EB] bg-blue-50/70 dark:border-blue-400 dark:bg-blue-950/30'
                : 'border-slate-300 bg-[#F8FAFC] hover:border-[#2563EB]/60 dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-blue-500/60'
            }`}
          >
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-[#2563EB] dark:bg-blue-950 dark:text-blue-400">
              {isInspecting ? (
                <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
              ) : (
                <Upload className="h-6 w-6" aria-hidden="true" />
              )}
            </div>
            <h2 className="font-display text-lg font-semibold text-[#0F172A] dark:text-white">
              Drop a PDF here to optimize
            </h2>
            <p className="mt-1.5 max-w-md text-sm text-[#64748B] dark:text-slate-400">
              Supports PDF files up to 100 MB. Runs locally in your browser without uploading private files.
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              Select PDF File
            </button>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900/70">
              <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div className="min-w-0">
                  <h2 className="truncate font-display text-base font-semibold text-[#0F172A] dark:text-white">
                    {sourceFile.name}
                  </h2>
                  <p className="mt-0.5 font-mono text-xs text-[#64748B] tabular-nums dark:text-slate-400">
                    {pageCount} {pageCount === 1 ? 'page' : 'pages'} · Original size:{' '}
                    {formatFileSize(originalSize)}
                  </p>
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

              <div>
                <span className="mb-2 block text-sm font-medium text-[#0F172A] dark:text-white">
                  Optimization Mode
                </span>
                <div className="space-y-2.5">
                  {[
                    {
                      id: 'lossless' as PdfCompressionMode,
                      title: 'Lossless Structure Optimization',
                      desc: 'Cleans metadata and compresses object streams while keeping selectable text and vector clarity. Savings vary on already-compact PDFs.',
                    },
                    {
                      id: 'balanced' as PdfCompressionMode,
                      title: 'Balanced Page Compression (1.5x)',
                      desc: 'Re-compresses rendered pages as optimized JPEG images. Best for heavy scanned or image-rich PDFs (text becomes rasterized).',
                    },
                    {
                      id: 'strong' as PdfCompressionMode,
                      title: 'Strong Compression (1.1x)',
                      desc: 'Maximizes size reduction for large scanned documents at standard screen resolution.',
                    },
                  ].map((opt) => {
                    const active = mode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setMode(opt.id);
                          setResult(null);
                          if (opt.id === 'balanced') setQuality(72);
                          if (opt.id === 'strong') setQuality(52);
                        }}
                        className={`w-full rounded-xl border p-3.5 text-left transition-all ${
                          active
                            ? 'border-[#2563EB] bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/40'
                            : 'border-slate-200 bg-[#F8FAFC] hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/60'
                        }`}
                      >
                        <div className="text-sm font-semibold text-[#0F172A] dark:text-white">
                          {opt.title}
                        </div>
                        <div className="mt-1 text-xs leading-relaxed text-[#64748B] dark:text-slate-400">
                          {opt.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {mode !== 'lossless' && (
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="pdf-jpeg-quality"
                      className="text-sm font-medium text-[#0F172A] dark:text-white"
                    >
                      Image Quality
                    </label>
                    <span className="font-mono text-sm font-semibold text-[#2563EB] tabular-nums dark:text-blue-400">
                      {quality}%
                    </span>
                  </div>
                  <input
                    id="pdf-jpeg-quality"
                    type="range"
                    min={30}
                    max={92}
                    step={1}
                    value={quality}
                    onChange={(e) => {
                      setQuality(Number(e.target.value));
                      setResult(null);
                    }}
                    className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-[#2563EB] dark:bg-slate-700"
                  />
                </div>
              )}

              <button
                type="button"
                onClick={handleCompress}
                disabled={isCompressing}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
              >
                {isCompressing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Optimizing PDF...
                  </>
                ) : (
                  <>
                    <FileDown className="h-4 w-4" aria-hidden="true" />
                    Compress PDF
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900/50">
              {!result ? (
                <div className="flex h-full min-h-[240px] flex-col items-center justify-center text-center">
                  <p className="max-w-sm text-sm text-[#64748B] dark:text-slate-400">
                    Choose an optimization mode and click <strong>Compress PDF</strong> to see exact
                    before-and-after file sizes.
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#0F172A] dark:text-white">
                      Optimization Summary
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#64748B] dark:text-slate-400">
                      {result.note}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
                      <div className="text-[11px] text-[#64748B] dark:text-slate-400">Original</div>
                      <div className="mt-1 font-mono text-base font-bold text-[#0F172A] tabular-nums dark:text-white">
                        {formatFileSize(originalSize)}
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
                      <div className="text-[11px] text-[#64748B] dark:text-slate-400">Output</div>
                      <div className="mt-1 font-mono text-base font-bold text-[#0F172A] tabular-nums dark:text-white">
                        {formatFileSize(outputSize)}
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
                      <div className="text-[11px] text-[#64748B] dark:text-slate-400">Saved</div>
                      <div
                        className={`mt-1 font-mono text-base font-bold tabular-nums ${
                          savedPct > 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-[#64748B] dark:text-slate-400'
                        }`}
                      >
                        {savedPct.toFixed(1)}%
                      </div>
                    </div>
                  </div>

                  {rawSavedPct <= 0 && (
                    <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                      This PDF is already tightly compressed—this optimization did not reduce its size further.
                      {mode === 'lossless'
                        ? ' Try Balanced or Strong mode if your PDF contains high-resolution scanned images.'
                        : ' Try lowering the quality slider or switching to Strong mode.'}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      const a = document.createElement('a');
                      a.href = result.objectUrl;
                      a.download = `${stripFileExtension(sourceFile.name)}-compressed.pdf`;
                      a.click();
                    }}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-purple-700"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Download Optimized PDF
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
