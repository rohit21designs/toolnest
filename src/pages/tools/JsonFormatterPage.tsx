import { AlertCircle, Check, CheckCircle2, Copy, Download, FileCode2, Minimize2, RotateCcw, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ToolLayout } from '../../components/ToolLayout';
import { getToolByPath } from '../../config/tools';
import { formatAndValidateJson } from '../../utils/developerTextTools';
import { formatFileSize } from '../../utils/imageTools';

const SAMPLE_JSON = `{
  "product": "ToolNest",
  "version": 2,
  "free": true,
  "categories": ["PDF Tools", "Image Tools", "Text Tools", "Calculators", "Developer Tools"],
  "privacy": {
    "serverUpload": false,
    "processing": "browser"
  }
}`;

export default function JsonFormatterPage() {
  const tool = getToolByPath('/tools/json-formatter')!;
  const [input, setInput] = useState('');
  const [indent, setIndent] = useState<'2' | '4' | 'tab'>('2');
  const [sortKeys, setSortKeys] = useState(false);
  const [viewMode, setViewMode] = useState<'formatted' | 'minified'>('formatted');
  const [copied, setCopied] = useState(false);

  const validation = useMemo(
    () => formatAndValidateJson(input, indent, sortKeys),
    [input, indent, sortKeys]
  );

  const displayedOutput = validation.isValid
    ? viewMode === 'minified'
      ? validation.minified
      : validation.formatted
    : '';

  const applyFormatToInput = (mode: 'formatted' | 'minified') => {
    setViewMode(mode);
    if (validation.isValid) {
      setInput(mode === 'minified' ? validation.minified : validation.formatted);
    }
  };

  const handleCopy = async () => {
    if (!displayedOutput) return;
    try {
      await navigator.clipboard.writeText(displayedOutput);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard error
    }
  };

  const handleDownload = () => {
    if (!displayedOutput) return;
    const blob = new Blob([displayedOutput], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = viewMode === 'minified' ? 'data.min.json' : 'data.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900/70">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => applyFormatToInput('formatted')}
                disabled={!input.trim()}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors disabled:opacity-45 ${
                  viewMode === 'formatted'
                    ? 'bg-[#2563EB] text-white'
                    : 'border border-slate-200 bg-[#F8FAFC] text-[#0F172A] hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Format JSON
              </button>

              <button
                type="button"
                onClick={() => applyFormatToInput('minified')}
                disabled={!input.trim()}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors disabled:opacity-45 ${
                  viewMode === 'minified'
                    ? 'bg-[#2563EB] text-white'
                    : 'border border-slate-200 bg-[#F8FAFC] text-[#0F172A] hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                Minify JSON
              </button>

              <select
                aria-label="Indentation size"
                value={indent}
                onChange={(e) => setIndent(e.target.value as '2' | '4' | 'tab')}
                className="min-h-[40px] rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#0F172A] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              >
                <option value="2">2 Spaces</option>
                <option value="4">4 Spaces</option>
                <option value="tab">Tab</option>
              </select>

              <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#0F172A] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={sortKeys}
                  onChange={(e) => setSortKeys(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#2563EB]"
                />
                Sort keys
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setInput(SAMPLE_JSON)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#0F172A] hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
                Sample JSON
              </button>
              <button
                type="button"
                onClick={handleCopy}
                disabled={!displayedOutput}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white hover:bg-purple-700 disabled:opacity-45"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy Output
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                disabled={!displayedOutput}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#0F172A] hover:bg-slate-100 disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                .json
              </button>
              <button
                type="button"
                onClick={() => {
                  setInput('');
                  setCopied(false);
                }}
                disabled={!input}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-[#64748B] hover:bg-slate-50 hover:text-[#0F172A] disabled:opacity-45 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Clear
              </button>
            </div>
          </div>

          {!validation.isEmpty && (
            <div
              role={validation.isValid ? 'status' : 'alert'}
              className={`mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3 text-sm ${
                validation.isValid
                  ? 'border-emerald-200 bg-emerald-50/80 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200'
                  : 'border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300'
              }`}
            >
              {validation.isValid ? (
                <>
                  <div className="flex items-center gap-2 font-medium">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Valid JSON
                  </div>
                  {validation.stats && (
                    <span className="font-mono text-xs tabular-nums">
                      {validation.stats.rootType} ({validation.stats.topLevelCount}{' '}
                      {validation.stats.rootType === 'Array' ? 'items' : 'keys'}) · Minified:{' '}
                      {formatFileSize(validation.stats.byteSize)}
                    </span>
                  )}
                </>
              ) : (
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <div>
                    <span className="font-semibold">Invalid JSON: </span>
                    <span className="font-mono text-xs sm:text-sm">{validation.errorMessage}</span>
                    {validation.errorLine !== undefined && (
                      <span className="ml-2 font-mono text-xs font-semibold">
                        (Line {validation.errorLine}, Column {validation.errorColumn})
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="grid gap-5 lg:grid-cols-2">
            <div>
              <label
                htmlFor="json-input"
                className="mb-2 block text-sm font-semibold text-[#0F172A] dark:text-white"
              >
                Input JSON
              </label>
              <textarea
                id="json-input"
                rows={15}
                spellCheck={false}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder='Paste raw JSON here, e.g. {"hello": "world"}'
                className="w-full resize-y rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 font-mono text-xs sm:text-sm leading-relaxed text-[#0F172A] placeholder:text-[#64748B] caret-[#2563EB] selection:bg-blue-200 selection:text-[#0F172A] transition-colors hover:border-slate-300 hover:bg-white focus:border-[#2563EB] focus:bg-white focus:text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus-visible:border-[#2563EB] focus-visible:bg-white focus-visible:text-[#0F172A] focus-visible:ring-2 focus-visible:ring-[#2563EB]/25 active:bg-white active:text-[#0F172A] disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-[#64748B] disabled:opacity-70 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-400 dark:caret-blue-400 dark:selection:bg-blue-500/40 dark:selection:text-white dark:hover:border-slate-600 dark:hover:bg-slate-950 dark:focus:border-blue-500 dark:focus:bg-slate-950 dark:focus:text-slate-100 dark:focus:ring-blue-500/25 dark:focus-visible:border-blue-500 dark:focus-visible:bg-slate-950 dark:focus-visible:text-slate-100 dark:focus-visible:ring-blue-500/30 dark:active:bg-slate-950 dark:active:text-slate-100 dark:disabled:bg-slate-900 dark:disabled:text-slate-500"
              />
            </div>

            <div>
              <label
                htmlFor="json-output"
                className="mb-2 block text-sm font-semibold text-[#0F172A] dark:text-white"
              >
                {viewMode === 'minified' ? 'Minified Output' : 'Formatted Output'}
              </label>
              <textarea
                id="json-output"
                rows={15}
                readOnly
                spellCheck={false}
                value={displayedOutput}
                placeholder="Validated and formatted JSON output will appear here..."
                className="w-full resize-y rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 font-mono text-xs sm:text-sm leading-relaxed text-[#0F172A] placeholder:text-[#64748B] selection:bg-blue-200 selection:text-[#0F172A] transition-colors hover:border-slate-300 focus:border-[#2563EB] focus:bg-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus-visible:border-[#2563EB] focus-visible:ring-2 focus-visible:ring-[#2563EB]/25 active:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-[#64748B] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-400 dark:selection:bg-blue-500/40 dark:selection:text-white dark:hover:border-slate-600 dark:focus:border-blue-500 dark:focus:bg-slate-950 dark:focus:text-slate-100 dark:focus:ring-blue-500/25 dark:focus-visible:border-blue-500 dark:focus-visible:bg-slate-950 dark:focus-visible:ring-blue-500/30 dark:active:bg-slate-950 dark:disabled:bg-slate-900 dark:disabled:text-slate-500"
              />
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
