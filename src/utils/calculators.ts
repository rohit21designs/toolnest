export type PercentageMode =
  | 'of'
  | 'increase-from'
  | 'increase-by'
  | 'decrease-from'
  | 'decrease-by'
  | 'difference';

export interface PercentageCalculationResult {
  isValid: boolean;
  error?: string;
  numericResult?: number;
  formattedResult?: string;
  summary?: string;
  steps: string[];
}

function formatNum(value: number): string {
  if (!Number.isFinite(value)) return '0';
  const rounded = Math.round(value * 1000000) / 1000000;
  return rounded.toLocaleString('en-US', { maximumFractionDigits: 4 });
}

export function calculatePercentage(
  mode: PercentageMode,
  rawA: string,
  rawB: string
): PercentageCalculationResult {
  if (rawA.trim() === '' || rawB.trim() === '') {
    return {
      isValid: false,
      error: 'Enter both numbers to calculate the result and steps.',
      steps: [],
    };
  }

  const a = Number(rawA);
  const b = Number(rawB);

  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    return {
      isValid: false,
      error: 'Please enter valid numeric values.',
      steps: [],
    };
  }

  switch (mode) {
    case 'of': {
      const decimal = a / 100;
      const result = decimal * b;
      return {
        isValid: true,
        numericResult: result,
        formattedResult: formatNum(result),
        summary: `${formatNum(a)}% of ${formatNum(b)} = ${formatNum(result)}`,
        steps: [
          `Formula: (Percentage ÷ 100) × Number`,
          `Convert percentage to decimal: ${formatNum(a)} ÷ 100 = ${formatNum(decimal)}`,
          `Multiply by ${formatNum(b)}: ${formatNum(decimal)} × ${formatNum(b)} = ${formatNum(result)}`,
        ],
      };
    }

    case 'increase-from': {
      if (a === 0) {
        return {
          isValid: false,
          error: 'Original value cannot be 0 when calculating percentage increase from A to B.',
          steps: [],
        };
      }
      const diff = b - a;
      const ratio = diff / Math.abs(a);
      const pct = ratio * 100;
      return {
        isValid: true,
        numericResult: pct,
        formattedResult: `${formatNum(pct)}%`,
        summary: `Change from ${formatNum(a)} to ${formatNum(b)} is ${pct >= 0 ? '+' : ''}${formatNum(pct)}%`,
        steps: [
          `Formula: ((New Value − Original Value) ÷ |Original Value|) × 100`,
          `Find the difference: ${formatNum(b)} − ${formatNum(a)} = ${formatNum(diff)}`,
          `Divide by |${formatNum(a)}|: ${formatNum(diff)} ÷ ${formatNum(Math.abs(a))} = ${formatNum(ratio)}`,
          `Multiply by 100: ${formatNum(ratio)} × 100 = ${formatNum(pct)}%`,
        ],
      };
    }

    case 'increase-by': {
      const increaseAmount = (a * b) / 100;
      const result = a + increaseAmount;
      return {
        isValid: true,
        numericResult: result,
        formattedResult: formatNum(result),
        summary: `${formatNum(a)} increased by ${formatNum(b)}% = ${formatNum(result)}`,
        steps: [
          `Formula: Original Value + (Original Value × Percentage ÷ 100)`,
          `Calculate increase amount: ${formatNum(a)} × (${formatNum(b)} ÷ 100) = ${formatNum(increaseAmount)}`,
          `Add to original value: ${formatNum(a)} + ${formatNum(increaseAmount)} = ${formatNum(result)}`,
        ],
      };
    }

    case 'decrease-from': {
      if (a === 0) {
        return {
          isValid: false,
          error: 'Original value cannot be 0 when calculating percentage decrease from A to B.',
          steps: [],
        };
      }
      const diff = a - b;
      const ratio = diff / Math.abs(a);
      const pct = ratio * 100;
      return {
        isValid: true,
        numericResult: pct,
        formattedResult: `${formatNum(pct)}%`,
        summary: `Decrease from ${formatNum(a)} to ${formatNum(b)} is ${formatNum(pct)}%`,
        steps: [
          `Formula: ((Original Value − New Value) ÷ |Original Value|) × 100`,
          `Find the decrease: ${formatNum(a)} − ${formatNum(b)} = ${formatNum(diff)}`,
          `Divide by |${formatNum(a)}|: ${formatNum(diff)} ÷ ${formatNum(Math.abs(a))} = ${formatNum(ratio)}`,
          `Multiply by 100: ${formatNum(ratio)} × 100 = ${formatNum(pct)}%`,
        ],
      };
    }

    case 'decrease-by': {
      const decreaseAmount = (a * b) / 100;
      const result = a - decreaseAmount;
      return {
        isValid: true,
        numericResult: result,
        formattedResult: formatNum(result),
        summary: `${formatNum(a)} decreased by ${formatNum(b)}% = ${formatNum(result)}`,
        steps: [
          `Formula: Original Value − (Original Value × Percentage ÷ 100)`,
          `Calculate decrease amount: ${formatNum(a)} × (${formatNum(b)} ÷ 100) = ${formatNum(decreaseAmount)}`,
          `Subtract from original value: ${formatNum(a)} − ${formatNum(decreaseAmount)} = ${formatNum(result)}`,
        ],
      };
    }

    case 'difference': {
      const sum = a + b;
      if (sum === 0) {
        return {
          isValid: false,
          error: 'The average of the two values cannot be 0 when calculating percentage difference.',
          steps: [],
        };
      }
      const absDiff = Math.abs(a - b);
      const avg = Math.abs(sum) / 2;
      const pctDiff = (absDiff / avg) * 100;
      return {
        isValid: true,
        numericResult: pctDiff,
        formattedResult: `${formatNum(pctDiff)}%`,
        summary: `Percentage difference between ${formatNum(a)} and ${formatNum(b)} is ${formatNum(pctDiff)}%`,
        steps: [
          `Formula: (|Value A − Value B| ÷ (|Value A + Value B| ÷ 2)) × 100`,
          `Absolute difference: |${formatNum(a)} − ${formatNum(b)}| = ${formatNum(absDiff)}`,
          `Average of the two values: |${formatNum(a)} + ${formatNum(b)}| ÷ 2 = ${formatNum(avg)}`,
          `Divide and multiply by 100: (${formatNum(absDiff)} ÷ ${formatNum(avg)}) × 100 = ${formatNum(pctDiff)}%`,
        ],
      };
    }
  }
}

