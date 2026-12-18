import { Check, Copy, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ToolLayout } from '../../components/ToolLayout';
import { getToolByPath } from '../../config/tools';
import { calculatePercentage, PercentageMode } from '../../utils/calculators';

type PrimaryTab = 'of' | 'increase' | 'decrease' | 'difference';

interface TabConfig {
  id: PrimaryTab;
  label: string;
}

const TABS: TabConfig[] = [
  { id: 'of', label: '% of a Number' },
  { id: 'increase', label: '% Increase' },
  { id: 'decrease', label: '% Decrease' },
  { id: 'difference', label: '% Difference' },
];

export default function PercentageCalculatorPage() {
  const tool = getToolByPath('/tools/percentage-calculator')!;
  const [activeTab, setActiveTab] = useState<PrimaryTab>('of');
  const [increaseSubMode, setIncreaseSubMode] = useState<'increase-from' | 'increase-by'>('increase-from');
  const [decreaseSubMode, setDecreaseSubMode] = useState<'decrease-from' | 'decrease-by'>('decrease-from');

  const [valueA, setValueA] = useState<string>('25');
  const [valueB, setValueB] = useState<string>('200');
  const [copied, setCopied] = useState(false);

  const effectiveMode: PercentageMode = useMemo(() => {
    if (activeTab === 'of') return 'of';
    if (activeTab === 'increase') return increaseSubMode;
    if (activeTab === 'decrease') return decreaseSubMode;
    return 'difference';
  }, [activeTab, increaseSubMode, decreaseSubMode]);

  const fieldLabels = useMemo(() => {
    switch (effectiveMode) {
      case 'of':
        return { labelA: 'Percentage (%)', labelB: 'Of Number', placeholderA: 'e.g. 25', placeholderB: 'e.g. 200' };
      case 'increase-from':
        return { labelA: 'Original Value', labelB: 'New Value', placeholderA: 'e.g. 80', placeholderB: 'e.g. 100' };
      case 'increase-by':
        return { labelA: 'Starting Value', labelB: 'Increase By (%)', placeholderA: 'e.g. 120', placeholderB: 'e.g. 15' };
      case 'decrease-from':
        return { labelA: 'Original Value', labelB: 'New Value', placeholderA: 'e.g. 100', placeholderB: 'e.g. 75' };
      case 'decrease-by':
        return { labelA: 'Starting Value', labelB: 'Decrease By (%)', placeholderA: 'e.g. 200', placeholderB: 'e.g. 20' };
      case 'difference':
        return { labelA: 'Value A', labelB: 'Value B', placeholderA: 'e.g. 50', placeholderB: 'e.g. 70' };
    }
  }, [effectiveMode]);

  const calc = useMemo(
    () => calculatePercentage(effectiveMode, valueA, valueB),
    [effectiveMode, valueA, valueB]
  );

  const handleTabSwitch = (tab: PrimaryTab) => {
    setActiveTab(tab);
    setCopied(false);
    if (tab === 'of') {
      setValueA('25');
      setValueB('200');
    } else if (tab === 'increase') {
      setValueA('80');
      setValueB('100');
    } else if (tab === 'decrease') {
      setValueA('100');
      setValueB('75');
    } else {
      setValueA('50');
      setValueB('70');
    }
  };

  const handleReset = () => {
    setValueA('');
    setValueB('');
    setCopied(false);
  };

  const handleCopy = async () => {
    if (!calc.isValid || !calc.formattedResult) return;
    try {
      await navigator.clipboard.writeText(calc.formattedResult);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div
          role="tablist"
          aria-label="Percentage calculation modes"
          className="grid grid-cols-2 gap-2 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-1.5 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-900"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleTabSwitch(tab.id)}
                className={`min-h-[42px] rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                  active
                    ? 'bg-white text-[#2563EB] shadow-sm dark:bg-slate-800 dark:text-blue-400'
                    : 'text-[#64748B] hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900/70">
            {activeTab === 'increase' && (
              <div className="flex rounded-xl bg-[#F8FAFC] p-1 border border-slate-200 dark:border-slate-800 dark:bg-slate-950">
                <button
                  type="button"
                  onClick={() => setIncreaseSubMode('increase-from')}
                  className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                    increaseSubMode === 'increase-from'
                      ? 'bg-white text-[#0F172A] shadow-sm dark:bg-slate-800 dark:text-white'
                      : 'text-[#64748B] dark:text-slate-400'
                  }`}
                >
                  From A to B (% Change)
                </button>
                <button
                  type="button"
                  onClick={() => setIncreaseSubMode('increase-by')}
                  className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                    increaseSubMode === 'increase-by'
                      ? 'bg-white text-[#0F172A] shadow-sm dark:bg-slate-800 dark:text-white'
                      : 'text-[#64748B] dark:text-slate-400'
                  }`}
                >
                  Increase Value by %
                </button>
              </div>
            )}

            {activeTab === 'decrease' && (
              <div className="flex rounded-xl bg-[#F8FAFC] p-1 border border-slate-200 dark:border-slate-800 dark:bg-slate-950">
                <button
                  type="button"
                  onClick={() => setDecreaseSubMode('decrease-from')}
                  className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                    decreaseSubMode === 'decrease-from'
                      ? 'bg-white text-[#0F172A] shadow-sm dark:bg-slate-800 dark:text-white'
                      : 'text-[#64748B] dark:text-slate-400'
                  }`}
                >
                  From A to B (% Drop)
                </button>
                <button
                  type="button"
                  onClick={() => setDecreaseSubMode('decrease-by')}
                  className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                    decreaseSubMode === 'decrease-by'
                      ? 'bg-white text-[#0F172A] shadow-sm dark:bg-slate-800 dark:text-white'
                      : 'text-[#64748B] dark:text-slate-400'
                  }`}
                >
                  Decrease Value by %
                </button>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="pct-input-a"
                  className="mb-1.5 block text-sm font-medium text-[#0F172A] dark:text-slate-200"
                >
                  {fieldLabels.labelA}
                </label>
                <input
                  id="pct-input-a"
                  type="number"
                  step="any"
                  value={valueA}
                  placeholder={fieldLabels.placeholderA}
                  onChange={(e) => setValueA(e.target.value)}
                  className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 font-mono text-base text-[#0F172A] tabular-nums focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="pct-input-b"
                  className="mb-1.5 block text-sm font-medium text-[#0F172A] dark:text-slate-200"
                >
                  {fieldLabels.labelB}
                </label>
                <input
                  id="pct-input-b"
                  type="number"
                  step="any"
                  value={valueB}
                  placeholder={fieldLabels.placeholderB}
                  onChange={(e) => setValueB(e.target.value)}
                  className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 font-mono text-base text-[#0F172A] tabular-nums focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={handleCopy}
                disabled={!calc.isValid}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Copied Result
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy Result
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-[#64748B] transition-colors hover:bg-slate-50 hover:text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900/50">
            {!calc.isValid ? (
              <div className="flex h-full min-h-[180px] flex-col items-center justify-center text-center">
                <p
                  role={valueA && valueB ? 'alert' : undefined}
                  className="text-sm font-medium text-[#64748B] dark:text-slate-400"
                >
                  {calc.error}
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="border-b border-slate-200 pb-4 dark:border-slate-800">
                  <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                    Calculated Result
                  </div>
                  <div className="mt-1 font-mono text-4xl font-bold tracking-tight text-[#2563EB] tabular-nums dark:text-blue-400">
                    {calc.formattedResult}
                  </div>
                  <p className="mt-1.5 text-sm text-[#0F172A] dark:text-slate-200">
                    {calc.summary}
                  </p>
                </div>

                <div>
                  <h2 className="mb-3 font-display text-sm font-semibold text-[#0F172A] dark:text-white">
                    Step-by-Step Calculation
                  </h2>
                  <ol className="space-y-2.5">
                    {calc.steps.map((step, index) => (
                      <li
                        key={step}
                        className="flex items-start gap-3 text-sm text-[#0F172A] dark:text-slate-300"
                      >
                        <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-blue-100 font-mono text-xs font-semibold text-[#2563EB] dark:bg-blue-950 dark:text-blue-400">
                          {index + 1}
                        </span>
                        <span className="font-mono text-xs sm:text-sm leading-relaxed tabular-nums">
                          {step}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
