import { Check, Copy, Download, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ToolLayout } from '../../components/ToolLayout';
import { getToolByPath } from '../../config/tools';
import { analyzeText, CaseMode, convertCase } from '../../utils/textTools';

const CASE_ACTIONS: { mode: CaseMode; label: string; example: string }[] = [
  { mode: 'uppercase', label: 'UPPERCASE', example: 'HELLO WORLD' },
  { mode: 'lowercase', label: 'lowercase', example: 'hello world' },
  { mode: 'title', label: 'Title Case', example: 'Hello World' },
  { mode: 'sentence', label: 'Sentence case', example: 'Hello world' },
];

export default function CaseConverterPage() {
  const tool = getToolByPath('/tools/case-converter')!;
  const [text, setText] = useState('');
  const [activeMode, setActiveMode] = useState<CaseMode | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stats = useMemo(() => analyzeText(text), [text]);

  const handleConvert = (mode: CaseMode) => {
    if (!text.trim()) {
      setError('Please enter or paste some text before converting.');
      return;
    }
    setError(null);
    setText((prev) => convertCase(prev, mode));
    setActiveMode(mode);
  };

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.getElementById('case-converter-input') as HTMLTextAreaElement | null;
      if (textarea) {
        textarea.select();
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    }
  };

  const handleDownloadTxt = () => {
    if (!text) return;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'converted-text.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    setText('');
    setActiveMode(null);
    setCopied(false);
    setError(null);
  };

  return (
    <ToolLayout tool={tool}>
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <label
              htmlFor="case-converter-input"
              className="text-sm font-semibold text-[#0F172A] dark:text-white"
            >
              Input &amp; Converted Text
            </label>
            <p className="text-xs text-[#64748B] dark:text-slate-400">
              Select any case option below to convert your text immediately.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              disabled={!text}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy Text
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadTxt}
              disabled={!text}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 text-xs font-medium text-[#0F172A] transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download .txt
            </button>

            <button
              type="button"
              onClick={handleClear}
              disabled={!text && !error}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-[#64748B] transition-colors hover:bg-slate-50 hover:text-[#0F172A] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Clear Input
            </button>
          </div>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {CASE_ACTIONS.map((item) => {
            const isSelected = activeMode === item.mode;
            return (
              <button
                key={item.mode}
                type="button"
                onClick={() => handleConvert(item.mode)}
                className={`flex min-h-[48px] flex-col items-start justify-center rounded-xl border px-3.5 py-2.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                  isSelected
                    ? 'border-[#2563EB] bg-blue-50/70 text-[#2563EB] dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-300'
                    : 'border-slate-200 bg-[#F8FAFC] text-[#0F172A] hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <span className="text-sm font-semibold whitespace-nowrap">{item.label}</span>
                <span className="text-[11px] text-[#64748B] dark:text-slate-400">{item.example}</span>
              </button>
            );
          })}
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          >
            {error}
          </div>
        )}

        <textarea
          id="case-converter-input"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError(null);
          }}
          placeholder="Paste or type text here to convert to UPPERCASE, lowercase, Title Case, or Sentence case..."
          rows={10}
          className="w-full resize-y rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-base leading-relaxed text-[#0F172A] placeholder:text-[#64748B]/70 focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-950"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B] dark:text-slate-400">
          <span>
            Title Case keeps minor words (like &ldquo;and&rdquo;, &ldquo;of&rdquo;, &ldquo;the&rdquo;) lowercase unless first or last.
          </span>
          <span className="font-mono tabular-nums">
            {stats.words} words · {stats.characters} characters
          </span>
        </div>
      </div>
    </ToolLayout>
  );
}
