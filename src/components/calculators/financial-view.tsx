import * as Clipboard from 'expo-clipboard';
import { Check, ChevronDown, Copy } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { FormulaResultCard } from '@/components/calculators/formula-result-card';
import { CalculateButton } from '@/components/ui/calculate-button';
import { TactilePressable as Pressable } from '@/components/ui/tactile-pressable';
import { MOTION_EASING, MOTION_TIMING, useMotionEnabled } from '@/constants/motion';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import { useTransientFlag } from '@/hooks/use-transient-flag';
import {
  calculateEmiAndLoan,
  COMPOUNDING_PERIODS,
  formatMoney,
  solveCompoundInterest,
  solveDiscount,
  solveFixedDeposit,
  solveGst,
  solveProfitAndLoss,
  solveRecurringDeposit,
  solveSavings,
  solveSimpleInterest,
  solveSip,
  type CompoundingFrequency,
  type CompoundUnknown,
  type EmiOutcome,
  type SavingsMode,
  type SimpleInterestUnknown,
} from '@/engines/financial-engine';
import type { PhysicsOutcome } from '@/engines/physics-engine';

interface FinancialViewProps {
  categoryId: string;
  categoryName: string;
  initialTopic?: string;
  lockTopic?: boolean;
}

type FinancialTopicId =
  | 'simple-interest'
  | 'compound-interest'
  | 'emi'
  | 'loan'
  | 'savings'
  | 'sip'
  | 'fd-rd'
  | 'profit-loss'
  | 'discount'
  | 'gst';

const FINANCIAL_TOPICS: { id: FinancialTopicId; label: string }[] = [
  { id: 'simple-interest', label: 'Simple Interest' },
  { id: 'compound-interest', label: 'Compound Interest' },
  { id: 'emi', label: 'EMI' },
  { id: 'loan', label: 'Loan' },
  { id: 'savings', label: 'Savings' },
  { id: 'sip', label: 'SIP' },
  { id: 'fd-rd', label: 'FD & RD' },
  { id: 'profit-loss', label: 'Profit & Loss' },
  { id: 'discount', label: 'Discount' },
  { id: 'gst', label: 'Tax & GST' },
];

const COMPOUNDING_OPTIONS: { id: CompoundingFrequency; label: string }[] = [
  { id: 'annual', label: 'Annual (1x)' },
  { id: 'half-yearly', label: 'Half-Yearly (2x)' },
  { id: 'quarterly', label: 'Quarterly (4x)' },
  { id: 'monthly', label: 'Monthly (12x)' },
];

const GST_PRESETS = ['0', '5', '12', '18', '28'] as const;