export interface AgeResult {
  isValid: boolean;
  error?: string;
  years: number;
  months: number;
  days: number;
  daysUntilNextBirthday: number;
  isBirthdayToday: boolean;
  nextBirthdayLabel: string;
  bornDayOfWeek: string;
  totalMonths: number;
  totalWeeks: number;
  totalDays: number;
  totalHours: number;
  isLeapDayBirth: boolean;
  leapDayNote?: string;
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function parseYmd(dateStr: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1; // 0-indexed
  const day = Number(match[3]);
  const test = new Date(Date.UTC(year, month, day));
  if (
    test.getUTCFullYear() !== year ||
    test.getUTCMonth() !== month ||
    test.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

export function getTodayYmd(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function calculateAgeDetails(dobStr: string, targetStr: string): AgeResult {
  const empty: AgeResult = {
    isValid: false,
    years: 0,
    months: 0,
    days: 0,
    daysUntilNextBirthday: 0,
    isBirthdayToday: false,
    nextBirthdayLabel: '',
    bornDayOfWeek: '',
    totalMonths: 0,
    totalWeeks: 0,
    totalDays: 0,
    totalHours: 0,
    isLeapDayBirth: false,
  };

  if (!dobStr) {
    return { ...empty, error: 'Please select a date of birth.' };
  }

  const dob = parseYmd(dobStr);
  const target = parseYmd(targetStr || getTodayYmd());

  if (!dob) {
    return { ...empty, error: 'Please enter a valid date of birth.' };
  }
  if (!target) {
    return { ...empty, error: 'Please enter a valid target date.' };
  }

  const dobUtc = Date.UTC(dob.year, dob.month, dob.day);
  const targetUtc = Date.UTC(target.year, target.month, target.day);

  if (dobUtc > targetUtc) {
    return {
      ...empty,
      error: 'Date of birth cannot be later than the calculation date.',
    };
  }

  let years = target.year - dob.year;
  let months = target.month - dob.month;
  let days = target.day - dob.day;

  if (days < 0) {
    // Number of days in the month immediately preceding target.month in target.year
    const daysInPrevMonth = new Date(Date.UTC(target.year, target.month, 0)).getUTCDate();
    // If dob.day exceeded daysInPrevMonth (e.g. Jan 31 -> Mar 1), clamp borrowed remainder cleanly
    days += daysInPrevMonth;
    months -= 1;
  }

  if (months < 0) {
    months += 12;
    years -= 1;
  }

  const MS_PER_DAY = 86_400_000;
  const totalDays = Math.round((targetUtc - dobUtc) / MS_PER_DAY);
  const totalWeeks = Math.floor(totalDays / 7);
  const totalMonths = years * 12 + months;
  const totalHours = totalDays * 24;

  const bornDateObj = new Date(dobUtc);
  const bornDayOfWeek = WEEKDAYS[bornDateObj.getUTCDay()];

  const isLeapDayBirth = dob.month === 1 && dob.day === 29;

  // Determine next birthday date in UTC (celebrated on Mar 1 in non-leap years if born Feb 29)
  const getBirthdayForYear = (yr: number) => {
    if (isLeapDayBirth && !isLeapYear(yr)) {
      return { year: yr, month: 2, day: 1 }; // March 1 in non-leap years
    }
    return { year: yr, month: dob.month, day: dob.day };
  };

  let nextBday = getBirthdayForYear(target.year);
  let nextBdayUtc = Date.UTC(nextBday.year, nextBday.month, nextBday.day);

  const isBirthdayToday = nextBdayUtc === targetUtc;

  if (nextBdayUtc <= targetUtc && !isBirthdayToday) {
    nextBday = getBirthdayForYear(target.year + 1);
    nextBdayUtc = Date.UTC(nextBday.year, nextBday.month, nextBday.day);
  }

  const daysUntilNextBirthday = isBirthdayToday
    ? 0
    : Math.round((nextBdayUtc - targetUtc) / MS_PER_DAY);

  const nextBirthdayLabel = `${MONTH_NAMES[nextBday.month]} ${nextBday.day}, ${nextBday.year}`;

  let leapDayNote: string | undefined;
  if (isLeapDayBirth) {
    let nextLeapYr = target.year;
    if (Date.UTC(target.year, 1, 29) <= targetUtc || !isLeapYear(target.year)) {
      nextLeapYr = target.year + 1;
      while (!isLeapYear(nextLeapYr)) {
        nextLeapYr++;
      }
    }
    leapDayNote = `Born on Leap Day (Feb 29). Non-leap-year birthdays are observed on March 1; your next actual Feb 29 birthday is in ${nextLeapYr}.`;
  }

  return {
    isValid: true,
    years,
    months,
    days,
    daysUntilNextBirthday,
    isBirthdayToday,
    nextBirthdayLabel,
    bornDayOfWeek,
    totalMonths,
    totalWeeks,
    totalDays,
    totalHours,
    isLeapDayBirth,
    leapDayNote,
  };
}
