import { Download, Loader2, RotateCcw, Scissors, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ToolLayout } from '../../components/ToolLayout';
import { getToolByPath } from '../../config/tools';
import { formatFileSize, stripFileExtension } from '../../utils/imageTools';
import {
  inspectPdfFile,
  parsePageRanges,
  PdfOutputResult,
  PdfThumbnail,
  renderPdfThumbnails,
  splitPdfIntoSinglePages,
  splitPdfSelectedPages,
  validatePdfFile,
} from '../../utils/pdfTools';

type SplitMode = 'single-pdf' | 'separate-pages';

interface SinglePageOutput {
  pageNumber: number;
  blob: Blob;
  objectUrl: string;
}

export default function SplitPdfPage() {
  const tool = getToolByPath('/tools/split-pdf')!;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [rangeInput, setRangeInput] = useState<string>('');
  const [splitMode, setSplitMode] = useState<SplitMode>('single-pdf');
  const [thumbnails, setThumbnails] = useState<PdfThumbnail[]>([]);
  const [loadingThumbs, setLoadingThumbs] = useState(false);

  const [singleOutput, setSingleOutput] = useState<PdfOutputResult | null>(null);
  const [multiOutputs, setMultiOutputs] = useState<SinglePageOutput[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (singleOutput?.objectUrl) URL.revokeObjectURL(singleOutput.objectUrl);
    };
  }, [singleOutput]);

  useEffect(() => {
    return () => {
      multiOutputs.forEach((m) => URL.revokeObjectURL(m.objectUrl));
    };
  }, [multiOutputs]);

  const handleFileSelected = async (file: File) => {
    const validationErr = validatePdfFile(file);
    if (validationErr) {
      setError(validationErr);
      return;
    }

    setError(null);
    setSingleOutput(null);
    setMultiOutputs([]);
    setThumbnails([]);
    setIsProcessing(true);

    try {
      const info = await inspectPdfFile(file);
      setSourceFile(file);
      setTotalPages(info.pageCount);
      setRangeInput(info.pageCount > 1 ? `1-${Math.min(2, info.pageCount)}` : '1');
      setIsProcessing(false);

      // Lazily render thumbnails for visual page selection (capped at 20 pages)
      setLoadingThumbs(true);
      try {
        const thumbs = await renderPdfThumbnails(file, 20, 0.3);
        setThumbnails(thumbs);
      } catch {
        // Non-fatal: page range input still works cleanly
      } finally {
        setLoadingThumbs(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to open PDF.');
      setIsProcessing(false);
    }
  };

  const toggleThumbnailPage = (pageNumber: number) => {
    const parsed = parsePageRanges(rangeInput, totalPages);
    const currentSet = new Set(parsed.pages);
    if (currentSet.has(pageNumber)) {
      currentSet.delete(pageNumber);
    } else {
      currentSet.add(pageNumber);
    }
    const sorted = Array.from(currentSet).sort((a, b) => a - b);
    setRangeInput(sorted.join(', '));
    setSingleOutput(null);
    setMultiOutputs([]);
  };

  const handleSplit = async () => {
    if (!sourceFile) return;
    const parsed = parsePageRanges(rangeInput, totalPages);
    if (parsed.error) {
      setError(parsed.error);
      return;
    }

    setError(null);
    setIsProcessing(true);
    setSingleOutput(null);
    setMultiOutputs([]);

    try {
      if (splitMode === 'single-pdf') {
        const res = await splitPdfSelectedPages(sourceFile, parsed.pages);
        setSingleOutput(res);
      } else {
        const res = await splitPdfIntoSinglePages(sourceFile, parsed.pages);
        setMultiOutputs(res);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to split PDF.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setSourceFile(null);
    setTotalPages(0);
    setRangeInput('');
    setThumbnails([]);
    setSingleOutput(null);
    setMultiOutputs([]);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const parsedPreview = sourceFile ? parsePageRanges(rangeInput, totalPages) : null;
  const selectedSet = new Set(parsedPreview?.pages ?? []);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          id="split-pdf-input"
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
              {isProcessing ? (
                <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
              ) : (
                <Upload className="h-6 w-6" aria-hidden="true" />
              )}
            </div>
            <h2 className="font-display text-lg font-semibold text-[#0F172A] dark:text-white">
              Drop a PDF here to split or extract pages
            </h2>
            <p className="mt-1.5 max-w-md text-sm text-[#64748B] dark:text-slate-400">
              Supports PDF files up to 100 MB. Select page ranges or split pages individually in your browser.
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
            <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900/70">
              <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div className="min-w-0">
                  <h2 className="truncate font-display text-base font-semibold text-[#0F172A] dark:text-white">
                    {sourceFile.name}
                  </h2>
                  <p className="mt-0.5 font-mono text-xs text-[#64748B] tabular-nums dark:text-slate-400">
                    {totalPages} {totalPages === 1 ? 'page' : 'pages'} · {formatFileSize(sourceFile.size)}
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
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label
                    htmlFor="split-page-ranges"
                    className="text-sm font-medium text-[#0F172A] dark:text-white"
                  >
                    Pages to Extract
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setRangeInput(totalPages === 1 ? '1' : `1-${totalPages}`);
                      setSingleOutput(null);
                      setMultiOutputs([]);
                    }}
                    className="text-xs font-medium text-[#2563EB] hover:underline dark:text-blue-400"
                  >
                    Select all ({totalPages})
                  </button>
                </div>
                <input
                  id="split-page-ranges"
                  type="text"
                  value={rangeInput}
                  onChange={(e) => {
                    setRangeInput(e.target.value);
                    setError(null);
                    setSingleOutput(null);
                    setMultiOutputs([]);
                  }}
                  placeholder="e.g. 1-3, 5, 8"
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 font-mono text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
                <p className="mt-1.5 text-xs text-[#64748B] dark:text-slate-400">
                  Enter page numbers or ranges separated by commas (e.g. 1-3, 5).
                </p>
              </div>

              <div>
                <span className="mb-2 block text-sm font-medium text-[#0F172A] dark:text-white">
                  Output Mode
                </span>
                <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] p-1 dark:border-slate-800 dark:bg-slate-950">
                  <button
                    type="button"
                    onClick={() => {
                      setSplitMode('single-pdf');
                      setMultiOutputs([]);
                    }}
                    className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                      splitMode === 'single-pdf'
                        ? 'bg-white text-[#2563EB] shadow-xs dark:bg-slate-800 dark:text-blue-400'
                        : 'text-[#64748B] dark:text-slate-400'
                    }`}
                  >
                    Single Combined PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSplitMode('separate-pages');
                      setSingleOutput(null);
                    }}
                    className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                      splitMode === 'separate-pages'
                        ? 'bg-white text-[#2563EB] shadow-xs dark:bg-slate-800 dark:text-blue-400'
                        : 'text-[#64748B] dark:text-slate-400'
                    }`}
                  >
                    Separate Page PDFs
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSplit}
                disabled={isProcessing}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Splitting PDF...
                  </>
                ) : (
                  <>
                    <Scissors className="h-4 w-4" aria-hidden="true" />
                    Split Selected Pages
                  </>
                )}
              </button>

              {singleOutput && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="font-mono text-xs text-emerald-800 tabular-nums dark:text-emerald-200">
                      Extracted {singleOutput.pageCount}{' '}
                      {singleOutput.pageCount === 1 ? 'page' : 'pages'} ·{' '}
                      {formatFileSize(singleOutput.blob.size)}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const a = document.createElement('a');
                        a.href = singleOutput.objectUrl;
                        a.download = `${stripFileExtension(sourceFile.name)}-split.pdf`;
                        a.click();
                      }}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white hover:bg-purple-700"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Download PDF
                    </button>
                  </div>
                </div>
              )}

              {multiOutputs.length > 0 && (
                <div className="space-y-2 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-slate-950">
                  <div className="text-xs font-semibold text-[#0F172A] dark:text-white">
                    Individual Page Downloads ({multiOutputs.length})
                  </div>
                  <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                    {multiOutputs.map((item) => (
                      <div
                        key={item.pageNumber}
                        className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900"
                      >
                        <span className="font-mono text-[#0F172A] tabular-nums dark:text-slate-200">
                          Page {item.pageNumber} · {formatFileSize(item.blob.size)}
                        </span>
                        <a
                          href={item.objectUrl}
                          download={`${stripFileExtension(sourceFile.name)}-page-${item.pageNumber}.pdf`}
                          className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          Download
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900/50">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-sm font-semibold text-[#0F172A] dark:text-white">
                  Page Preview Selector
                </h3>
                <span className="font-mono text-xs text-[#64748B] tabular-nums dark:text-slate-400">
                  {selectedSet.size} of {totalPages} selected
                </span>
              </div>

              {loadingThumbs ? (
                <div className="flex h-64 flex-col items-center justify-center gap-2 text-xs text-[#64748B] dark:text-slate-400">
                  <Loader2 className="h-5 w-5 animate-spin text-[#2563EB]" aria-hidden="true" />
                  <span>Rendering page previews...</span>
                </div>
              ) : thumbnails.length > 0 ? (
                <>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                    {thumbnails.map((thumb) => {
                      const isSelected = selectedSet.has(thumb.pageNumber);
                      return (
                        <button
                          key={thumb.pageNumber}
                          type="button"
                          onClick={() => toggleThumbnailPage(thumb.pageNumber)}
                          className={`group flex flex-col items-center rounded-xl border p-2 text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                            isSelected
                              ? 'border-[#2563EB] bg-blue-50/70 ring-2 ring-[#2563EB]/25 dark:border-blue-500 dark:bg-blue-950/40'
                              : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950'
                          }`}
                        >
                          <img
                            src={thumb.dataUrl}
                            alt={`Page ${thumb.pageNumber} preview`}
                            className="h-28 w-full rounded object-contain bg-white"
                          />
                          <span
                            className={`mt-1.5 font-mono text-xs font-semibold tabular-nums ${
                              isSelected
                                ? 'text-[#2563EB] dark:text-blue-400'
                                : 'text-[#64748B] dark:text-slate-400'
                            }`}
                          >
                            Page {thumb.pageNumber}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {totalPages > thumbnails.length && (
                    <p className="mt-3 text-xs text-[#64748B] dark:text-slate-400">
                      Showing previews for the first {thumbnails.length} pages. Use the page range input to select pages up to {totalPages}.
                    </p>
                  )}
                </>
              ) : (
                <div className="flex h-56 items-center justify-center text-center text-xs text-[#64748B] dark:text-slate-400">
                  Use the page range field on the left to choose which pages to extract.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
