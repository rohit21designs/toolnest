import { Check, Copy, FileText, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ToolLayout } from '../../components/ToolLayout';
import { getToolByPath } from '../../config/tools';
import { analyzeText } from '../../utils/textTools';

const SAMPLE_TEXT = `ToolNest helps writers, students, and developers complete everyday digital tasks right inside their browser.

Whether you are polishing an essay, checking headline length, or preparing web copy, live word and character counts keep your writing clear and focused.`;

export default function WordCounterPage() {
  const tool = getToolByPath('/tools/word-counter')!;
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => analyzeText(text), [text]);

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for restricted clipboard permissions
      const textarea = document.getElementById('word-counter-input') as HTMLTextAreaElement | null;
      if (textarea) {
        textarea.select();
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    }
  };

  const handleClear = () => {
    setText('');
    setCopied(false);
  };

  const statItems = [
    { label: 'Words', value: stats.words.toLocaleString('en-US') },
    { label: 'Characters', value: stats.characters.toLocaleString('en-US') },
    { label: 'Characters (no spaces)', value: stats.charactersNoSpaces.toLocaleString('en-US') },
    { label: 'Sentences', value: stats.sentences.toLocaleString('en-US') },
    { label: 'Paragraphs', value: stats.paragraphs.toLocaleString('en-US') },
    { label: 'Reading Time', value: stats.readingTimeLabel },
  ];

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {statItems.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70"
            >
              <div className="font-mono text-2xl font-bold tracking-tight text-[#0F172A] tabular-nums dark:text-white">
                {item.value}
              </div>
              <div className="mt-1 text-xs font-medium text-[#64748B] dark:text-slate-400">
                {item.label}
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900/70">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <label
              htmlFor="word-counter-input"
              className="text-sm font-semibold text-[#0F172A] dark:text-white"
            >
              Enter or paste your text
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setText(SAMPLE_TEXT)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#0F172A] transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                Load Sample
              </button>

              <button
                type="button"
                onClick={handleCopy}
                disabled={!text}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] whitespace-nowrap shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Copied Text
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
                onClick={handleClear}
                disabled={!text}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-[#64748B] transition-colors hover:bg-slate-50 hover:text-[#0F172A] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Clear Text
              </button>
            </div>
          </div>

          <textarea
            id="word-counter-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Start typing or paste your article, essay, or notes here..."
            rows={11}
            className="w-full resize-y rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-base leading-relaxed text-[#0F172A] placeholder:text-[#64748B]/70 focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-950"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B] dark:text-slate-400">
            <span>Reading time is estimated at 200 words/min · Speaking time: {stats.speakingTimeLabel}</span>
            <span className="font-mono tabular-nums">
              {stats.words} words · {stats.characters} chars
            </span>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
