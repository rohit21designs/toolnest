import { Cake, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ToolLayout } from '../../components/ToolLayout';
import { getToolByPath } from '../../config/tools';
import { calculateAgeDetails, getTodayYmd } from '../../utils/calculators';

export default function AgeCalculatorPage() {
  const tool = getToolByPath('/tools/age-calculator')!;
  const today = useMemo(() => getTodayYmd(), []);
  const [dob, setDob] = useState<string>('1996-05-15');
  const [targetDate, setTargetDate] = useState<string>(today);

  const age = useMemo(() => calculateAgeDetails(dob, targetDate), [dob, targetDate]);

  const handleReset = () => {
    setDob('');
    setTargetDate(today);
  };

  return (
    <ToolLayout tool={tool}>
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900/70">
          <div>
            <label
              htmlFor="age-dob-input"
              className="mb-1.5 block text-sm font-medium text-[#0F172A] dark:text-slate-200"
            >
              Date of Birth
            </label>
            <input
              id="age-dob-input"
              type="date"
              max={targetDate || today}
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 font-mono text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="age-target-input"
                className="text-sm font-medium text-[#0F172A] dark:text-slate-200"
              >
                Calculate Age as of Date
              </label>
              <button
                type="button"
                onClick={() => setTargetDate(today)}
                className="text-xs font-medium text-[#2563EB] hover:underline dark:text-blue-400"
              >
                Set to Today
              </button>
            </div>
            <input
              id="age-target-input"
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 font-mono text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                setDob('2000-02-29');
                setTargetDate(today);
              }}
              className="inline-flex min-h-[40px] items-center rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 text-xs font-medium text-[#0F172A] transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Test Leap Day (Feb 29, 2000)
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-[#64748B] transition-colors hover:bg-slate-50 hover:text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900/50">
          {!age.isValid ? (
            <div className="flex h-full min-h-[220px] flex-col items-center justify-center text-center">
              <p
                role={dob ? 'alert' : undefined}
                className="text-sm font-medium text-red-600 dark:text-red-400"
              >
                {age.error}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <div className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                  Exact Age
                </div>
                <div className="mt-2 grid grid-cols-3 gap-3">
                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
                    <div className="font-mono text-3xl font-bold text-[#2563EB] tabular-nums sm:text-4xl dark:text-blue-400">
                      {age.years}
                    </div>
                    <div className="mt-1 text-xs font-medium text-[#64748B] dark:text-slate-400">
                      {age.years === 1 ? 'Year' : 'Years'}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
                    <div className="font-mono text-3xl font-bold text-[#0F172A] tabular-nums sm:text-4xl dark:text-white">
                      {age.months}
                    </div>
                    <div className="mt-1 text-xs font-medium text-[#64748B] dark:text-slate-400">
                      {age.months === 1 ? 'Month' : 'Months'}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
                    <div className="font-mono text-3xl font-bold text-[#0F172A] tabular-nums sm:text-4xl dark:text-white">
                      {age.days}
                    </div>
                    <div className="mt-1 text-xs font-medium text-[#64748B] dark:text-slate-400">
                      {age.days === 1 ? 'Day' : 'Days'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-950">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-purple-100 text-[#7C3AED] dark:bg-purple-950 dark:text-purple-300">
                    <Cake className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-[#0F172A] dark:text-white">
                      {age.isBirthdayToday
                        ? 'Happy Birthday! Today is the birthday.'
                        : 'Days Until Next Birthday'}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400">
                      Next birthday: {age.nextBirthdayLabel}
                    </div>
                  </div>
                </div>
                <div className="font-mono text-2xl font-bold text-[#7C3AED] tabular-nums dark:text-purple-400">
                  {age.daysUntilNextBirthday} {age.daysUntilNextBirthday === 1 ? 'day' : 'days'}
                </div>
              </div>

              {age.leapDayNote && (
                <p className="rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs leading-relaxed text-[#0F172A] dark:border-blue-900/60 dark:bg-blue-950/30 dark:text-blue-200">
                  {age.leapDayNote}
                </p>
              )}

              <div className="grid grid-cols-2 gap-3 border-t border-slate-200 pt-4 sm:grid-cols-4 dark:border-slate-800">
                <div>
                  <div className="text-[11px] text-[#64748B] dark:text-slate-400">Born On</div>
                  <div className="mt-0.5 text-sm font-semibold text-[#0F172A] dark:text-white">
                    {age.bornDayOfWeek}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#64748B] dark:text-slate-400">Total Months</div>
                  <div className="mt-0.5 font-mono text-sm font-semibold text-[#0F172A] tabular-nums dark:text-white">
                    {age.totalMonths.toLocaleString('en-US')}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#64748B] dark:text-slate-400">Total Weeks</div>
                  <div className="mt-0.5 font-mono text-sm font-semibold text-[#0F172A] tabular-nums dark:text-white">
                    {age.totalWeeks.toLocaleString('en-US')}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#64748B] dark:text-slate-400">Total Days</div>
                  <div className="mt-0.5 font-mono text-sm font-semibold text-[#0F172A] tabular-nums dark:text-white">
                    {age.totalDays.toLocaleString('en-US')}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  );
}
