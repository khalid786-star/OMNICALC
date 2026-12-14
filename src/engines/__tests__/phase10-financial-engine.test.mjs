import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  calculateEmiAndLoan,
  solveCompoundInterest,
  solveDiscount,
  solveFixedDeposit,
  solveGst,
  solveProfitAndLoss,
  solveRecurringDeposit,
  solveSavings,
  solveSimpleInterest,
  solveSip,
} from '../financial-engine.ts';

describe('Phase 10: Financial Calculator Engine', () => {
  it('solves Simple Interest for interest, principal, rate, and time', () => {
    const si = solveSimpleInterest('interest', {
      principal: '10000',
      rate: '8',
      time: '2',
    });
    assert.equal(si.ok, true);
    if (si.ok) {
      assert.equal(si.resultValue, 1600);
      assert.equal(si.formattedResult, '1,600.00');
    }

    const p = solveSimpleInterest('principal', {
      interest: '1600',
      rate: '8',
      time: '2',
    });
    assert.equal(p.ok, true);
    if (p.ok) assert.equal(p.resultValue, 10000);

    const r = solveSimpleInterest('rate', {
      principal: '10000',
      interest: '1600',
      time: '2',
    });
    assert.equal(r.ok, true);
    if (r.ok) assert.equal(r.resultValue, 8);

    const t = solveSimpleInterest('time', {
      principal: '10000',
      interest: '1600',
      rate: '8',
    });
    assert.equal(t.ok, true);
    if (t.ok) assert.equal(t.resultValue, 2);

    assert.equal(
      solveSimpleInterest('principal', { interest: '100', rate: '0', time: '2' }).ok,
      false,
    );
  });

  it('solves Compound Interest across annual, half-yearly, quarterly, monthly frequencies and unknowns', () => {
    const ann = solveCompoundInterest('amount', 'annual', {
      principal: '10000',
      rate: '10',
      time: '2',
    });
    assert.equal(ann.ok, true);
    if (ann.ok) assert.equal(ann.resultValue, 12100);

    const half = solveCompoundInterest('amount', 'half-yearly', {
      principal: '10000',
      rate: '10',
      time: '1',
    });
    assert.equal(half.ok, true);
    if (half.ok) assert.equal(half.resultValue, 11025);

    const qtr = solveCompoundInterest('amount', 'quarterly', {
      principal: '10000',
      rate: '8',
      time: '1',
    });
    assert.equal(qtr.ok, true);
    if (qtr.ok) assert.ok(Math.abs(qtr.resultValue - 10824.32) < 0.02);

    const mo = solveCompoundInterest('amount', 'monthly', {
      principal: '12000',
      rate: '12',
      time: '1',
    });
    assert.equal(mo.ok, true);
    if (mo.ok) assert.ok(Math.abs(mo.resultValue - 12000 * Math.pow(1.01, 12)) < 0.02);

    const pBack = solveCompoundInterest('principal', 'annual', {
      amount: '12100',
      rate: '10',
      time: '2',
    });
    assert.equal(pBack.ok, true);
    if (pBack.ok) assert.ok(Math.abs(pBack.resultValue - 10000) < 0.02);

    const rBack = solveCompoundInterest('rate', 'annual', {
      principal: '10000',
      amount: '12100',
      time: '2',
    });
    assert.equal(rBack.ok, true);
    if (rBack.ok) assert.ok(Math.abs(rBack.resultValue - 10) < 0.01);

    const tBack = solveCompoundInterest('time', 'annual', {
      principal: '10000',
      amount: '12100',
      rate: '10',
    });
    assert.equal(tBack.ok, true);
    if (tBack.ok) assert.ok(Math.abs(tBack.resultValue - 2) < 0.01);

    assert.equal(
      solveCompoundInterest('time', 'annual', {
        principal: '10000',
        amount: '9000',
        rate: '10',
      }).ok,
      false,
    );
  });

  it('calculates EMI, Loan remaining balance, and full amortization schedule including 0% interest', () => {
    const emi = calculateEmiAndLoan('100000', '12', '1', 'years');
    assert.equal(emi.ok, true);
    if (emi.ok) {
      assert.equal(emi.totalMonths, 12);
      assert.ok(Math.abs(emi.monthlyEmi - 8884.88) < 0.02);
      assert.equal(emi.schedule.length, 12);
      assert.equal(emi.schedule[11].remainingBalance, 0);
      assert.ok(emi.totalInterest > 6000 && emi.totalInterest < 7000);
    }

    const loanHalfPaid = calculateEmiAndLoan('100000', '12', '12', 'months', '6');
    assert.equal(loanHalfPaid.ok, true);
    if (loanHalfPaid.ok) {
      assert.equal(loanHalfPaid.paidMonths, 6);
      assert.ok(
        loanHalfPaid.remainingAfterPaid !== undefined &&
          loanHalfPaid.remainingAfterPaid > 50000 &&
          loanHalfPaid.remainingAfterPaid < 53000,
      );
    }

    const zeroRate = calculateEmiAndLoan('12000', '0', '12', 'months', '3');
    assert.equal(zeroRate.ok, true);
    if (zeroRate.ok) {
      assert.equal(zeroRate.monthlyEmi, 1000);
      assert.equal(zeroRate.totalInterest, 0);
      assert.equal(zeroRate.remainingAfterPaid, 9000);
      assert.equal(zeroRate.schedule[11].remainingBalance, 0);
    }

    assert.equal(calculateEmiAndLoan('100000', '10', '12', 'months', '15').ok, false);
    assert.equal(calculateEmiAndLoan('0', '10', '12', 'months').ok, false);
  });

  it('calculates Savings (future value, required monthly contribution, and time to target)', () => {
    const future = solveSavings('future', {
      monthly: '1000',
      rate: '0',
      years: '2',
    });
    assert.equal(future.ok, true);
    if (future.ok) assert.equal(future.resultValue, 24000);

    const needed = solveSavings('monthly-needed', {
      target: '24000',
      rate: '0',
      years: '2',
    });
    assert.equal(needed.ok, true);
    if (needed.ok) assert.equal(needed.resultValue, 1000);

    const timeNeeded = solveSavings('time-needed', {
      monthly: '1000',
      target: '24000',
      rate: '0',
    });
    assert.equal(timeNeeded.ok, true);
    if (timeNeeded.ok) assert.equal(timeNeeded.resultValue, 24);

    const futureWithRate = solveSavings('future', {
      monthly: '5000',
      rate: '12',
      years: '1',
    });
    assert.equal(futureWithRate.ok, true);
    if (futureWithRate.ok) {
      assert.ok(futureWithRate.resultValue > 60000);
    }

    assert.equal(
      solveSavings('monthly-needed', { target: '0', rate: '6', years: '5' }).ok,
      false,
    );
  });

  it('calculates SIP, FD, and RD maturity estimates', () => {
    const sip = solveSip('5000', '12', '10');
    assert.equal(sip.ok, true);
    if (sip.ok) {
      // FV = 5000 * (((1.01^120 - 1) / 0.01) * 1.01) ≈ 1,161,695.38
      assert.ok(Math.abs(sip.resultValue - 1161695.38) < 2);
    }

    const sipZero = solveSip('5000', '0', '2');
    assert.equal(sipZero.ok, true);
    if (sipZero.ok) assert.equal(sipZero.resultValue, 120000);

    const fd = solveFixedDeposit('100000', '8', '2', 'quarterly');
    assert.equal(fd.ok, true);
    if (fd.ok) {
      const expected = 100000 * Math.pow(1 + 0.08 / 4, 8);
      assert.ok(Math.abs(fd.resultValue - expected) < 0.05);
    }

    const rd = solveRecurringDeposit('1000', '6', '12', 'quarterly');
    assert.equal(rd.ok, true);
    if (rd.ok) {
      assert.ok(rd.resultValue > 12000 && rd.resultValue < 12600);
    }

    assert.equal(solveRecurringDeposit('1000', '6', '12.5', 'quarterly').ok, false);
  });

  it('calculates Profit & Loss, Discount, and GST (inclusive and exclusive)', () => {
    const profit = solveProfitAndLoss('800', '1000');
    assert.equal(profit.ok, true);
    if (profit.ok) assert.equal(profit.resultValue, 200);

    const loss = solveProfitAndLoss('1000', '750');
    assert.equal(loss.ok, true);
    if (loss.ok) assert.equal(loss.resultValue, 250);

    const even = solveProfitAndLoss('500', '500');
    assert.equal(even.ok, true);
    if (even.ok) assert.equal(even.resultValue, 0);

    const disc = solveDiscount('2500', '20');
    assert.equal(disc.ok, true);
    if (disc.ok) {
      assert.equal(disc.resultValue, 2000);
      assert.equal(disc.formattedResult, '2,000.00');
    }
    assert.equal(solveDiscount('2500', '120').ok, false);

    const gstExcl = solveGst('exclusive', '1000', '18');
    assert.equal(gstExcl.ok, true);
    if (gstExcl.ok) {
      assert.equal(gstExcl.resultValue, 1180);
    }

    const gstIncl = solveGst('inclusive', '1180', '18');
    assert.equal(gstIncl.ok, true);
    if (gstIncl.ok) {
      assert.equal(gstIncl.resultValue, 1000);
    }

    const gstZero = solveGst('exclusive', '500', '0');
    assert.equal(gstZero.ok, true);
    if (gstZero.ok) assert.equal(gstZero.resultValue, 500);
  });
});
