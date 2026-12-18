import { Check, Copy, Download, FileText, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ToolLayout } from '../../components/ToolLayout';
import { getToolByPath } from '../../config/tools';
import { removeDuplicateLines } from '../../utils/developerTextTools';

const SAMPLE_LINES = `apple@example.com
banana@example.com
Apple@example.com
cherry@example.com
  banana@example.com  

date@example.com
cherry@example.com`;

export default function DuplicateLineRemoverPage() {
  const tool = getToolByPath('/tools/duplicate-line-remover')!;
  const [input, setInput] = useState('');
  const [caseSensitive, setCaseSensitive] = useState(true);
  const [trimWhitespace, setTrimWhitespace] = useState(true);
  const [removeEmptyLines, setRemoveEmptyLines] = useState(true);
  const [sortMode, setSortMode] = useState<'none' | 'asc' | 'desc'>('none');
  const [copied, setCopied] = useState(false);

  const result = useMemo(
    () =>
      removeDuplicateLines(input, {
        caseSensitive,
        trimWhitespace,
        removeEmptyLines,
        sortMode,
      }),
    [input, caseSensitive, trimWhitespace, removeEmptyLines, sortMode]
  );

  const handleCopy = async () => {
    if (!result.output) return;
    try {
      await navigator.clipboard.writeText(result.output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownload = () => {
    if (!result.output) return;
    const blob = new Blob([result.output], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'unique-lines.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="grid grid-cols-3 gap-3 sm:max-w-xl">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70">
            <div className="font-mono text-2xl font-bold text-[#0F172A] tabular-nums dark:text-white">
              {result.originalLineCount}
            </div>
            <div className="mt-1 text-xs font-medium text-[#64748B] dark:text-slate-400">
              Original Lines
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70">
            <div className="font-mono text-2xl font-bold text-[#2563EB] tabular-nums dark:text-blue-400">
              {result.uniqueLineCount}
            </div>
            <div className="mt-1 text-xs font-medium text-[#64748B] dark:text-slate-400">
              Unique Lines
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70">
            <div className="font-mono text-2xl font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
              {result.duplicatesRemoved}
            </div>
            <div className="mt-1 text-xs font-medium text-[#64748B] dark:text-slate-400">
              Duplicates Removed
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900/70">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <label className="inline-flex cursor-pointer items-center gap-2 text-[#0F172A] dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={caseSensitive}
                  onChange={(e) => setCaseSensitive(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                />
                Case-sensitive
              </label>

              <label className="inline-flex cursor-pointer items-center gap-2 text-[#0F172A] dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={trimWhitespace}
                  onChange={(e) => setTrimWhitespace(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                />
                Trim spaces
              </label>

              <label className="inline-flex cursor-pointer items-center gap-2 text-[#0F172A] dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={removeEmptyLines}
                  onChange={(e) => setRemoveEmptyLines(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                />
                Remove empty lines
              </label>

              <select
                aria-label="Sort output lines"
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as 'none' | 'asc' | 'desc')}
                className="min-h-[38px] rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#0F172A] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              >
                <option value="none">Keep Original Order</option>
                <option value="asc">Sort A → Z</option>
                <option value="desc">Sort Z → A</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setInput(SAMPLE_LINES)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                Load Sample
              </button>
              <button
                type="button"
                onClick={() => {
                  setInput('');
                  setCopied(false);
                }}
                disabled={!input}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#64748B] hover:bg-slate-50 hover:text-[#0F172A] disabled:opacity-45 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Clear
              </button>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <div>
              <label
                htmlFor="dup-input"
                className="mb-2 block text-sm font-semibold text-[#0F172A] dark:text-white"
              >
                Input Lines
              </label>
              <textarea
                id="dup-input"
                rows={12}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste your list or text lines here (one item per line)..."
                className="w-full resize-y rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 font-mono text-sm leading-relaxed text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100"
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <label
                  htmlFor="dup-output"
                  className="text-sm font-semibold text-[#0F172A] dark:text-white"
                >
                  Deduplicated Output
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopy}
                    disabled={!result.output}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-45"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        Copy
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownload}
                    disabled={!result.output}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-1 text-xs font-medium text-[#0F172A] hover:bg-slate-100 disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    .txt
                  </button>
                </div>
              </div>
              <textarea
                id="dup-output"
                rows={12}
                readOnly
                value={result.output}
                placeholder="Unique lines will appear here..."
                className="w-full resize-y rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 font-mono text-sm leading-relaxed text-[#0F172A] focus:outline-none dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100"
              />
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
