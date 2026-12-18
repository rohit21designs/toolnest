import { Download, FileText, Info, Loader2, RotateCcw, Upload } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { ToolLayout } from '../../components/ToolLayout';
import { getToolByPath } from '../../config/tools';
import { stripFileExtension, wordToPdfInBrowser } from '../../utils/documentConverters';
import { formatFileSize } from '../../utils/imageTools';

export default function WordToPdfPage() {
  const tool = getToolByPath('/tools/word-to-pdf')!;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [result, setResult] = useState<{
    blob: Blob;
    objectUrl: string;
    pageCount: number;
    previewHtml: string;
    warnings: string[];
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (result?.objectUrl) URL.revokeObjectURL(result.objectUrl);
    };
  }, [result]);

  const handleFile = async (file: File) => {
    setError(null);
    setResult(null);
    setIsProcessing(true);
    try {
      const converted = await wordToPdfInBrowser(file);
      setSourceFile(file);
      setResult(converted);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to convert Word document to PDF.');
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDownload = () => {
    if (!result || !sourceFile) return;
    const a = document.createElement('a');
    a.href = result.objectUrl;
    a.download = `${stripFileExtension(sourceFile.name)}.pdf`;
    a.click();
  };

  const handleReset = () => {
    setSourceFile(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs leading-relaxed text-slate-700 dark:border-blue-900/60 dark:bg-blue-950/30 dark:text-slate-300">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB] dark:text-blue-400" aria-hidden="true" />
          <span>
            Supports modern Microsoft Word <strong>.docx</strong> files locally in your browser. Headings, paragraphs, lists, and table rows are extracted cleanly into A4 PDF pages. Complex floating text boxes, headers/footers, and legacy binary <code>.doc</code> files require desktop Word or server-side LibreOffice for exact page-for-page layout fidelity.
          </span>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="sr-only"
          id="word-to-pdf-input"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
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
              {isProcessing ? 'Converting Word document to PDF...' : 'Drop a Word (.docx) file here'}
            </h2>
            <p className="mt-1.5 max-w-md text-sm text-[#64748B] dark:text-slate-400">
              Converts .docx text, headings, lists, and tables into an A4 PDF right inside your browser (max 50 MB).
            </p>
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => fileInputRef.current?.click()}
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              Select DOCX File
            </button>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900/70">
              <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB] dark:bg-blue-950 dark:text-blue-400">
                    <FileText className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-base font-semibold text-[#0F172A] dark:text-white">
                      {sourceFile.name}
                    </h2>
                    <p className="mt-0.5 font-mono text-xs text-[#64748B] tabular-nums dark:text-slate-400">
                      {formatFileSize(sourceFile.size)}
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

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
                  <div className="text-[11px] text-[#64748B] dark:text-slate-400">Generated Pages</div>
                  <div className="mt-0.5 font-mono text-base font-bold text-[#0F172A] tabular-nums dark:text-white">
                    {result.pageCount}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
                  <div className="text-[11px] text-[#64748B] dark:text-slate-400">PDF File Size</div>
                  <div className="mt-0.5 font-mono text-base font-bold text-[#0F172A] tabular-nums dark:text-white">
                    {formatFileSize(result.blob.size)}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download PDF
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 whitespace-nowrap"
                >
                  Change File
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900/50">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-display text-sm font-semibold text-[#0F172A] dark:text-white">
                  Extracted Document Content Preview
                </h3>
                <span className="font-mono text-xs text-emerald-700 dark:text-emerald-400">
                  PDF Ready
                </span>
              </div>
              <iframe
                title="Word document extracted preview"
                sandbox=""
                srcDoc={`<!doctype html><html><head><style>body{font-family:system-ui,sans-serif;font-size:14px;line-height:1.6;color:#0f172a;padding:16px;margin:0}table{border-collapse:collapse;width:100%}th,td{border:1px solid #cbd5e1;padding:6px;text-align:left}</style></head><body>${result.previewHtml}</body></html>`}
                className="h-80 w-full rounded-xl border border-slate-200 bg-white dark:border-slate-700"
              />
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
