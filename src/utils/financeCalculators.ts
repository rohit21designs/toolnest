export type GstMode = 'exclusive' | 'inclusive';
export type GstTaxType = 'intra' | 'inter';

export interface GstCalculationResult {
  isValid: boolean;
  error?: string;
  netAmount: number;
  gstAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalAmount: number;
  steps: string[];
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatCurrencyValue(n: number): string {
  return n.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function calculateGst(params: {
  amountRaw: string;
  ratePercent: number;
  mode: GstMode;
  taxType: GstTaxType;
}): GstCalculationResult {
  const empty: GstCalculationResult = {
    isValid: false,
    netAmount: 0,
    gstAmount: 0,
    cgstAmount: 0,
    sgstAmount: 0,
    igstAmount: 0,
    totalAmount: 0,
    steps: [],
  };

  if (params.amountRaw.trim() === '') {
    return { ...empty, error: 'Enter an amount to calculate GST.' };
  }

  const amount = Number(params.amountRaw);
  if (!Number.isFinite(amount) || amount < 0) {
    return { ...empty, error: 'Please enter a valid non-negative amount.' };
  }

  if (!Number.isFinite(params.ratePercent) || params.ratePercent < 0 || params.ratePercent > 100) {
    return { ...empty, error: 'GST rate must be between 0% and 100%.' };
  }

  const rate = params.ratePercent;
  let netAmount: number;
  let gstAmount: number;
  let totalAmount: number;
  const steps: string[] = [];

  if (params.mode === 'exclusive') {
    netAmount = round2(amount);
    gstAmount = round2((amount * rate) / 100);
    totalAmount = round2(netAmount + gstAmount);

    steps.push(`Net (Base) Amount = ${formatCurrencyValue(netAmount)}`);
    steps.push(
      `GST Amount = Net × (GST Rate ÷ 100) = ${formatCurrencyValue(amount)} × (${rate} ÷ 100) = ${formatCurrencyValue(gstAmount)}`
    );
    steps.push(
      `Total (Gross) Amount = Net + GST = ${formatCurrencyValue(netAmount)} + ${formatCurrencyValue(gstAmount)} = ${formatCurrencyValue(totalAmount)}`
    );
  } else {
    totalAmount = round2(amount);
    const rawNet = (amount * 100) / (100 + rate);
    netAmount = round2(rawNet);
    gstAmount = round2(totalAmount - netAmount);

    steps.push(`Total (GST-Inclusive) Amount = ${formatCurrencyValue(totalAmount)}`);
    steps.push(
      `Net (Base) Amount = Gross × (100 ÷ (100 + ${rate})) = ${formatCurrencyValue(amount)} × (100 ÷ ${100 + rate}) = ${formatCurrencyValue(netAmount)}`
    );
    steps.push(
      `GST Amount = Gross − Net = ${formatCurrencyValue(totalAmount)} − ${formatCurrencyValue(netAmount)} = ${formatCurrencyValue(gstAmount)}`
    );
  }

  let cgstAmount = 0;
  let sgstAmount = 0;
  let igstAmount = 0;

  if (params.taxType === 'intra') {
    cgstAmount = round2(gstAmount / 2);
    sgstAmount = round2(gstAmount - cgstAmount);
    steps.push(
      `Intra-state split (${rate / 2}% CGST + ${rate / 2}% SGST): CGST = ${formatCurrencyValue(cgstAmount)}, SGST = ${formatCurrencyValue(sgstAmount)}`
    );
  } else {
    igstAmount = gstAmount;
    steps.push(`Inter-state tax (${rate}% IGST): IGST = ${formatCurrencyValue(igstAmount)}`);
  }

  return {
    isValid: true,
    netAmount,
    gstAmount,
    cgstAmount,
    sgstAmount,
    igstAmount,
    totalAmount,
    steps,
  };
}

export interface AmortizationRow {
  month: number;
  beginningBalance: number;
  emi: number;
  principalPaid: number;
  interestPaid: number;
  endingBalance: number;
}

export interface EmiCalculationResult {
  isValid: boolean;
  error?: string;
  monthlyEmi: number;
  totalInterest: number;
  totalRepayment: number;
  principalAmount: number;
  totalMonths: number;
  schedule: AmortizationRow[];
}

export function calculateEmi(params: {
  principalRaw: string;
  annualRateRaw: string;
  durationRaw: string;
  durationUnit: 'years' | 'months';
}): EmiCalculationResult {
  const empty: EmiCalculationResult = {
    isValid: false,
    monthlyEmi: 0,
    totalInterest: 0,
    totalRepayment: 0,
    principalAmount: 0,
    totalMonths: 0,
    schedule: [],
  };

  if (
    params.principalRaw.trim() === '' ||
    params.annualRateRaw.trim() === '' ||
    params.durationRaw.trim() === ''
  ) {
    return { ...empty, error: 'Enter loan amount, annual interest rate, and duration.' };
  }

  const principal = Number(params.principalRaw);
  const annualRate = Number(params.annualRateRaw);
  const durationVal = Number(params.durationRaw);

  if (!Number.isFinite(principal) || principal <= 0) {
    return { ...empty, error: 'Loan amount must be greater than 0.' };
  }
  if (!Number.isFinite(annualRate) || annualRate < 0 || annualRate > 100) {
    return { ...empty, error: 'Annual interest rate must be between 0% and 100%.' };
  }
  if (!Number.isFinite(durationVal) || durationVal <= 0) {
    return { ...empty, error: 'Loan duration must be greater than 0.' };
  }

  const totalMonths =
    params.durationUnit === 'years' ? Math.round(durationVal * 12) : Math.round(durationVal);

  if (totalMonths < 1 || totalMonths > 600) {
    return {
      ...empty,
      error: 'Total loan tenure must be between 1 month and 600 months (50 years).',
    };
  }

  const monthlyRate = annualRate / 12 / 100;
  let rawEmi: number;

  if (monthlyRate === 0) {
    rawEmi = principal / totalMonths;
  } else {
    const factor = Math.pow(1 + monthlyRate, totalMonths);
    rawEmi = (principal * monthlyRate * factor) / (factor - 1);
  }

  const monthlyEmi = round2(rawEmi);
  const schedule: AmortizationRow[] = [];
  let balance = principal;
  let totalInterest = 0;
  let totalPaid = 0;

  for (let month = 1; month <= totalMonths; month++) {
    const beginningBalance = round2(balance);
    const interestPaid = round2(balance * monthlyRate);
    let principalPaid: number;
    let paymentThisMonth: number;

    if (month === totalMonths) {
      principalPaid = round2(balance);
      paymentThisMonth = round2(principalPaid + interestPaid);
      balance = 0;
    } else {
      paymentThisMonth = monthlyEmi;
      principalPaid = round2(paymentThisMonth - interestPaid);
      balance = Math.max(0, balance - principalPaid);
    }

    totalInterest = round2(totalInterest + interestPaid);
    totalPaid = round2(totalPaid + paymentThisMonth);

    schedule.push({
      month,
      beginningBalance,
      emi: paymentThisMonth,
      principalPaid,
      interestPaid,
      endingBalance: round2(balance),
    });
  }

  return {
    isValid: true,
    monthlyEmi,
    totalInterest,
    totalRepayment: totalPaid,
    principalAmount: round2(principal),
    totalMonths,
    schedule,
  };
}
