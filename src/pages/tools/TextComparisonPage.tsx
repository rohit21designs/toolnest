import { ArrowLeftRight, FileText, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ToolLayout } from '../../components/ToolLayout';
import { getToolByPath } from '../../config/tools';
import { compareTextLines } from '../../utils/developerTextTools';

const SAMPLE_ORIGINAL = `ToolNest Version 1
Word Counter
Case Converter
Image Compressor
Age Calculator`;

const SAMPLE_MODIFIED = `ToolNest Version 2
Word Counter
Case Converter
Image Compressor
PDF Compressor
Age Calculator
GST Calculator`;

export default function TextComparisonPage() {
  const tool = getToolByPath('/tools/text-comparison')!;
  const [originalText, setOriginalText] = useState('');
  const [modifiedText, setModifiedText] = useState('');
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
  const [onlyChanges, setOnlyChanges] = useState(false);

  const diff = useMemo(
    () =>
      compareTextLines(originalText, modifiedText, {
        ignoreCase,
        ignoreWhitespace,
      }),
    [originalText, modifiedText, ignoreCase, ignoreWhitespace]
  );

  const visibleLines = useMemo(
    () => (onlyChanges ? diff.lines.filter((l) => l.type !== 'unchanged') : diff.lines),
    [diff.lines, onlyChanges]
  );

  const hasContent = originalText !== '' || modifiedText !== '';

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900/70">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <label className="inline-flex cursor-pointer items-center gap-2 text-[#0F172A] dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={ignoreCase}
                  onChange={(e) => setIgnoreCase(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#2563EB]"
                />
                Ignore case
              </label>

              <label className="inline-flex cursor-pointer items-center gap-2 text-[#0F172A] dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={ignoreWhitespace}
                  onChange={(e) => setIgnoreWhitespace(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#2563EB]"
                />
                Ignore outer whitespace
              </label>

              <label className="inline-flex cursor-pointer items-center gap-2 text-[#0F172A] dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={onlyChanges}
                  onChange={(e) => setOnlyChanges(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#2563EB]"
                />
                Show only differences
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setOriginalText(SAMPLE_ORIGINAL);
                  setModifiedText(SAMPLE_MODIFIED);
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                Load Sample
              </button>

              <button
                type="button"
                onClick={() => {
                  setOriginalText(modifiedText);
                  setModifiedText(originalText);
                }}
                disabled={!hasContent}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-slate-100 disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                Swap
              </button>

              <button
                type="button"
                onClick={() => {
                  setOriginalText('');
                  setModifiedText('');
                }}
                disabled={!hasContent}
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
                htmlFor="diff-original"
                className="mb-2 block text-sm font-semibold text-[#0F172A] dark:text-white"
              >
                Original Text
              </label>
              <textarea
                id="diff-original"
                rows={9}
                value={originalText}
                onChange={(e) => setOriginalText(e.target.value)}
                placeholder="Paste original text here..."
                className="w-full resize-y rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 font-mono text-sm leading-relaxed text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="diff-modified"
                className="mb-2 block text-sm font-semibold text-[#0F172A] dark:text-white"
              >
                Modified Text
              </label>
              <textarea
                id="diff-modified"
                rows={9}
                value={modifiedText}
                onChange={(e) => setModifiedText(e.target.value)}
                placeholder="Paste modified text here..."
                className="w-full resize-y rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 font-mono text-sm leading-relaxed text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100"
              />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/70 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-[#F8FAFC] px-5 py-3.5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-sm font-semibold text-[#0F172A] dark:text-white">
              Line-by-Line Comparison
            </h2>
            <div className="flex items-center gap-4 font-mono text-xs tabular-nums">
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                +{diff.addedCount} added
              </span>
              <span className="font-semibold text-red-600 dark:text-red-400">
                −{diff.removedCount} removed
              </span>
              <span className="text-[#64748B] dark:text-slate-400">
                {diff.unchangedCount} unchanged
              </span>
            </div>
          </div>

          {!hasContent ? (
            <div className="p-10 text-center text-sm text-[#64748B] dark:text-slate-400">
              Enter or paste text into both boxes above to view added and removed lines.
            </div>
          ) : visibleLines.length === 0 ? (
            <div className="p-10 text-center text-sm text-emerald-700 dark:text-emerald-400">
              No differences found between the two texts under the current matching options.
            </div>
          ) : (
            <div className="max-h-[460px] overflow-auto font-mono text-xs sm:text-sm">
              {visibleLines.map((line, idx) => {
                const rowClasses =
                  line.type === 'added'
                    ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                    : line.type === 'removed'
                      ? 'bg-red-50 text-red-900 dark:bg-red-950/40 dark:text-red-200'
                      : 'text-[#0F172A] dark:text-slate-300';
                const marker = line.type === 'added' ? '+' : line.type === 'removed' ? '−' : ' ';

                return (
                  <div
                    key={`${idx}-${line.type}`}
                    className={`flex items-stretch border-b border-slate-100 last:border-b-0 dark:border-slate-800/70 ${rowClasses}`}
                  >
                    <span className="w-11 shrink-0 select-none border-r border-slate-200/70 px-2 py-1.5 text-right text-[11px] text-[#64748B] tabular-nums dark:border-slate-800 dark:text-slate-500">
                      {line.oldLineNumber ?? ''}
                    </span>
                    <span className="w-11 shrink-0 select-none border-r border-slate-200/70 px-2 py-1.5 text-right text-[11px] text-[#64748B] tabular-nums dark:border-slate-800 dark:text-slate-500">
                      {line.newLineNumber ?? ''}
                    </span>
                    <span className="w-7 shrink-0 select-none py-1.5 text-center font-bold">
                      {marker}
                    </span>
                    <pre className="flex-1 whitespace-pre-wrap break-words py-1.5 pr-4 font-mono">
                      {line.text === '' ? ' ' : line.text}
                    </pre>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  );
}
