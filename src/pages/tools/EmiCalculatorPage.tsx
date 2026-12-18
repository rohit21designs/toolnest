import { RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ToolLayout } from '../../components/ToolLayout';
import { getToolByPath } from '../../config/tools';
import { calculateEmi, formatCurrencyValue } from '../../utils/financeCalculators';

export default function EmiCalculatorPage() {
  const tool = getToolByPath('/tools/emi-calculator')!;
  const [principalRaw, setPrincipalRaw] = useState('500000');
  const [annualRateRaw, setAnnualRateRaw] = useState('8.5');
  const [durationRaw, setDurationRaw] = useState('5');
  const [durationUnit, setDurationUnit] = useState<'years' | 'months'>('years');

  const emi = useMemo(
    () =>
      calculateEmi({
        principalRaw,
        annualRateRaw,
        durationRaw,
        durationUnit,
      }),
    [principalRaw, annualRateRaw, durationRaw, durationUnit]
  );

  const principalSharePct =
    emi.isValid && emi.totalRepayment > 0
      ? (emi.principalAmount / emi.totalRepayment) * 100
      : 0;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900/70">
            <div>
              <label
                htmlFor="emi-principal"
                className="mb-1.5 block text-sm font-medium text-[#0F172A] dark:text-slate-200"
              >
                Loan Amount
              </label>
              <input
                id="emi-principal"
                type="number"
                min={1}
                step="any"
                value={principalRaw}
                onChange={(e) => setPrincipalRaw(e.target.value)}
                placeholder="e.g. 500000"
                className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 font-mono text-base text-[#0F172A] tabular-nums focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="emi-rate"
                className="mb-1.5 block text-sm font-medium text-[#0F172A] dark:text-slate-200"
              >
                Annual Interest Rate (%)
              </label>
              <input
                id="emi-rate"
                type="number"
                min={0}
                max={100}
                step="0.05"
                value={annualRateRaw}
                onChange={(e) => setAnnualRateRaw(e.target.value)}
                placeholder="e.g. 8.5"
                className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 font-mono text-base text-[#0F172A] tabular-nums focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="emi-duration"
                  className="text-sm font-medium text-[#0F172A] dark:text-slate-200"
                >
                  Loan Duration
                </label>
                <div className="inline-flex rounded-lg border border-slate-200 bg-[#F8FAFC] p-0.5 dark:border-slate-700 dark:bg-slate-950">
                  <button
                    type="button"
                    onClick={() => setDurationUnit('years')}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                      durationUnit === 'years'
                        ? 'bg-[#2563EB] text-white'
                        : 'text-[#64748B] dark:text-slate-400'
                    }`}
                  >
                    Years
                  </button>
                  <button
                    type="button"
                    onClick={() => setDurationUnit('months')}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                      durationUnit === 'months'
                        ? 'bg-[#2563EB] text-white'
                        : 'text-[#64748B] dark:text-slate-400'
                    }`}
                  >
                    Months
                  </button>
                </div>
              </div>
              <input
                id="emi-duration"
                type="number"
                min={1}
                step={1}
                value={durationRaw}
                onChange={(e) => setDurationRaw(e.target.value)}
                placeholder={durationUnit === 'years' ? 'e.g. 5' : 'e.g. 60'}
                className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 font-mono text-base text-[#0F172A] tabular-nums focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                setPrincipalRaw('');
                setAnnualRateRaw('');
                setDurationRaw('');
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-[#64748B] hover:bg-slate-50 hover:text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900/50">
            {!emi.isValid ? (
              <div className="flex h-full min-h-[220px] items-center justify-center text-center">
                <p
                  role={principalRaw || annualRateRaw || durationRaw ? 'alert' : undefined}
                  className="text-sm font-medium text-red-600 dark:text-red-400"
                >
                  {emi.error}
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="border-b border-slate-200 pb-5 dark:border-slate-800">
                  <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                    Monthly EMI ({emi.totalMonths} monthly payments)
                  </div>
                  <div className="mt-1 font-mono text-4xl font-bold tracking-tight text-[#2563EB] tabular-nums dark:text-blue-400">
                    {formatCurrencyValue(emi.monthlyEmi)}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
                    <div className="text-xs text-[#64748B] dark:text-slate-400">Loan Principal</div>
                    <div className="mt-1 font-mono text-lg font-bold text-[#0F172A] tabular-nums dark:text-white">
                      {formatCurrencyValue(emi.principalAmount)}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
                    <div className="text-xs text-[#64748B] dark:text-slate-400">Total Interest</div>
                    <div className="mt-1 font-mono text-lg font-bold text-[#7C3AED] tabular-nums dark:text-purple-400">
                      {formatCurrencyValue(emi.totalInterest)}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
                    <div className="text-xs text-[#64748B] dark:text-slate-400">Total Repayment</div>
                    <div className="mt-1 font-mono text-lg font-bold text-[#0F172A] tabular-nums dark:text-white">
                      {formatCurrencyValue(emi.totalRepayment)}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex justify-between text-xs text-[#64748B] dark:text-slate-400">
                    <span className="font-mono tabular-nums">
                      Principal ({principalSharePct.toFixed(1)}%)
                    </span>
                    <span className="font-mono tabular-nums">
                      Interest ({(100 - principalSharePct).toFixed(1)}%)
                    </span>
                  </div>
                  <div className="flex h-3 w-full overflow-hidden rounded-full bg-purple-200 dark:bg-purple-950">
                    <div
                      className="bg-[#2563EB] transition-all"
                      style={{ width: `${principalSharePct}%` }}
                    />
                    <div
                      className="bg-[#7C3AED] transition-all"
                      style={{ width: `${100 - principalSharePct}%` }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {emi.isValid && emi.schedule.length > 0 && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/70">
            <div className="border-b border-slate-200 bg-[#F8FAFC] px-5 py-4 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-display text-base font-semibold text-[#0F172A] dark:text-white">
                Monthly Amortization Schedule ({emi.totalMonths} months)
              </h2>
            </div>

            <div className="max-h-[440px] overflow-auto">
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                <thead className="sticky top-0 bg-[#F8FAFC] text-[#64748B] shadow-xs dark:bg-slate-900 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Month</th>
                    <th className="px-4 py-3 text-right font-semibold">Opening Balance</th>
                    <th className="px-4 py-3 text-right font-semibold">EMI</th>
                    <th className="px-4 py-3 text-right font-semibold">Principal</th>
                    <th className="px-4 py-3 text-right font-semibold">Interest</th>
                    <th className="px-4 py-3 text-right font-semibold">Ending Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono tabular-nums dark:divide-slate-800">
                  {emi.schedule.map((row) => (
                    <tr
                      key={row.month}
                      className="hover:bg-[#F8FAFC] dark:hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-2.5 text-[#0F172A] dark:text-slate-200">{row.month}</td>
                      <td className="px-4 py-2.5 text-right text-[#64748B] dark:text-slate-400">
                        {formatCurrencyValue(row.beginningBalance)}
                      </td>
                      <td className="px-4 py-2.5 text-right font-medium text-[#0F172A] dark:text-white">
                        {formatCurrencyValue(row.emi)}
                      </td>
                      <td className="px-4 py-2.5 text-right text-[#2563EB] dark:text-blue-400">
                        {formatCurrencyValue(row.principalPaid)}
                      </td>
                      <td className="px-4 py-2.5 text-right text-[#7C3AED] dark:text-purple-400">
                        {formatCurrencyValue(row.interestPaid)}
                      </td>
                      <td className="px-4 py-2.5 text-right text-[#0F172A] dark:text-slate-200">
                        {formatCurrencyValue(row.endingBalance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
