import { Check, Copy, Download, RotateCcw, Upload } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { ToolLayout } from '../../components/ToolLayout';
import { getToolByPath } from '../../config/tools';
import { stripFileExtension } from '../../utils/documentConverters';
import { jsonToXml } from '../../utils/spreadsheetAndDataConverters';

const SAMPLE_JSON = `{
  "service": "ToolNest",
  "version": 3,
  "tools": [
    { "name": "Word to PDF", "clientSide": true },
    { "name": "Excel to CSV", "clientSide": true }
  ]
}`;

export default function JsonToXmlPage() {
  const tool = getToolByPath('/tools/json-to-xml')!;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [jsonText, setJsonText] = useState(SAMPLE_JSON);
  const [fileName, setFileName] = useState('data.json');
  const [rootTag, setRootTag] = useState('root');
  const [itemTag, setItemTag] = useState('item');
  const [indent, setIndent] = useState<number>(2);
  const [copied, setCopied] = useState(false);

  const parsedResult = useMemo(() => {
    if (!jsonText.trim()) return { data: null, error: null };
    try {
      return {
        data: jsonToXml(jsonText, { rootTag, itemTag, indent }),
        error: null,
      };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unable to convert JSON to XML.',
      };
    }
  }, [jsonText, rootTag, itemTag, indent]);

  const handleFile = async (file: File) => {
    const text = await file.text();
    setFileName(file.name);
    setJsonText(text);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleCopy = async () => {
    if (!parsedResult.data) return;
    await navigator.clipboard.writeText(parsedResult.data.xmlText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    if (!parsedResult.data) return;
    const blob = new Blob([parsedResult.data.xmlText], { type: 'application/xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${stripFileExtension(fileName)}.xml`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          className="sr-only"
          id="json-to-xml-input"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />

        {parsedResult.error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          >
            {parsedResult.error}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900/70">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-[#0F172A] dark:text-white">
                JSON Input
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  Upload JSON
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setJsonText('');
                    setFileName('data.json');
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-[#64748B] hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear
                </button>
              </div>
            </div>

            <textarea
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              placeholder="Paste JSON data here..."
              aria-label="JSON input"
              rows={12}
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 font-mono text-xs leading-relaxed text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="xml-root-tag"
                  className="mb-1 block text-xs font-medium text-[#64748B] dark:text-slate-400"
                >
                  Root Tag
                </label>
                <input
                  id="xml-root-tag"
                  type="text"
                  value={rootTag}
                  onChange={(e) => setRootTag(e.target.value)}
                  className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 font-mono text-xs text-[#0F172A] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label
                  htmlFor="xml-item-tag"
                  className="mb-1 block text-xs font-medium text-[#64748B] dark:text-slate-400"
                >
                  Array Item Tag
                </label>
                <input
                  id="xml-item-tag"
                  type="text"
                  value={itemTag}
                  onChange={(e) => setItemTag(e.target.value)}
                  className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 font-mono text-xs text-[#0F172A] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label
                  htmlFor="xml-indent"
                  className="mb-1 block text-xs font-medium text-[#64748B] dark:text-slate-400"
                >
                  Indentation
                </label>
                <select
                  id="xml-indent"
                  value={indent}
                  onChange={(e) => setIndent(Number(e.target.value))}
                  className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 text-xs text-[#0F172A] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value={2}>2 Spaces</option>
                  <option value={4}>4 Spaces</option>
                  <option value={0}>Minified</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-semibold text-[#0F172A] dark:text-white">
                  XML Output
                </h3>
                {parsedResult.data && (
                  <span className="font-mono text-xs text-[#64748B] tabular-nums dark:text-slate-400">
                    {parsedResult.data.elementCount} XML nodes
                  </span>
                )}
              </div>

              <textarea
                readOnly
                value={parsedResult.data?.xmlText ?? ''}
                placeholder="Valid XML output will appear here..."
                aria-label="Converted XML output"
                rows={14}
                className="w-full rounded-xl border border-slate-200 bg-white p-3.5 font-mono text-xs leading-relaxed text-[#0F172A] focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={!parsedResult.data}
                onClick={handleDownload}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download XML
              </button>
              <button
                type="button"
                disabled={!parsedResult.data}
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
                    Copy XML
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
