import { AlertTriangle, Download, FileText, Loader2, RotateCcw, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ToolLayout } from '../../components/ToolLayout';
import { getToolByPath } from '../../config/tools';
import { docToDocxInBrowser, stripFileExtension } from '../../utils/documentConverters';
import { formatFileSize } from '../../utils/imageTools';

export default function DocToDocxPage() {
  const tool = getToolByPath('/tools/doc-to-docx')!;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [result, setResult] = useState<{
    blob: Blob;
    objectUrl: string;
    extractedPreview: string;
    sourceKind: string;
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
      const converted = await docToDocxInBrowser(file);
      setSourceFile(file);
      setResult(converted);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to convert this .doc file.');
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDownload = () => {
    if (!result || !sourceFile) return;
    const a = document.createElement('a');
    a.href = result.objectUrl;
    a.download = `${stripFileExtension(sourceFile.name)}.docx`;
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
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs leading-relaxed text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          <span>
            <strong>Important Browser Limitation:</strong> Legacy Microsoft Word 97–2003 binary <code>.doc</code> (OLE2 Compound Binary) files require server-side LibreOffice or Microsoft Word engines to decode accurately. This browser-only tool inspects the file signature honestly, converts HTML-backed, plain-text, or misnamed OOXML <code>.doc</code> files into genuine <code>.docx</code>, and alerts you clearly when a true binary OLE2 <code>.doc</code> is detected.
          </span>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="sr-only"
          id="doc-to-docx-input"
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
              {isProcessing ? 'Inspecting & converting file...' : 'Drop a .doc file here to inspect or convert'}
            </h2>
            <p className="mt-1.5 max-w-md text-sm text-[#64748B] dark:text-slate-400">
              Checks binary signatures locally in your browser and converts supported text/HTML-backed .doc files into modern .docx.
            </p>
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => fileInputRef.current?.click()}
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              Select DOC File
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
                    <p className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">
                      Detected: {result.sourceKind}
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
                  <div className="text-[11px] text-[#64748B] dark:text-slate-400">Input Size</div>
                  <div className="mt-0.5 font-mono text-sm font-bold text-[#0F172A] tabular-nums dark:text-white">
                    {formatFileSize(sourceFile.size)}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
                  <div className="text-[11px] text-[#64748B] dark:text-slate-400">Output DOCX</div>
                  <div className="mt-0.5 font-mono text-sm font-bold text-[#0F172A] tabular-nums dark:text-white">
                    {formatFileSize(result.blob.size)}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download DOCX
              </button>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900/50">
              <h3 className="mb-3 font-display text-sm font-semibold text-[#0F172A] dark:text-white">
                Extracted Content Preview
              </h3>
              <pre className="h-72 overflow-auto rounded-xl border border-slate-200 bg-white p-4 font-mono text-xs leading-relaxed text-[#0F172A] whitespace-pre-wrap dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                {result.extractedPreview}
              </pre>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