export function FinancialView({
  categoryId,
  categoryName,
  initialTopic,
  lockTopic = false,
}: FinancialViewProps) {
  const { colors, recordCalculation } = useAppContext();

  const [topic, setTopic] = useState<FinancialTopicId>(
    (FINANCIAL_TOPICS.some((t) => t.id === initialTopic)
      ? initialTopic
      : 'simple-interest') as FinancialTopicId
  );
  const [outcome, setOutcome] = useState<PhysicsOutcome | null>(null);
  const [emiOutcome, setEmiOutcome] = useState<EmiOutcome | null>(null);
  const [showSchedule, setShowSchedule] = useState(false);
  const [showAllScheduleRows, setShowAllScheduleRows] = useState(false);

  // Simple Interest
  const [siUnknown, setSiUnknown] = useState<SimpleInterestUnknown>('interest');
  const [siPrincipal, setSiPrincipal] = useState('10000');
  const [siRate, setSiRate] = useState('8');
  const [siTime, setSiTime] = useState('2');
  const [siInterest, setSiInterest] = useState('1600');

  // Compound Interest
  const [ciUnknown, setCiUnknown] = useState<CompoundUnknown>('amount');
  const [ciFreq, setCiFreq] = useState<CompoundingFrequency>('quarterly');
  const [ciPrincipal, setCiPrincipal] = useState('10000');
  const [ciRate, setCiRate] = useState('8');
  const [ciTime, setCiTime] = useState('3');
  const [ciAmount, setCiAmount] = useState('12682.42');

  // EMI & Loan
  const [loanPrincipal, setLoanPrincipal] = useState('500000');
  const [loanRate, setLoanRate] = useState('9.5');
  const [loanTenure, setLoanTenure] = useState('5');
  const [loanTenureUnit, setLoanTenureUnit] = useState<'years' | 'months'>('years');
  const [loanPaidMonths, setLoanPaidMonths] = useState('12');

  // Savings
  const [savingsMode, setSavingsMode] = useState<SavingsMode>('future');
  const [savingsMonthly, setSavingsMonthly] = useState('5000');
  const [savingsTarget, setSavingsTarget] = useState('500000');
  const [savingsRate, setSavingsRate] = useState('6');
  const [savingsYears, setSavingsYears] = useState('5');

  // SIP
  const [sipMonthly, setSipMonthly] = useState('5000');
  const [sipRate, setSipRate] = useState('12');
  const [sipYears, setSipYears] = useState('10');

  // FD & RD
  const [depositKind, setDepositKind] = useState<'fd' | 'rd'>('fd');
  const [fdPrincipal, setFdPrincipal] = useState('100000');
  const [rdMonthly, setRdMonthly] = useState('5000');
  const [depositRate, setDepositRate] = useState('7');
  const [fdYears, setFdYears] = useState('3');
  const [rdMonths, setRdMonths] = useState('36');
  const [depositFreq, setDepositFreq] = useState<CompoundingFrequency>('quarterly');

  // Profit & Loss
  const [costPrice, setCostPrice] = useState('800');
  const [sellingPrice, setSellingPrice] = useState('1000');

  // Discount
  const [origPrice, setOrigPrice] = useState('2500');
  const [discountPct, setDiscountPct] = useState('20');

  // Tax & GST
  const [gstMode, setGstMode] = useState<'exclusive' | 'inclusive'>('exclusive');
  const [gstAmount, setGstAmount] = useState('1000');
  const [gstRate, setGstRate] = useState('18');

  const clearOutcomes = () => {
    setOutcome(null);
    setEmiOutcome(null);
    setShowSchedule(false);
    setShowAllScheduleRows(false);
  };

  const selectTopic = (next: FinancialTopicId) => {
    setTopic(next);
    clearOutcomes();
  };

  const handleCalculate = () => {
    if (topic === 'emi' || topic === 'loan') {
      const res = calculateEmiAndLoan(
        loanPrincipal,
        loanRate,
        loanTenure,
        loanTenureUnit,
        topic === 'loan' ? loanPaidMonths : undefined,
      );
      setOutcome(null);
      setEmiOutcome(res);
      setShowAllScheduleRows(false);
      if (res.ok) {
        const resultStr =
          topic === 'loan' && res.remainingAfterPaid !== undefined
            ? `EMI ${formatMoney(res.monthlyEmi)} | Balance ${formatMoney(res.remainingAfterPaid)}`
            : `EMI ${formatMoney(res.monthlyEmi)}/mo`;
        void recordCalculation({
          expression: `${topic === 'emi' ? 'EMI' : 'Loan'} P=${loanPrincipal}, r=${loanRate}%, n=${loanTenure} ${loanTenureUnit}`,
          result: resultStr,
          categoryId,
          categoryName,
        });
      }
      return;
    }

    let res: PhysicsOutcome;
    switch (topic) {
      case 'simple-interest':
        res = solveSimpleInterest(siUnknown, {
          principal: siPrincipal,
          rate: siRate,
          time: siTime,
          interest: siInterest,
        });
        break;
      case 'compound-interest':
        res = solveCompoundInterest(ciUnknown, ciFreq, {
          principal: ciPrincipal,
          rate: ciRate,
          time: ciTime,
          amount: ciAmount,
        });
        break;
      case 'savings':
        res = solveSavings(savingsMode, {
          monthly: savingsMonthly,
          target: savingsTarget,
          rate: savingsRate,
          years: savingsYears,
        });
        break;
      case 'sip':
        res = solveSip(sipMonthly, sipRate, sipYears);
        break;
      case 'fd-rd':
        res =
          depositKind === 'fd'
            ? solveFixedDeposit(fdPrincipal, depositRate, fdYears, depositFreq)
            : solveRecurringDeposit(rdMonthly, depositRate, rdMonths, depositFreq);
        break;
      case 'profit-loss':
        res = solveProfitAndLoss(costPrice, sellingPrice);
        break;
      case 'discount':
        res = solveDiscount(origPrice, discountPct);
        break;
      case 'gst':
        res = solveGst(gstMode, gstAmount, gstRate);
        break;
    }

    setEmiOutcome(null);
    setOutcome(res);
    if (res.ok) {
      void recordCalculation({
        expression: `${res.formula} (${res.substituted})`,
        result: res.formattedResult.includes(res.unit)
          ? res.formattedResult
          : `${res.formattedResult} ${res.unit}`,
        categoryId,
        categoryName,
      });
    }
  };

  const disclaimerText =
    topic === 'savings' || topic === 'sip' || topic === 'fd-rd'
      ? 'Runs offline using your assumed interest/return rate. Estimates are mathematical projections, not live market rates or guaranteed returns.'
      : 'All financial calculations run offline on your device using your entered values.';

  return (
    <View style={styles.container}>
      {!lockTopic ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}>
          {FINANCIAL_TOPICS.map((t) => {
            const active = topic === t.id;
            return (
              <Pressable
                key={t.id}
                onPress={() => selectTopic(t.id)}
                style={[
                  styles.topicChip,
                  {
                    backgroundColor: active ? colors.primary : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.topicChipText,
                    { color: active ? colors.primaryText : colors.textSecondary },
                  ]}>
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}>
        {topic === 'simple-interest' ? (
          <>
            <OptionPills
              label="Solve For"
              options={[
                { id: 'interest', label: 'Interest (SI)' },
                { id: 'principal', label: 'Principal (P)' },
                { id: 'rate', label: 'Rate (R %)' },
                { id: 'time', label: 'Time (T yrs)' },
              ]}
              selected={siUnknown}
              onSelect={(v) => {
                setSiUnknown(v);
                clearOutcomes();
              }}
              colors={colors}
            />
            {siUnknown !== 'principal' ? (
              <Field label="Principal (P)" value={siPrincipal} onChangeText={setSiPrincipal} colors={colors} />
            ) : null}
            {siUnknown !== 'rate' ? (
              <Field label="Annual Rate (%)" value={siRate} onChangeText={setSiRate} colors={colors} />
            ) : null}
            {siUnknown !== 'time' ? (
              <Field label="Time (years)" value={siTime} onChangeText={setSiTime} colors={colors} />
            ) : null}
            {siUnknown !== 'interest' ? (
              <Field label="Simple Interest (SI)" value={siInterest} onChangeText={setSiInterest} colors={colors} />
            ) : null}
          </>
        ) : null}

        {topic === 'compound-interest' ? (
          <>
            <OptionPills
              label="Solve For"
              options={[
                { id: 'amount', label: 'Final Amount' },
                { id: 'principal', label: 'Principal (P)' },
                { id: 'rate', label: 'Rate (R %)' },
                { id: 'time', label: 'Time (yrs)' },
              ]}
              selected={ciUnknown}
              onSelect={(v) => {
                setCiUnknown(v);
                clearOutcomes();
              }}
              colors={colors}
            />
            <OptionPills
              label="Compounding Frequency"
              options={COMPOUNDING_OPTIONS}
              selected={ciFreq}
              onSelect={(v) => {
                setCiFreq(v);
                clearOutcomes();
              }}
              colors={colors}
            />
            {ciUnknown !== 'principal' ? (
              <Field label="Principal (P)" value={ciPrincipal} onChangeText={setCiPrincipal} colors={colors} />
            ) : null}
            {ciUnknown !== 'rate' ? (
              <Field label="Annual Rate (%)" value={ciRate} onChangeText={setCiRate} colors={colors} />
            ) : null}
            {ciUnknown !== 'time' ? (
              <Field label="Time (years)" value={ciTime} onChangeText={setCiTime} colors={colors} />
            ) : null}
            {ciUnknown !== 'amount' ? (
              <Field label="Final Amount (A)" value={ciAmount} onChangeText={setCiAmount} colors={colors} />
            ) : null}
          </>
        ) : null}

        {topic === 'emi' || topic === 'loan' ? (
          <>
            <Field label="Loan Amount (Principal)" value={loanPrincipal} onChangeText={setLoanPrincipal} colors={colors} />
            <Field label="Annual Interest Rate (%)" value={loanRate} onChangeText={setLoanRate} colors={colors} />
            <OptionPills
              label="Tenure Unit"
              options={[
                { id: 'years', label: 'Years' },
                { id: 'months', label: 'Months' },
              ]}
              selected={loanTenureUnit}
              onSelect={(v) => {
                setLoanTenureUnit(v);
                clearOutcomes();
              }}
              colors={colors}
            />
            <Field
              label={`Loan Tenure (${loanTenureUnit})`}
              value={loanTenure}
              onChangeText={setLoanTenure}
              colors={colors}
            />
            {topic === 'loan' ? (
              <Field
                label="Installments Paid So Far (months)"
                value={loanPaidMonths}
                onChangeText={setLoanPaidMonths}
                colors={colors}
              />
            ) : null}
          </>
        ) : null}

        {topic === 'savings' ? (
          <>
            <OptionPills
              label="Calculate"
              options={[
                { id: 'future', label: 'Future Savings' },
                { id: 'monthly-needed', label: 'Required Monthly' },
                { id: 'time-needed', label: 'Time to Target' },
              ]}
              selected={savingsMode}
              onSelect={(v) => {
                setSavingsMode(v);
                clearOutcomes();
              }}
              colors={colors}
            />
            {savingsMode !== 'monthly-needed' ? (
              <Field label="Monthly Savings" value={savingsMonthly} onChangeText={setSavingsMonthly} colors={colors} />
            ) : null}
            {savingsMode !== 'future' ? (
              <Field label="Target Savings Amount" value={savingsTarget} onChangeText={setSavingsTarget} colors={colors} />
            ) : null}
            <Field label="Assumed Annual Return (%)" value={savingsRate} onChangeText={setSavingsRate} colors={colors} />
            {savingsMode !== 'time-needed' ? (
              <Field label="Duration (years)" value={savingsYears} onChangeText={setSavingsYears} colors={colors} />
            ) : null}
          </>
        ) : null}

        {topic === 'sip' ? (
          <>
            <Field label="Monthly Investment (SIP)" value={sipMonthly} onChangeText={setSipMonthly} colors={colors} />
            <Field label="Expected Annual Return Assumption (%)" value={sipRate} onChangeText={setSipRate} colors={colors} />
            <Field label="Investment Duration (years)" value={sipYears} onChangeText={setSipYears} colors={colors} />
          </>
        ) : null}

        {topic === 'fd-rd' ? (
          <>
            <OptionPills
              label="Deposit Type"
              options={[
                { id: 'fd', label: 'Fixed Deposit (FD)' },
                { id: 'rd', label: 'Recurring Deposit (RD)' },
              ]}
              selected={depositKind}
              onSelect={(v) => {
                setDepositKind(v);
                clearOutcomes();
              }}
              colors={colors}
            />
            <OptionPills
              label={`Compounding (${COMPOUNDING_PERIODS[depositFreq].label})`}
              options={COMPOUNDING_OPTIONS}
              selected={depositFreq}
              onSelect={(v) => {
                setDepositFreq(v);
                clearOutcomes();
              }}
              colors={colors}
            />
            {depositKind === 'fd' ? (
              <>
                <Field label="Deposit Principal" value={fdPrincipal} onChangeText={setFdPrincipal} colors={colors} />
                <Field label="Assumed Annual Interest Rate (%)" value={depositRate} onChangeText={setDepositRate} colors={colors} />
                <Field label="Duration (years)" value={fdYears} onChangeText={setFdYears} colors={colors} />
              </>
            ) : (
              <>
                <Field label="Monthly Installment" value={rdMonthly} onChangeText={setRdMonthly} colors={colors} />
                <Field label="Assumed Annual Interest Rate (%)" value={depositRate} onChangeText={setDepositRate} colors={colors} />
                <Field label="Duration (months)" value={rdMonths} onChangeText={setRdMonths} colors={colors} />
              </>
            )}
          </>
        ) : null}

        {topic === 'profit-loss' ? (
          <>
            <Field label="Cost Price (CP)" value={costPrice} onChangeText={setCostPrice} colors={colors} />
            <Field label="Selling Price (SP)" value={sellingPrice} onChangeText={setSellingPrice} colors={colors} />
          </>
        ) : null}

        {topic === 'discount' ? (
          <>
            <Field label="Original Price" value={origPrice} onChangeText={setOrigPrice} colors={colors} />
            <Field label="Discount (%)" value={discountPct} onChangeText={setDiscountPct} colors={colors} />
          </>
        ) : null}

        {topic === 'gst' ? (
          <>
            <OptionPills
              label="GST Calculation Mode"
              options={[
                { id: 'exclusive', label: 'Add GST (Exclusive)' },
                { id: 'inclusive', label: 'Extract GST (Inclusive)' },
              ]}
              selected={gstMode}
              onSelect={(v) => {
                setGstMode(v);
                clearOutcomes();
              }}
              colors={colors}
            />
            <Field
              label={gstMode === 'exclusive' ? 'Base Amount (Excl. GST)' : 'Total Amount (Incl. GST)'}
              value={gstAmount}
              onChangeText={setGstAmount}
              colors={colors}
            />
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>GST Slab Presets</Text>
              <View style={styles.subChipRow}>
                {GST_PRESETS.map((preset) => {
                  const active = gstRate.trim() === preset;
                  return (
                    <Pressable
                      key={preset}
                      onPress={() => {
                        setGstRate(preset);
                        clearOutcomes();
                      }}
                      style={[
                        styles.subChip,
                        {
                          backgroundColor: active ? colors.primarySoft : colors.backgroundElement,
                          borderColor: active ? colors.primary : colors.border,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.subChipText,
                          { color: active ? colors.primary : colors.textSecondary },
                        ]}>
                        {preset}%
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
            <Field label="Custom GST Rate (%)" value={gstRate} onChangeText={setGstRate} colors={colors} />
          </>
        ) : null}

        <CalculateButton onPress={handleCalculate} />

        <View style={[styles.noteBox, { backgroundColor: colors.backgroundElement }]}>
          <Text style={[styles.noteText, { color: colors.textSecondary }]}>{disclaimerText}</Text>
        </View>
      </View>

      {emiOutcome ? (
        <EmiLoanResultCard
          outcome={emiOutcome}
          isLoanSummary={topic === 'loan'}
          showSchedule={showSchedule}
          onToggleSchedule={() => setShowSchedule((prev) => !prev)}
          showAllRows={showAllScheduleRows}
          onToggleAllRows={() => setShowAllScheduleRows((prev) => !prev)}
        />
      ) : (
        <FormulaResultCard outcome={outcome} />
      )}
    </View>
  );
}

function EmiLoanResultCard({
  outcome,
  isLoanSummary,
  showSchedule,
  onToggleSchedule,
  showAllRows,
  onToggleAllRows,
}: {
  outcome: EmiOutcome;
  isLoanSummary: boolean;
  showSchedule: boolean;
  onToggleSchedule: () => void;
  showAllRows: boolean;
  onToggleAllRows: () => void;
}) {
  const { colors } = useAppContext();
  const motionEnabled = useMotionEnabled();
  const { activeKey: copiedKey, trigger: triggerCopied } = useTransientFlag(1400);
  const copied = copiedKey !== null;

  const chevronRotate = useSharedValue(showSchedule ? 180 : 0);

  useEffect(() => {
    const target = showSchedule ? 180 : 0;
    chevronRotate.value = motionEnabled
      ? withTiming(target, { duration: MOTION_TIMING.quickMs, easing: MOTION_EASING })
      : target;
  }, [chevronRotate, motionEnabled, showSchedule]);

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${chevronRotate.value}deg` }],
  }));

  if (!outcome.ok) {
    return (
      <View
        style={[
          styles.errorCard,
          { backgroundColor: colors.warningSoft, borderColor: colors.warning },
        ]}>
        <Text style={[styles.errorText, { color: colors.warning }]}>{outcome.error}</Text>
      </View>
    );
  }

  const headline =
    isLoanSummary && outcome.remainingAfterPaid !== undefined
      ? `Remaining Balance: ${formatMoney(outcome.remainingAfterPaid)}`
      : `Monthly EMI: ${formatMoney(outcome.monthlyEmi)}`;

  const handleCopy = async () => {
    const summary = [
      `Monthly EMI: ${formatMoney(outcome.monthlyEmi)}`,
      `Total Interest: ${formatMoney(outcome.totalInterest)}`,
      `Total Repayment: ${formatMoney(outcome.totalRepayment)}`,
      ...(outcome.remainingAfterPaid !== undefined
        ? [`Remaining after ${outcome.paidMonths} mo: ${formatMoney(outcome.remainingAfterPaid)}`]
        : []),
    ].join('\n');
    await Clipboard.setStringAsync(summary);
    triggerCopied('emi');
  };

  const visibleRows = showAllRows ? outcome.schedule : outcome.schedule.slice(0, 12);

  return (
    <Animated.View
      layout={motionEnabled ? LinearTransition.duration(MOTION_TIMING.cardMs) : undefined}
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}>
      <View style={styles.topRow}>
        <View style={[styles.formulaPill, { backgroundColor: colors.primarySoft }]}>
          <Text style={[styles.formulaText, { color: colors.primary }]}>{outcome.formula}</Text>
        </View>
        <Pressable
          onPress={() => void handleCopy()}
          style={[
            styles.copyBtn,
            { backgroundColor: copied ? colors.successSoft : colors.backgroundElement },
          ]}>
          {copied ? (
            <Check size={14} color={colors.success} />
          ) : (
            <Copy size={14} color={colors.textSecondary} />
          )}
          <Text
            style={[
              styles.copyText,
              { color: copied ? colors.success : colors.textSecondary },
            ]}>
            {copied ? 'Copied' : 'Copy'}
          </Text>
        </Pressable>
      </View>

      <Text style={[styles.emiHeadline, { color: colors.text }]} selectable>
        {headline}
      </Text>

      <View style={[styles.summaryGrid, { borderTopColor: colors.borderSubtle }]}>
        <SummaryRow label="Monthly EMI" value={formatMoney(outcome.monthlyEmi)} colors={colors} />
        <SummaryRow label="Tenure" value={`${outcome.totalMonths} months`} colors={colors} />
        <SummaryRow label="Total Interest" value={formatMoney(outcome.totalInterest)} colors={colors} />
        <SummaryRow label="Total Repayment" value={formatMoney(outcome.totalRepayment)} colors={colors} />
        {outcome.remainingAfterPaid !== undefined ? (
          <SummaryRow
            label={`Balance After ${outcome.paidMonths} mo`}
            value={formatMoney(outcome.remainingAfterPaid)}
            colors={colors}
          />
        ) : null}
      </View>

      <Pressable
        onPress={onToggleSchedule}
        style={[
          styles.scheduleToggle,
          { backgroundColor: colors.backgroundElement, borderColor: colors.border },
        ]}>
        <Text style={[styles.scheduleToggleText, { color: colors.primary }]}>
          {showSchedule
            ? 'Hide Amortization Schedule'
            : `View Amortization Schedule (${outcome.schedule.length} months)`}
        </Text>
        <Animated.View style={chevronStyle}>
          <ChevronDown size={16} color={colors.primary} />
        </Animated.View>
      </Pressable>

      {showSchedule ? (
        <Animated.View
          entering={motionEnabled ? FadeIn.duration(MOTION_TIMING.cardMs) : undefined}
          exiting={motionEnabled ? FadeOut.duration(MOTION_TIMING.quickMs) : undefined}
          style={[styles.scheduleWrap, { borderColor: colors.border }]}>
          <View style={[styles.scheduleHeader, { backgroundColor: colors.backgroundElement }]}>
            <Text style={[styles.colMo, styles.colHeaderText, { color: colors.textSecondary }]}>Mo</Text>
            <Text style={[styles.colNum, styles.colHeaderText, { color: colors.textSecondary }]}>Principal</Text>
            <Text style={[styles.colNum, styles.colHeaderText, { color: colors.textSecondary }]}>Interest</Text>
            <Text style={[styles.colNum, styles.colHeaderText, { color: colors.textSecondary }]}>Balance</Text>
          </View>
          {visibleRows.map((row) => (
            <View
              key={row.month}
              style={[styles.scheduleRow, { borderTopColor: colors.borderSubtle }]}>
              <Text style={[styles.colMo, styles.colCellText, { color: colors.textSecondary }]}>
                {row.month}
              </Text>
              <Text style={[styles.colNum, styles.colCellText, { color: colors.text }]}>
                {row.principalPaid.toFixed(2)}
              </Text>
              <Text style={[styles.colNum, styles.colCellText, { color: colors.text }]}>
                {row.interestPaid.toFixed(2)}
              </Text>
              <Text style={[styles.colNum, styles.colCellText, { color: colors.text }]}>
                {row.remainingBalance.toFixed(2)}
              </Text>
            </View>
          ))}
          {outcome.schedule.length > 12 ? (
            <Pressable
              onPress={onToggleAllRows}
              style={[styles.moreRowsBtn, { borderTopColor: colors.borderSubtle }]}>
              <Text style={[styles.moreRowsText, { color: colors.primary }]}>
                {showAllRows
                  ? 'Show First 12 Months Only'
                  : `Show All ${outcome.schedule.length} Months`}
              </Text>
            </Pressable>
          ) : null}
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}

function SummaryRow({
  label,
  value,
  colors,
}: {
  label: string;
  value: string;
  colors: ReturnType<typeof useAppContext>['colors'];
}) {
  return (
    <View style={styles.extraRow}>
      <Text style={[styles.extraLabel, { color: colors.textSecondary }]}>{label}</Text>
      <Text style={[styles.extraVal, { color: colors.text }]} selectable>
        {value}
      </Text>
    </View>
  );
}

function OptionPills<T extends string>({
  label,
  options,
  selected,
  onSelect,
  colors,
}: {
  label: string;
  options: readonly { id: T; label: string }[];
  selected: T;
  onSelect: (id: T) => void;
  colors: ReturnType<typeof useAppContext>['colors'];
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{label}</Text>
      <View style={styles.subChipRow}>
        {options.map((opt) => {
          const active = selected === opt.id;
          return (
            <Pressable
              key={opt.id}
              onPress={() => onSelect(opt.id)}
              style={[
                styles.subChip,
                {
                  backgroundColor: active ? colors.primarySoft : colors.backgroundElement,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}>
              <Text
                style={[
                  styles.subChipText,
                  { color: active ? colors.primary : colors.textSecondary },
                ]}>
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function Field({
  label,
  value,
  onChangeText,
  colors,
}: {
  label: string;
  value: string;
  onChangeText: (val: string) => void;
  colors: ReturnType<typeof useAppContext>['colors'];
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        keyboardType="numeric"
        placeholderTextColor={colors.textMuted}
        style={[
          styles.textInput,
          {
            color: colors.text,
            backgroundColor: colors.backgroundElement,
            borderColor: colors.border,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  chipsRow: {
    gap: 8,
    paddingRight: Spacing.two,
  },
  topicChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  topicChipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  card: {
    padding: 14,
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: 10,
  },
  fieldGroup: {
    gap: 5,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  subChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  subChip: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  subChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  textInput: {
    minHeight: 44,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 15,
    fontWeight: '600',
    fontFamily: Fonts.mono,
  },
  calcButton: {
    paddingVertical: 13,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  calcButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },
  noteBox: {
    padding: 10,
    borderRadius: Radius.md,
  },
  noteText: {
    fontSize: 11.5,
    lineHeight: 16,
  },
  errorCard: {
    padding: 14,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '600',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  formulaPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
    flexShrink: 1,
  },
  formulaText: {
    fontSize: 12,
    fontWeight: '700',
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.md,
  },
  copyText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emiHeadline: {
    fontSize: 21,
    fontWeight: '700',
    fontFamily: Fonts.mono,
  },
  summaryGrid: {
    borderTopWidth: 1,
    paddingTop: 8,
    gap: 5,
  },
  extraRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  extraLabel: {
    fontSize: 12.5,
  },
  extraVal: {
    fontSize: 12.5,
    fontWeight: '700',
    fontFamily: Fonts.mono,
  },
  scheduleToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: Radius.md,
    borderWidth: 1,
    marginTop: 2,
  },
  scheduleToggleText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  scheduleWrap: {
    borderWidth: 1,
    borderRadius: Radius.md,
    overflow: 'hidden',
  },
  scheduleHeader: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingVertical: 7,
  },
  scheduleRow: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderTopWidth: 1,
  },
  colMo: {
    width: 34,
  },
  colNum: {
    flex: 1,
    textAlign: 'right',
  },
  colHeaderText: {
    fontSize: 11,
    fontWeight: '700',
  },
  colCellText: {
    fontSize: 11,
    fontFamily: Fonts.mono,
  },
  moreRowsBtn: {
    paddingVertical: 9,
    alignItems: 'center',
    borderTopWidth: 1,
  },
  moreRowsText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
