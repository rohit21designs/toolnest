import { Check, Copy, Download, RotateCcw, Upload } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { ToolLayout } from '../../components/ToolLayout';
import { getToolByPath } from '../../config/tools';
import { markdownToHtmlInBrowser, stripFileExtension } from '../../utils/documentConverters';

const SAMPLE_MD = `# ToolNest Release Notes

Welcome to **Markdown to HTML** conversion—processed cleanly inside your browser.

## Supported Syntax

- Headings, **bold**, *italic*, and \`inline code\`
- GitHub-flavored tables and blockquotes
- Clean sanitized HTML output

> Privacy note: Your Markdown text never leaves your device.

| Format | Engine | Output |
| --- | --- | --- |
| Markdown | Marked + DOMPurify | Clean HTML5 |
`;

export default function MarkdownToHtmlPage() {
  const tool = getToolByPath('/tools/markdown-to-html')!;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [markdown, setMarkdown] = useState(SAMPLE_MD);
  const [fileName, setFileName] = useState('document.md');
  const [standaloneDocument, setStandaloneDocument] = useState(false);
  const [activeTab, setActiveTab] = useState<'preview' | 'code'>('preview');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const converted = useMemo(
    () => markdownToHtmlInBrowser(markdown, standaloneDocument),
    [markdown, standaloneDocument]
  );

  const handleFile = async (file: File) => {
    if (!/\.(md|markdown|txt)$/i.test(file.name)) {
      setError('Please upload a .md, .markdown, or .txt file.');
      return;
    }
    setError(null);
    const text = await file.text();
    setFileName(file.name);
    setMarkdown(text);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleCopy = async () => {
    if (!converted.outputHtml) return;
    await navigator.clipboard.writeText(converted.outputHtml);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    if (!converted.outputHtml) return;
    const blob = new Blob([converted.outputHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${stripFileExtension(fileName)}.html`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <input
          ref={fileInputRef}
          type="file"
          accept=".md,.markdown,.txt,text/markdown,text/plain"
          className="sr-only"
          id="markdown-to-html-input"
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
                Markdown Input
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  Upload .md
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMarkdown('');
                    setFileName('document.md');
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-[#64748B] hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear
                </button>
              </div>
            </div>

            <textarea
              value={markdown}
              onChange={(e) => setMarkdown(e.target.value)}
              placeholder="Write or paste Markdown here..."
              aria-label="Markdown input"
              rows={14}
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 font-mono text-xs leading-relaxed text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => setActiveTab('preview')}
                    className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                      activeTab === 'preview'
                        ? 'bg-[#2563EB] text-white'
                        : 'text-[#64748B] hover:text-[#0F172A] dark:text-slate-300'
                    }`}
                  >
                    Rendered Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('code')}
                    className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                      activeTab === 'code'
                        ? 'bg-[#2563EB] text-white'
                        : 'text-[#64748B] hover:text-[#0F172A] dark:text-slate-300'
                    }`}
                  >
                    HTML Code
                  </button>
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#0F172A] dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={standaloneDocument}
                    onChange={(e) => setStandaloneDocument(e.target.checked)}
                    className="h-4 w-4 accent-[#2563EB]"
                  />
                  Full HTML page
                </label>
              </div>

              {activeTab === 'preview' ? (
                <iframe
                  title="Markdown converted HTML preview"
                  sandbox=""
                  srcDoc={`<!doctype html><html><head><style>body{font-family:system-ui,sans-serif;font-size:14px;line-height:1.65;color:#0f172a;padding:16px;margin:0}pre,code{background:#f1f5f9;border-radius:4px;padding:2px 5px;font-family:monospace}blockquote{border-left:3px solid #cbd5e1;margin:8px 0;padding-left:12px;color:#475569}table{border-collapse:collapse;width:100%}th,td{border:1px solid #cbd5e1;padding:6px;text-align:left}</style></head><body>${converted.fragmentHtml}</body></html>`}
                  className="h-80 w-full rounded-xl border border-slate-200 bg-white dark:border-slate-700"
                />
              ) : (
                <textarea
                  readOnly
                  value={converted.outputHtml}
                  aria-label="Converted HTML output"
                  rows={14}
                  className="w-full rounded-xl border border-slate-200 bg-white p-3.5 font-mono text-xs leading-relaxed text-[#0F172A] focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
                />
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={!converted.outputHtml}
                onClick={handleDownload}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download HTML
              </button>
              <button
                type="button"
                disabled={!converted.outputHtml}
                onClick={handleCopy}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Copy HTML
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
