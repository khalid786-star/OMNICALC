import {
  formatPhysicsNumber,
  parsePhysicsInput,
  type PhysicsOutcome,
} from './physics-engine';

export type { PhysicsOutcome };

export type CompoundingFrequency = 'annual' | 'half-yearly' | 'quarterly' | 'monthly';

export const COMPOUNDING_PERIODS: Record<CompoundingFrequency, { label: string; n: number }> = {
  annual: { label: 'Annual (1/yr)', n: 1 },
  'half-yearly': { label: 'Half-Yearly (2/yr)', n: 2 },
  quarterly: { label: 'Quarterly (4/yr)', n: 4 },
  monthly: { label: 'Monthly (12/yr)', n: 12 },
};

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatMoney(value: number): string {
  const rounded = roundCurrency(value);
  return rounded.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

// 1. Simple Interest: SI = (P * R * T) / 100
export type SimpleInterestUnknown = 'interest' | 'principal' | 'rate' | 'time';

export function solveSimpleInterest(
  unknown: SimpleInterestUnknown,
  inputs: { principal?: string; rate?: string; time?: string; interest?: string }
): PhysicsOutcome {
  if (unknown === 'interest') {
    const p = parsePhysicsInput(inputs.principal ?? '', 'Principal (P)', { positiveOnly: true });
    if (!p.ok) return p;
    const r = parsePhysicsInput(inputs.rate ?? '', 'Annual Rate (R%)', { nonNegative: true });
    if (!r.ok) return r;
    const t = parsePhysicsInput(inputs.time ?? '', 'Time (T years)', { nonNegative: true });
    if (!t.ok) return t;

    const si = (p.value * r.value * t.value) / 100;
    const total = p.value + si;
    return {
      ok: true,
      formula: 'SI = (P × R × T) / 100',
      substituted: `SI = (${formatMoney(p.value)} × ${r.value}% × ${t.value}) / 100`,
      resultValue: roundCurrency(si),
      formattedResult: formatMoney(si),
      unit: 'SI',
      extras: [{ label: 'Total Amount (P + SI)', value: formatMoney(total) }],
    };
  }

  if (unknown === 'principal') {
    const si = parsePhysicsInput(inputs.interest ?? '', 'Simple Interest (SI)', {
      nonNegative: true,
    });
    if (!si.ok) return si;
    const r = parsePhysicsInput(inputs.rate ?? '', 'Annual Rate (R%)', { positiveOnly: true });
    if (!r.ok) return r;
    const t = parsePhysicsInput(inputs.time ?? '', 'Time (T years)', { positiveOnly: true });
    if (!t.ok) return t;

    const p = (si.value * 100) / (r.value * t.value);
    return {
      ok: true,
      formula: 'P = (SI × 100) / (R × T)',
      substituted: `P = (${formatMoney(si.value)} × 100) / (${r.value} × ${t.value})`,
      resultValue: roundCurrency(p),
      formattedResult: formatMoney(p),
      unit: 'principal',
      extras: [{ label: 'Total Amount (P + SI)', value: formatMoney(p + si.value) }],
    };
  }

  if (unknown === 'rate') {
    const si = parsePhysicsInput(inputs.interest ?? '', 'Simple Interest (SI)', {
      nonNegative: true,
    });
    if (!si.ok) return si;
    const p = parsePhysicsInput(inputs.principal ?? '', 'Principal (P)', { positiveOnly: true });
    if (!p.ok) return p;
    const t = parsePhysicsInput(inputs.time ?? '', 'Time (T years)', { positiveOnly: true });
    if (!t.ok) return t;

    const r = (si.value * 100) / (p.value * t.value);
    return {
      ok: true,
      formula: 'R = (SI × 100) / (P × T)',
      substituted: `R = (${formatMoney(si.value)} × 100) / (${formatMoney(p.value)} × ${t.value})`,
      resultValue: r,
      formattedResult: `${formatPhysicsNumber(r, 4)}%`,
      unit: '% p.a.',
    };
  }

  const si = parsePhysicsInput(inputs.interest ?? '', 'Simple Interest (SI)', {
    nonNegative: true,
  });
  if (!si.ok) return si;
  const p = parsePhysicsInput(inputs.principal ?? '', 'Principal (P)', { positiveOnly: true });
  if (!p.ok) return p;
  const r = parsePhysicsInput(inputs.rate ?? '', 'Annual Rate (R%)', { positiveOnly: true });
  if (!r.ok) return r;

  const t = (si.value * 100) / (p.value * r.value);
  return {
    ok: true,
    formula: 'T = (SI × 100) / (P × R)',
    substituted: `T = (${formatMoney(si.value)} × 100) / (${formatMoney(p.value)} × ${r.value})`,
    resultValue: t,
    formattedResult: `${formatPhysicsNumber(t, 4)} years`,
    unit: 'years',
  };
}

// 2. Compound Interest: A = P * (1 + r / n)^(n * t)
export type CompoundUnknown = 'amount' | 'principal' | 'rate' | 'time';

export function solveCompoundInterest(
  unknown: CompoundUnknown,
  frequency: CompoundingFrequency,
  inputs: { principal?: string; rate?: string; time?: string; amount?: string }
): PhysicsOutcome {
  const n = COMPOUNDING_PERIODS[frequency].n;

  if (unknown === 'amount') {
    const p = parsePhysicsInput(inputs.principal ?? '', 'Principal (P)', { positiveOnly: true });
    if (!p.ok) return p;
    const r = parsePhysicsInput(inputs.rate ?? '', 'Annual Rate (R%)', { nonNegative: true });
    if (!r.ok) return r;
    const t = parsePhysicsInput(inputs.time ?? '', 'Time (T years)', { nonNegative: true });
    if (!t.ok) return t;

    const rateDec = r.value / 100;
    const amount = p.value * Math.pow(1 + rateDec / n, n * t.value);
    const ci = amount - p.value;
    const effectiveRate = (Math.pow(1 + rateDec / n, n) - 1) * 100;

    return {
      ok: true,
      formula: 'A = P(1 + r/n)^(nt)',
      substituted: `A = ${formatMoney(p.value)}(1 + ${r.value}%/${n})^(${n}×${t.value})`,
      resultValue: roundCurrency(amount),
      formattedResult: formatMoney(amount),
      unit: 'amount',
      extras: [
        { label: 'Compound Interest (A − P)', value: formatMoney(ci) },
        { label: 'Effective Annual Rate', value: `${formatPhysicsNumber(effectiveRate, 4)}%` },
      ],
    };
  }

  if (unknown === 'principal') {
    const a = parsePhysicsInput(inputs.amount ?? '', 'Final Amount (A)', { positiveOnly: true });
    if (!a.ok) return a;
    const r = parsePhysicsInput(inputs.rate ?? '', 'Annual Rate (R%)', { nonNegative: true });
    if (!r.ok) return r;
    const t = parsePhysicsInput(inputs.time ?? '', 'Time (T years)', { nonNegative: true });
    if (!t.ok) return t;

    const p = a.value / Math.pow(1 + r.value / 100 / n, n * t.value);
    return {
      ok: true,
      formula: 'P = A / (1 + r/n)^(nt)',
      substituted: `P = ${formatMoney(a.value)} / (1 + ${r.value}%/${n})^(${n}×${t.value})`,
      resultValue: roundCurrency(p),
      formattedResult: formatMoney(p),
      unit: 'principal',
      extras: [{ label: 'Compound Interest (A − P)', value: formatMoney(a.value - p) }],
    };
  }

  if (unknown === 'rate') {
    const p = parsePhysicsInput(inputs.principal ?? '', 'Principal (P)', { positiveOnly: true });
    if (!p.ok) return p;
    const a = parsePhysicsInput(inputs.amount ?? '', 'Final Amount (A)', { positiveOnly: true });
    if (!a.ok) return a;
    const t = parsePhysicsInput(inputs.time ?? '', 'Time (T years)', { positiveOnly: true });
    if (!t.ok) return t;
    if (a.value < p.value) {
      return { ok: false, error: 'Final Amount (A) must be at least Principal (P) for non-negative rate.' };
    }

    const r = n * (Math.pow(a.value / p.value, 1 / (n * t.value)) - 1) * 100;
    return {
      ok: true,
      formula: 'R = n[(A/P)^(1/(nt)) − 1] × 100%',
      substituted: `R = ${n}[(${formatMoney(a.value)}/${formatMoney(p.value)})^(1/(${n}×${t.value})) − 1] × 100%`,
      resultValue: r,
      formattedResult: `${formatPhysicsNumber(r, 4)}%`,
      unit: '% p.a.',
    };
  }

  const p = parsePhysicsInput(inputs.principal ?? '', 'Principal (P)', { positiveOnly: true });
  if (!p.ok) return p;
  const a = parsePhysicsInput(inputs.amount ?? '', 'Final Amount (A)', { positiveOnly: true });
  if (!a.ok) return a;
  const r = parsePhysicsInput(inputs.rate ?? '', 'Annual Rate (R%)', { positiveOnly: true });
  if (!r.ok) return r;
  if (a.value < p.value) {
    return { ok: false, error: 'Final Amount (A) must be greater than or equal to Principal (P).' };
  }

  const t = Math.log(a.value / p.value) / (n * Math.log(1 + r.value / 100 / n));
  return {
    ok: true,
    formula: 'T = ln(A/P) / [n · ln(1 + r/n)]',
    substituted: `T = ln(${formatMoney(a.value)}/${formatMoney(p.value)}) / [${n}·ln(1 + ${r.value}%/${n})]`,
    resultValue: t,
    formattedResult: `${formatPhysicsNumber(t, 4)} years`,
    unit: 'years',
  };
}

// 3 & 4. EMI & Loan Amortization Schedule
export interface AmortizationRow {
  month: number;
  emi: number;
  principalPaid: number;
  interestPaid: number;
  remainingBalance: number;
}

export type EmiOutcome =
  | {
      ok: true;
      monthlyEmi: number;
      totalMonths: number;
      totalInterest: number;
      totalRepayment: number;
      schedule: AmortizationRow[];
      remainingAfterPaid?: number;
      paidMonths?: number;
      formula: string;
    }
  | { ok: false; error: string };

export function calculateEmiAndLoan(
  rawPrincipal: string,
  rawAnnualRate: string,
  rawTenure: string,
  tenureUnit: 'months' | 'years',
  rawPaidMonths = ''
): EmiOutcome {
  const p = parsePhysicsInput(rawPrincipal, 'Loan Amount', { positiveOnly: true });
  if (!p.ok) return p;
  const rate = parsePhysicsInput(rawAnnualRate, 'Annual Interest Rate (%)', { nonNegative: true });
  if (!rate.ok) return rate;
  const tenure = parsePhysicsInput(rawTenure, 'Loan Tenure', { positiveOnly: true });
  if (!tenure.ok) return tenure;

  const totalMonths =
    tenureUnit === 'years' ? Math.round(tenure.value * 12) : Math.round(tenure.value);

  if (totalMonths < 1 || totalMonths > 600) {
    return { ok: false, error: 'Loan tenure must resolve to between 1 and 600 months.' };
  }

  let paidMonths: number | undefined;
  if (rawPaidMonths.trim()) {
    const paid = parsePhysicsInput(rawPaidMonths, 'Months Paid', { nonNegative: true });
    if (!paid.ok) return paid;
    if (!Number.isInteger(paid.value) || paid.value > totalMonths) {
      return {
        ok: false,
        error: `Months Paid must be an integer between 0 and ${totalMonths}.`,
      };
    }
    paidMonths = paid.value;
  }

  const r = rate.value / 12 / 100;
  const emiRaw =
    r === 0
      ? p.value / totalMonths
      : (p.value * r * Math.pow(1 + r, totalMonths)) / (Math.pow(1 + r, totalMonths) - 1);
  const monthlyEmi = roundCurrency(emiRaw);

  const schedule: AmortizationRow[] = [];
  let balance = p.value;
  let totalInterestAcc = 0;

  for (let m = 1; m <= totalMonths; m += 1) {
    const interest = roundCurrency(balance * r);
    let principalPaid = roundCurrency(monthlyEmi - interest);
    let actualEmi = monthlyEmi;

    if (m === totalMonths || principalPaid >= balance) {
      principalPaid = roundCurrency(balance);
      actualEmi = roundCurrency(principalPaid + interest);
    }

    balance = Math.max(0, roundCurrency(balance - principalPaid));
    totalInterestAcc = roundCurrency(totalInterestAcc + interest);

    schedule.push({
      month: m,
      emi: actualEmi,
      principalPaid,
      interestPaid: interest,
      remainingBalance: balance,
    });
  }

  const totalRepayment = roundCurrency(p.value + totalInterestAcc);
  const remainingAfterPaid =
    paidMonths === undefined
      ? undefined
      : paidMonths === 0
        ? roundCurrency(p.value)
        : schedule[paidMonths - 1]?.remainingBalance ?? 0;

  return {
    ok: true,
    monthlyEmi,
    totalMonths,
    totalInterest: totalInterestAcc,
    totalRepayment,
    schedule,
    remainingAfterPaid,
    paidMonths,
    formula:
      r === 0
        ? 'EMI = P / N'
        : 'EMI = [P × r × (1 + r)^N] / [(1 + r)^N − 1]',
  };
}

// 5. Savings Calculator
export type SavingsMode = 'future' | 'monthly-needed' | 'time-needed';

export function solveSavings(
  mode: SavingsMode,
  inputs: { monthly?: string; target?: string; rate?: string; years?: string }
): PhysicsOutcome {
  const rate = parsePhysicsInput(inputs.rate ?? '0', 'Assumed Annual Rate (%)', {
    nonNegative: true,
  });
  if (!rate.ok) return rate;
  const r = rate.value / 12 / 100;

  if (mode === 'future') {
    const m = parsePhysicsInput(inputs.monthly ?? '', 'Monthly Savings', { positiveOnly: true });
    if (!m.ok) return m;
    const yrs = parsePhysicsInput(inputs.years ?? '', 'Duration (years)', { positiveOnly: true });
    if (!yrs.ok) return yrs;
    const n = Math.round(yrs.value * 12);
    if (n < 1 || n > 1200) return { ok: false, error: 'Duration must be between 1 and 1200 months.' };

    const fv = r === 0 ? m.value * n : m.value * ((Math.pow(1 + r, n) - 1) / r);
    const totalContrib = m.value * n;
    return {
      ok: true,
      formula: r === 0 ? 'FV = M × n' : 'FV = M × [((1 + r)^n − 1) / r]',
      substituted: `M=${formatMoney(m.value)}/mo, R=${rate.value}% (assumed), n=${n} mo`,
      resultValue: roundCurrency(fv),
      formattedResult: formatMoney(fv),
      unit: 'savings',
      extras: [
        { label: 'Total Contributions', value: formatMoney(totalContrib) },
        { label: 'Estimated Interest', value: formatMoney(fv - totalContrib) },
        { label: 'Note', value: 'Projection depends on assumed interest rate.' },
      ],
    };
  }

  if (mode === 'monthly-needed') {
    const target = parsePhysicsInput(inputs.target ?? '', 'Target Savings', { positiveOnly: true });
    if (!target.ok) return target;
    const yrs = parsePhysicsInput(inputs.years ?? '', 'Duration (years)', { positiveOnly: true });
    if (!yrs.ok) return yrs;
    const n = Math.round(yrs.value * 12);
    if (n < 1 || n > 1200) return { ok: false, error: 'Duration must be between 1 and 1200 months.' };

    const monthly =
      r === 0 ? target.value / n : target.value / ((Math.pow(1 + r, n) - 1) / r);
    return {
      ok: true,
      formula: r === 0 ? 'M = Target / n' : 'M = Target × r / ((1 + r)^n − 1)',
      substituted: `Target=${formatMoney(target.value)}, R=${rate.value}%, n=${n} mo`,
      resultValue: roundCurrency(monthly),
      formattedResult: `${formatMoney(monthly)} / month`,
      unit: 'monthly',
      extras: [
        { label: 'Total Deposits', value: formatMoney(monthly * n) },
      ],
    };
  }

  const m = parsePhysicsInput(inputs.monthly ?? '', 'Monthly Savings', { positiveOnly: true });
  if (!m.ok) return m;
  const target = parsePhysicsInput(inputs.target ?? '', 'Target Savings', { positiveOnly: true });
  if (!target.ok) return target;

  const months =
    r === 0
      ? target.value / m.value
      : Math.log((target.value * r) / m.value + 1) / Math.log(1 + r);
  const roundedMonths = Math.ceil(months);
  return {
    ok: true,
    formula: r === 0 ? 'n = Target / M' : 'n = ln((Target·r/M) + 1) / ln(1 + r)',
    substituted: `Target=${formatMoney(target.value)}, M=${formatMoney(m.value)}/mo, R=${rate.value}%`,
    resultValue: roundedMonths,
    formattedResult: `${roundedMonths} months (${formatPhysicsNumber(roundedMonths / 12, 1)} yrs)`,
    unit: 'months',
    extras: [{ label: 'Note', value: 'Assumes steady monthly contributions and rate.' }],
  };
}

// 6. SIP Calculator
export function solveSip(
  rawMonthly: string,
  rawAnnualReturn: string,
  rawYears: string
): PhysicsOutcome {
  const m = parsePhysicsInput(rawMonthly, 'Monthly SIP Investment', { positiveOnly: true });
  if (!m.ok) return m;
  const rate = parsePhysicsInput(rawAnnualReturn, 'Expected Annual Return (%)', {
    nonNegative: true,
  });
  if (!rate.ok) return rate;
  const years = parsePhysicsInput(rawYears, 'Duration (years)', { positiveOnly: true });
  if (!years.ok) return years;

  const n = Math.round(years.value * 12);
  if (n < 1 || n > 1200) {
    return { ok: false, error: 'Duration must be between 1 and 1200 months.' };
  }

  const i = rate.value / 12 / 100;
  const fv = i === 0 ? m.value * n : m.value * (((Math.pow(1 + i, n) - 1) / i) * (1 + i));
  const invested = m.value * n;
  const gains = fv - invested;

  return {
    ok: true,
    formula: i === 0 ? 'FV = P × n' : 'FV = P × [((1+i)ⁿ − 1)/i] × (1+i)',
    substituted: `P=${formatMoney(m.value)}/mo, Assumed Return=${rate.value}% p.a., n=${n} mo`,
    resultValue: roundCurrency(fv),
    formattedResult: formatMoney(fv),
    unit: 'SIP',
    extras: [
      { label: 'Estimated Invested Amount', value: formatMoney(invested) },
      { label: 'Estimated Gains', value: formatMoney(gains) },
      {
        label: 'Assumption Notice',
        value: 'Return rate is an illustrative assumption only, not a guaranteed return.',
      },
    ],
  };
}

// 7. FD and RD Calculator
export function solveFixedDeposit(
  rawPrincipal: string,
  rawRate: string,
  rawYears: string,
  frequency: CompoundingFrequency
): PhysicsOutcome {
  const res = solveCompoundInterest('amount', frequency, {
    principal: rawPrincipal,
    rate: rawRate,
    time: rawYears,
  });
  if (!res.ok) return res;
  return {
    ...res,
    extras: [
      ...(res.extras ?? []),
      {
        label: 'Assumption Notice',
        value: 'Estimated using user-entered FD rate & compounding frequency.',
      },
    ],
  };
}

export function solveRecurringDeposit(
  rawMonthly: string,
  rawRate: string,
  rawMonths: string,
  frequency: CompoundingFrequency
): PhysicsOutcome {
  const p = parsePhysicsInput(rawMonthly, 'Monthly Deposit', { positiveOnly: true });
  if (!p.ok) return p;
  const rate = parsePhysicsInput(rawRate, 'Annual Rate (%)', { nonNegative: true });
  if (!rate.ok) return rate;
  const mP = parsePhysicsInput(rawMonths, 'Tenure (months)', { positiveOnly: true });
  if (!mP.ok) return mP;
  if (!Number.isInteger(mP.value) || mP.value > 600) {
    return { ok: false, error: 'Tenure must be a whole number of months (1 to 600).' };
  }

  const months = mP.value;
  const n = COMPOUNDING_PERIODS[frequency].n;
  const r = rate.value / 100;

  let maturity = 0;
  for (let k = 0; k < months; k += 1) {
    const remainingYears = (months - k) / 12;
    maturity += p.value * Math.pow(1 + r / n, n * remainingYears);
  }

  const deposited = p.value * months;
  const interest = maturity - deposited;

  return {
    ok: true,
    formula: 'RD Maturity = Σ P × (1 + r/n)^(n·t_k)',
    substituted: `P=${formatMoney(p.value)}/mo, R=${rate.value}% (${COMPOUNDING_PERIODS[frequency].label}), n=${months} mo`,
    resultValue: roundCurrency(maturity),
    formattedResult: formatMoney(maturity),
    unit: 'RD',
    extras: [
      { label: 'Total Deposited', value: formatMoney(deposited) },
      { label: 'Estimated Interest', value: formatMoney(interest) },
      {
        label: 'Assumption Notice',
        value: 'Estimated using user-selected rate and compounding assumption.',
      },
    ],
  };
}

// 8. Profit and Loss
export function solveProfitAndLoss(
  rawCostPrice: string,
  rawSellingPrice: string
): PhysicsOutcome {
  const cp = parsePhysicsInput(rawCostPrice, 'Cost Price (CP)', { positiveOnly: true });
  if (!cp.ok) return cp;
  const sp = parsePhysicsInput(rawSellingPrice, 'Selling Price (SP)', { nonNegative: true });
  if (!sp.ok) return sp;

  const diff = sp.value - cp.value;
  const pct = (Math.abs(diff) / cp.value) * 100;
  const kind = diff > 0 ? 'Profit' : diff < 0 ? 'Loss' : 'Break-even';

  return {
    ok: true,
    formula: 'Profit/Loss = SP − CP;   % = (|SP − CP| / CP) × 100',
    substituted: `SP = ${formatMoney(sp.value)}, CP = ${formatMoney(cp.value)}`,
    resultValue: roundCurrency(Math.abs(diff)),
    formattedResult:
      kind === 'Break-even'
        ? 'Break-even (0.00)'
        : `${kind}: ${formatMoney(Math.abs(diff))} (${formatPhysicsNumber(pct, 2)}%)`,
    unit: kind,
    extras: [
      { label: `${kind} Percentage`, value: `${formatPhysicsNumber(pct, 2)}%` },
    ],
  };
}

// 9. Discount Calculator
export function solveDiscount(
  rawOriginalPrice: string,
  rawDiscountPct: string
): PhysicsOutcome {
  const price = parsePhysicsInput(rawOriginalPrice, 'Original Price', { nonNegative: true });
  if (!price.ok) return price;
  const pct = parsePhysicsInput(rawDiscountPct, 'Discount (%)', { nonNegative: true });
  if (!pct.ok) return pct;
  if (pct.value > 100) {
    return { ok: false, error: 'Discount percentage cannot exceed 100%.' };
  }

  const discountAmount = (price.value * pct.value) / 100;
  const finalPrice = price.value - discountAmount;

  return {
    ok: true,
    formula: 'Final Price = Price × (1 − Discount% / 100)',
    substituted: `${formatMoney(price.value)} − (${pct.value}% of ${formatMoney(price.value)})`,
    resultValue: roundCurrency(finalPrice),
    formattedResult: formatMoney(finalPrice),
    unit: 'final price',
    extras: [
      { label: 'Discount Amount (You Save)', value: formatMoney(discountAmount) },
      { label: 'Original Price', value: formatMoney(price.value) },
    ],
  };
}

// 10. Tax and GST Calculator
export function solveGst(
  mode: 'exclusive' | 'inclusive',
  rawAmount: string,
  rawGstRate: string
): PhysicsOutcome {
  const amount = parsePhysicsInput(rawAmount, 'Amount', { nonNegative: true });
  if (!amount.ok) return amount;
  const rate = parsePhysicsInput(rawGstRate, 'GST Rate (%)', { nonNegative: true });
  if (!rate.ok) return rate;
  if (rate.value > 100) {
    return { ok: false, error: 'GST rate should not exceed 100%.' };
  }

  if (mode === 'exclusive') {
    const gstAmount = (amount.value * rate.value) / 100;
    const total = amount.value + gstAmount;
    return {
      ok: true,
      formula: 'GST = Base × (Rate/100);   Incl. Price = Base + GST',
      substituted: `Base = ${formatMoney(amount.value)}, GST = ${rate.value}%`,
      resultValue: roundCurrency(total),
      formattedResult: formatMoney(total),
      unit: 'incl. GST',
      extras: [
        { label: 'GST Amount', value: formatMoney(gstAmount) },
        { label: 'Price Excluding GST', value: formatMoney(amount.value) },
        { label: 'Price Including GST', value: formatMoney(total) },
      ],
    };
  }

  const base = amount.value / (1 + rate.value / 100);
  const gstAmount = amount.value - base;
  return {
    ok: true,
    formula: 'Excl. Price = Incl. Price / (1 + Rate/100)',
    substituted: `Incl. Price = ${formatMoney(amount.value)}, GST = ${rate.value}%`,
    resultValue: roundCurrency(base),
    formattedResult: formatMoney(base),
    unit: 'excl. GST',
    extras: [
      { label: 'GST Component', value: formatMoney(gstAmount) },
      { label: 'Price Excluding GST', value: formatMoney(base) },
      { label: 'Price Including GST', value: formatMoney(amount.value) },
    ],
  };
}
