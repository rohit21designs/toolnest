import { Download, Loader2, RotateCcw, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ToolLayout } from '../../components/ToolLayout';
import { getToolByPath } from '../../config/tools';
import { htmlToPdfInBrowser, stripFileExtension } from '../../utils/documentConverters';
import { formatFileSize } from '../../utils/imageTools';

const SAMPLE_HTML = `<h1>Quarterly Summary Report</h1>
<p>Prepared for product and operations teams. All figures below reflect browser-side processing benchmarks.</p>
<h2>Key Highlights</h2>
<ul>
  <li>Zero server uploads for sensitive documents and spreadsheets.</li>
  <li>Instant A4 PDF generation directly inside the client browser.</li>
  <li>Full support for headings, lists, paragraphs, and tables.</li>
</ul>
<table>
  <tr><th>Metric</th><th>Q1</th><th>Q2</th></tr>
  <tr><td>Average Load Time</td><td>0.8s</td><td>0.6s</td></tr>
  <tr><td>Conversion Success Rate</td><td>99.2%</td><td>99.7%</td></tr>
</table>`;

export default function HtmlToPdfPage() {
  const tool = getToolByPath('/tools/html-to-pdf')!;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [htmlInput, setHtmlInput] = useState(SAMPLE_HTML);
  const [fileName, setFileName] = useState('document.html');
  const [result, setResult] = useState<{
    blob: Blob;
    objectUrl: string;
    pageCount: number;
    sanitizedPreview: string;
  } | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (result?.objectUrl) URL.revokeObjectURL(result.objectUrl);
    };
  }, [result]);

  const generatePdf = async (source: string) => {
    if (!source.trim()) {
      setResult(null);
      setError(null);
      return;
    }
    setIsGenerating(true);
    setError(null);
    try {
      const res = await htmlToPdfInBrowser(source);
      setResult(res);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : 'Unable to convert HTML to PDF.');
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      generatePdf(htmlInput);
    }, 180);
    return () => clearTimeout(timer);
  }, [htmlInput]);

  const handleFile = async (file: File) => {
    if (!/\.(html?|xhtml)$/i.test(file.name) && file.type !== 'text/html') {
      setError('Please upload a valid .html or .htm file.');
      return;
    }
    const text = await file.text();
    setFileName(file.name);
    setHtmlInput(text);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDownload = () => {
    if (!result) return;
    const a = document.createElement('a');
    a.href = result.objectUrl;
    a.download = `${stripFileExtension(fileName)}.pdf`;
    a.click();
  };

  const handleClear = () => {
    setHtmlInput('');
    setResult(null);
    setError(null);
    setFileName('document.html');
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <input
          ref={fileInputRef}
          type="file"
          accept=".html,.htm,text/html"
          className="sr-only"
          id="html-to-pdf-input"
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

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900/70">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-[#0F172A] dark:text-white">
                HTML Source
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  Upload HTML
                </button>
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-[#64748B] hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear
                </button>
              </div>
            </div>

            <textarea
              value={htmlInput}
              onChange={(e) => setHtmlInput(e.target.value)}
              placeholder="Paste HTML markup or upload an .html file..."
              aria-label="HTML input"
              rows={13}
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 font-mono text-xs leading-relaxed text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-semibold text-[#0F172A] dark:text-white">
                  Sanitized HTML Preview
                </h3>
                {isGenerating ? (
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#64748B]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    Building PDF...
                  </span>
                ) : (
                  result && (
                    <span className="font-mono text-xs text-[#64748B] tabular-nums dark:text-slate-400">
                      {result.pageCount} {result.pageCount === 1 ? 'page' : 'pages'} ·{' '}
                      {formatFileSize(result.blob.size)}
                    </span>
                  )
                )}
              </div>

              <iframe
                title="Sanitized HTML preview"
                sandbox=""
                srcDoc={`<!doctype html><html><head><style>body{font-family:system-ui,sans-serif;font-size:14px;line-height:1.6;color:#0f172a;padding:16px;margin:0}table{border-collapse:collapse;width:100%;margin-top:8px}th,td{border:1px solid #cbd5e1;padding:6px;text-align:left}</style></head><body>${result?.sanitizedPreview ?? ''}</body></html>`}
                className="h-72 w-full rounded-xl border border-slate-200 bg-white dark:border-slate-700"
              />
            </div>

            <button
              type="button"
              disabled={!result || isGenerating}
              onClick={handleDownload}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download PDF
            </button>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
