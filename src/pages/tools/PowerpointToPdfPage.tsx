import { AlertTriangle, Download, Loader2, Presentation, RotateCcw, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ToolLayout } from '../../components/ToolLayout';
import { getToolByPath } from '../../config/tools';
import { stripFileExtension } from '../../utils/documentConverters';
import { formatFileSize } from '../../utils/imageTools';
import { ExtractedSlide, powerpointToPdfOutline } from '../../utils/presentationConverters';

export default function PowerpointToPdfPage() {
  const tool = getToolByPath('/tools/powerpoint-to-pdf')!;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [result, setResult] = useState<{
    blob: Blob;
    objectUrl: string;
    pageCount: number;
    slideCount: number;
    slides: ExtractedSlide[];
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
      const converted = await powerpointToPdfOutline(file);
      setSourceFile(file);
      setResult(converted);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to convert PowerPoint file.');
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDownload = () => {
    if (!result || !sourceFile) return;
    const a = document.createElement('a');
    a.href = result.objectUrl;
    a.download = `${stripFileExtension(sourceFile.name)}-outline.pdf`;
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
            <strong>Browser Rendering Disclosure:</strong> Full visual PowerPoint slide rendering (slide backgrounds, vector shapes, charts, SmartArt, animations, and legacy binary <code>.ppt</code> files) requires a server-side LibreOffice or Microsoft Office engine. In browser-only privacy mode, ToolNest extracts the structured slide text outline from <code>.pptx</code> XML into a clean, readable PDF without uploading your deck.
          </span>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pptx,.ppt,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/vnd.ms-powerpoint"
          className="sr-only"
          id="pptx-to-pdf-input"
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
              {isProcessing ? 'Extracting slides from PPTX...' : 'Drop a PowerPoint (.pptx) deck here'}
            </h2>
            <p className="mt-1.5 max-w-md text-sm text-[#64748B] dark:text-slate-400">
              Extracts slide titles and bullet outlines from .pptx files into a downloadable PDF locally in your browser.
            </p>
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => fileInputRef.current?.click()}
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              Select PPTX File
            </button>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900/70">
              <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB] dark:bg-blue-950 dark:text-blue-400">
                    <Presentation className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-base font-semibold text-[#0F172A] dark:text-white">
                      {sourceFile.name}
                    </h2>
                    <p className="mt-0.5 font-mono text-xs text-[#64748B] tabular-nums dark:text-slate-400">
                      {result.slideCount} slides · {formatFileSize(sourceFile.size)}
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
                  <div className="text-[11px] text-[#64748B] dark:text-slate-400">PDF Pages</div>
                  <div className="mt-0.5 font-mono text-base font-bold text-[#0F172A] tabular-nums dark:text-white">
                    {result.pageCount}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
                  <div className="text-[11px] text-[#64748B] dark:text-slate-400">PDF Size</div>
                  <div className="mt-0.5 font-mono text-base font-bold text-[#0F172A] tabular-nums dark:text-white">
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
                Download Slide Outline PDF
              </button>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900/50">
              <h3 className="mb-3 font-display text-sm font-semibold text-[#0F172A] dark:text-white">
                Extracted Slide Outlines ({result.slideCount} slides)
              </h3>
              <div className="max-h-80 space-y-3 overflow-auto pr-1">
                {result.slides.map((slide) => (
                  <div
                    key={slide.slideNumber}
                    className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950"
                  >
                    <div className="mb-1.5 font-mono text-xs font-semibold text-[#2563EB] dark:text-blue-400">
                      Slide {slide.slideNumber}
                    </div>
                    {slide.lines.length > 0 ? (
                      <ul className="space-y-1 text-xs text-[#0F172A] dark:text-slate-200">
                        {slide.lines.map((line, i) => (
                          <li key={i} className={i === 0 ? 'font-semibold' : 'text-slate-600 dark:text-slate-300'}>
                            {line}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs italic text-[#64748B] dark:text-slate-500">
                        No text runs on this slide (image or graphic only).
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
