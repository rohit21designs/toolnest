import {
  ArrowDown,
  ArrowUp,
  Download,
  FilePlus2,
  FileText,
  Loader2,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { ToolLayout } from '../../components/ToolLayout';
import { getToolByPath } from '../../config/tools';
import { formatFileSize } from '../../utils/imageTools';
import {
  inspectPdfFile,
  mergePdfFiles,
  PdfOutputResult,
  validatePdfFile,
} from '../../utils/pdfTools';

interface QueuedPdfItem {
  id: string;
  file: File;
  pageCount: number;
}

export default function MergePdfPage() {
  const tool = getToolByPath('/tools/merge-pdf')!;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [items, setItems] = useState<QueuedPdfItem[]>([]);
  const [output, setOutput] = useState<PdfOutputResult | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isInspecting, setIsInspecting] = useState(false);
  const [isMerging, setIsMerging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (output?.objectUrl) URL.revokeObjectURL(output.objectUrl);
    };
  }, [output]);

  const handleFilesAdded = async (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    setError(null);
    setOutput(null);
    setIsInspecting(true);

    const validatedItems: QueuedPdfItem[] = [];
    const errors: string[] = [];

    for (const file of incoming) {
      const validationError = validatePdfFile(file);
      if (validationError) {
        errors.push(validationError);
        continue;
      }
      try {
        const info = await inspectPdfFile(file);
        validatedItems.push({
          id: `${file.name}-${file.size}-${crypto.randomUUID()}`,
          file,
          pageCount: info.pageCount,
        });
      } catch (err) {
        errors.push(err instanceof Error ? err.message : `Failed to read "${file.name}".`);
      }
    }

    if (validatedItems.length > 0) {
      setItems((prev) => [...prev, ...validatedItems]);
    }
    if (errors.length > 0) {
      setError(errors[0]);
    }
    setIsInspecting(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    setOutput(null);
    setItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  const removeItem = (id: string) => {
    setOutput(null);
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleMerge = async () => {
    if (items.length < 2) {
      setError('Please upload at least 2 PDF files to merge.');
      return;
    }
    setIsMerging(true);
    setError(null);
    try {
      const result = await mergePdfFiles(items.map((i) => i.file));
      setOutput(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to merge PDF documents.');
    } finally {
      setIsMerging(false);
    }
  };

  const handleDownload = () => {
    if (!output) return;
    const a = document.createElement('a');
    a.href = output.objectUrl;
    a.download = 'toolnest-merged.pdf';
    a.click();
  };

  const handleReset = () => {
    setItems([]);
    setOutput(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const totalInputPages = items.reduce((acc, i) => acc + i.pageCount, 0);
  const totalInputBytes = items.reduce((acc, i) => acc + i.file.size, 0);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="application/pdf,.pdf"
          className="sr-only"
          id="merge-pdf-input"
          onChange={(e) => {
            if (e.target.files) handleFilesAdded(e.target.files);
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

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files) handleFilesAdded(e.dataTransfer.files);
          }}
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-colors sm:p-10 ${
            isDragging
              ? 'border-[#2563EB] bg-blue-50/70 dark:border-blue-400 dark:bg-blue-950/30'
              : 'border-slate-300 bg-[#F8FAFC] hover:border-[#2563EB]/60 dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-blue-500/60'
          }`}
        >
          <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-[#2563EB] dark:bg-blue-950 dark:text-blue-400">
            {isInspecting ? (
              <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
            ) : (
              <Upload className="h-6 w-6" aria-hidden="true" />
            )}
          </div>
          <h2 className="font-display text-lg font-semibold text-[#0F172A] dark:text-white">
            Drop multiple PDF files here
          </h2>
          <p className="mt-1 max-w-md text-sm text-[#64748B] dark:text-slate-400">
            Select 2 or more PDF files (up to 100 MB each). Files are merged locally in your browser.
          </p>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isInspecting}
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            <FilePlus2 className="h-4 w-4" aria-hidden="true" />
            {items.length > 0 ? 'Add More PDFs' : 'Select PDF Files'}
          </button>
        </div>

        {items.length > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900/70">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
              <div>
                <h3 className="font-display text-base font-semibold text-[#0F172A] dark:text-white">
                  Merge Queue ({items.length} {items.length === 1 ? 'file' : 'files'})
                </h3>
                <p className="mt-0.5 font-mono text-xs text-[#64748B] tabular-nums dark:text-slate-400">
                  Total: {totalInputPages} {totalInputPages === 1 ? 'page' : 'pages'} ·{' '}
                  {formatFileSize(totalInputBytes)}
                </p>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-[#64748B] hover:bg-slate-50 hover:text-[#0F172A] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Clear All
              </button>
            </div>

            <ul className="divide-y divide-slate-200 dark:divide-slate-800">
              {items.map((item, idx) => (
                <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F8FAFC] font-mono text-xs font-semibold text-[#2563EB] border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-blue-400">
                      {idx + 1}
                    </span>
                    <FileText className="h-4 w-4 shrink-0 text-[#64748B]" aria-hidden="true" />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-[#0F172A] dark:text-white">
                        {item.file.name}
                      </div>
                      <div className="font-mono text-xs text-[#64748B] tabular-nums dark:text-slate-400">
                        {item.pageCount} {item.pageCount === 1 ? 'page' : 'pages'} ·{' '}
                        {formatFileSize(item.file.size)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveItem(idx, -1)}
                      disabled={idx === 0}
                      aria-label={`Move ${item.file.name} up`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-[#0F172A] hover:bg-slate-100 disabled:opacity-35 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, 1)}
                      disabled={idx === items.length - 1}
                      aria-label={`Move ${item.file.name} down`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-[#0F172A] hover:bg-slate-100 disabled:opacity-35 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.file.name}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-red-600 hover:bg-red-50 dark:border-slate-700 dark:text-red-400 dark:hover:bg-red-950/40"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5 dark:border-slate-800">
              <button
                type="button"
                onClick={handleMerge}
                disabled={items.length < 2 || isMerging}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              >
                {isMerging ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Merging PDFs...
                  </>
                ) : (
                  <>Merge {items.length} PDFs</>
                )}
              </button>

              {output && (
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-xs text-emerald-700 tabular-nums dark:text-emerald-400">
                    Ready: {output.pageCount} pages · {formatFileSize(output.blob.size)}
                  </span>
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-purple-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Download Merged PDF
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
