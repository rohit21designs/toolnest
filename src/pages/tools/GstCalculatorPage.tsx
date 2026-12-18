import { Check, Copy, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ToolLayout } from '../../components/ToolLayout';
import { getToolByPath } from '../../config/tools';
import {
  calculateGst,
  formatCurrencyValue,
  GstMode,
  GstTaxType,
} from '../../utils/financeCalculators';

const GST_RATES = [0, 5, 12, 18, 28];

export default function GstCalculatorPage() {
  const tool = getToolByPath('/tools/gst-calculator')!;
  const [amountRaw, setAmountRaw] = useState('1000');
  const [ratePercent, setRatePercent] = useState(18);
  const [mode, setMode] = useState<GstMode>('exclusive');
  const [taxType, setTaxType] = useState<GstTaxType>('intra');
  const [copied, setCopied] = useState(false);

  const gst = useMemo(
    () =>
      calculateGst({
        amountRaw,
        ratePercent,
        mode,
        taxType,
      }),
    [amountRaw, ratePercent, mode, taxType]
  );

  const handleCopy = async () => {
    if (!gst.isValid) return;
    const summary =
      taxType === 'intra'
        ? `Net: ${formatCurrencyValue(gst.netAmount)}, CGST: ${formatCurrencyValue(gst.cgstAmount)}, SGST: ${formatCurrencyValue(gst.sgstAmount)}, Total: ${formatCurrencyValue(gst.totalAmount)}`
        : `Net: ${formatCurrencyValue(gst.netAmount)}, IGST: ${formatCurrencyValue(gst.igstAmount)}, Total: ${formatCurrencyValue(gst.totalAmount)}`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <ToolLayout tool={tool}>
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900/70">
          <div>
            <span className="mb-2 block text-sm font-medium text-[#0F172A] dark:text-slate-200">
              Calculation Mode
            </span>
            <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] p-1 dark:border-slate-800 dark:bg-slate-950">
              <button
                type="button"
                onClick={() => setMode('exclusive')}
                className={`min-h-[40px] rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  mode === 'exclusive'
                    ? 'bg-white text-[#2563EB] shadow-xs dark:bg-slate-800 dark:text-blue-400'
                    : 'text-[#64748B] dark:text-slate-400'
                }`}
              >
                GST Exclusive (Add GST)
              </button>
              <button
                type="button"
                onClick={() => setMode('inclusive')}
                className={`min-h-[40px] rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  mode === 'inclusive'
                    ? 'bg-white text-[#2563EB] shadow-xs dark:bg-slate-800 dark:text-blue-400'
                    : 'text-[#64748B] dark:text-slate-400'
                }`}
              >
                GST Inclusive (Remove GST)
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="gst-amount-input"
              className="mb-1.5 block text-sm font-medium text-[#0F172A] dark:text-slate-200"
            >
              {mode === 'exclusive' ? 'Original (Net) Amount' : 'Total (GST-Inclusive) Amount'}
            </label>
            <input
              id="gst-amount-input"
              type="number"
              min={0}
              step="any"
              value={amountRaw}
              onChange={(e) => setAmountRaw(e.target.value)}
              placeholder="e.g. 1000"
              className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 font-mono text-base text-[#0F172A] tabular-nums focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <span className="mb-2 block text-sm font-medium text-[#0F172A] dark:text-slate-200">
              GST Rate Slab
            </span>
            <div className="grid grid-cols-5 gap-2">
              {GST_RATES.map((rate) => {
                const active = ratePercent === rate;
                return (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setRatePercent(rate)}
                    className={`min-h-[42px] rounded-xl border font-mono text-sm font-semibold tabular-nums transition-colors ${
                      active
                        ? 'border-[#2563EB] bg-[#2563EB] text-white'
                        : 'border-slate-200 bg-[#F8FAFC] text-[#0F172A] hover:border-[#2563EB]/40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {rate}%
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="mb-2 block text-sm font-medium text-[#0F172A] dark:text-slate-200">
              Supply Type
            </span>
            <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] p-1 dark:border-slate-800 dark:bg-slate-950">
              <button
                type="button"
                onClick={() => setTaxType('intra')}
                className={`min-h-[40px] rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  taxType === 'intra'
                    ? 'bg-white text-[#2563EB] shadow-xs dark:bg-slate-800 dark:text-blue-400'
                    : 'text-[#64748B] dark:text-slate-400'
                }`}
              >
                Intra-State (CGST + SGST)
              </button>
              <button
                type="button"
                onClick={() => setTaxType('inter')}
                className={`min-h-[40px] rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  taxType === 'inter'
                    ? 'bg-white text-[#2563EB] shadow-xs dark:bg-slate-800 dark:text-blue-400'
                    : 'text-[#64748B] dark:text-slate-400'
                }`}
              >
                Inter-State (IGST)
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={handleCopy}
              disabled={!gst.isValid}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-45"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Copied Breakdown
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy Summary
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setAmountRaw('');
                setRatePercent(18);
                setCopied(false);
              }}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-[#64748B] hover:bg-slate-50 hover:text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900/50">
          {!gst.isValid ? (
            <div className="flex h-full min-h-[220px] items-center justify-center text-center">
              <p
                role={amountRaw ? 'alert' : undefined}
                className="text-sm font-medium text-red-600 dark:text-red-400"
              >
                {gst.error}
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
                  <div className="text-xs text-[#64748B] dark:text-slate-400">Net (Base) Amount</div>
                  <div className="mt-1 font-mono text-2xl font-bold text-[#0F172A] tabular-nums dark:text-white">
                    {formatCurrencyValue(gst.netAmount)}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
                  <div className="text-xs text-[#64748B] dark:text-slate-400">
                    Total Amount (Incl. GST)
                  </div>
                  <div className="mt-1 font-mono text-2xl font-bold text-[#2563EB] tabular-nums dark:text-blue-400">
                    {formatCurrencyValue(gst.totalAmount)}
                  </div>
                </div>
              </div>

              {taxType === 'intra' ? (
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-950">
                    <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                      Total GST ({ratePercent}%)
                    </div>
                    <div className="mt-0.5 font-mono text-base font-bold text-[#7C3AED] tabular-nums dark:text-purple-400">
                      {formatCurrencyValue(gst.gstAmount)}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-950">
                    <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                      CGST ({ratePercent / 2}%)
                    </div>
                    <div className="mt-0.5 font-mono text-base font-bold text-[#0F172A] tabular-nums dark:text-white">
                      {formatCurrencyValue(gst.cgstAmount)}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-950">
                    <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                      SGST ({ratePercent / 2}%)
                    </div>
                    <div className="mt-0.5 font-mono text-base font-bold text-[#0F172A] tabular-nums dark:text-white">
                      {formatCurrencyValue(gst.sgstAmount)}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
                  <div className="text-xs text-[#64748B] dark:text-slate-400">
                    IGST ({ratePercent}% Inter-State)
                  </div>
                  <div className="mt-1 font-mono text-xl font-bold text-[#7C3AED] tabular-nums dark:text-purple-400">
                    {formatCurrencyValue(gst.igstAmount)}
                  </div>
                </div>
              )}

              <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
                <h2 className="mb-3 font-display text-sm font-semibold text-[#0F172A] dark:text-white">
                  Calculation Explanation
                </h2>
                <ol className="space-y-2">
                  {gst.steps.map((step, i) => (
                    <li
                      key={step}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-[#0F172A] dark:text-slate-300"
                    >
                      <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-blue-100 font-mono text-xs font-semibold text-[#2563EB] dark:bg-blue-950 dark:text-blue-400">
                        {i + 1}
                      </span>
                      <span className="font-mono leading-relaxed tabular-nums">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  );
}
