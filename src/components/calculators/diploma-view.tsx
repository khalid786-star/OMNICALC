import { Plus, Trash2 } from 'lucide-react-native';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { FormulaResultCard } from '@/components/calculators/formula-result-card';
import { CalculateButton } from '@/components/ui/calculate-button';
import { TactilePressable as Pressable } from '@/components/ui/tactile-pressable';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import {
  calculateAttendance,
  calculateDiplomaMarks,
  calculateInternalExternalMarks,
  calculateStudyPerformance,
  calculateWeightedGpa,
  convertCgpaToPercentage,
  type GpaEntryInput,
  type InternalExternalOutcome,
  type InternalExternalSubjectInput,
  type MarksOutcome,
  type PhysicsOutcome,
  type SubjectMarksInput,
} from '@/engines/diploma-engine';
import { formatPhysicsNumber } from '@/engines/physics-engine';

interface DiplomaViewProps {
  categoryId: string;
  categoryName: string;
  initialTopic?: string;
  lockTopic?: boolean;
}

type DiplomaTopicId = 'marks' | 'attendance' | 'gpa' | 'internal-external' | 'performance';
type GpaSubMode = 'sgpa' | 'cgpa' | 'convert';

const DIPLOMA_TOPICS: { id: DiplomaTopicId; label: string }[] = [
  { id: 'marks', label: 'Marks' },
  { id: 'attendance', label: 'Attendance' },
  { id: 'gpa', label: 'GPA / CGPA' },
  { id: 'internal-external', label: 'Internal / External' },
  { id: 'performance', label: 'Study Performance' },
];

export function DiplomaView({
  categoryId,
  categoryName,
  initialTopic,
  lockTopic = false,
}: DiplomaViewProps) {
  const { colors, decimalPrecision, recordCalculation } = useAppContext();

  const [topic, setTopic] = useState<DiplomaTopicId>(
    (DIPLOMA_TOPICS.some((t) => t.id === initialTopic) ? initialTopic : 'marks') as DiplomaTopicId
  );
  const [outcome, setOutcome] = useState<PhysicsOutcome | null>(null);
  const [marksOutcome, setMarksOutcome] = useState<MarksOutcome | null>(null);
  const [ieOutcome, setIeOutcome] = useState<InternalExternalOutcome | null>(null);

  // 1 & 5: Subjects list for Marks & Performance
  const [subjects, setSubjects] = useState<SubjectMarksInput[]>([
    { name: 'Mathematics', obtained: '82', maximum: '100' },
    { name: 'Physics', obtained: '74', maximum: '100' },
    { name: 'Engineering Drawing', obtained: '88', maximum: '100' },
  ]);
  const [targetOverallPct, setTargetOverallPct] = useState('85');
  const [upcomingMax, setUpcomingMax] = useState('100');

  // 2: Attendance
  const [attAttended, setAttAttended] = useState('54');
  const [attTotal, setAttTotal] = useState('68');
  const [attTarget, setAttTarget] = useState('75');

  // 3: GPA / CGPA
  const [gpaSub, setGpaSub] = useState<GpaSubMode>('sgpa');
  const [gpaRows, setGpaRows] = useState<GpaEntryInput[]>([
    { label: 'Course 1', credits: '4', gradePoint: '9' },
    { label: 'Course 2', credits: '3', gradePoint: '8' },
    { label: 'Course 3', credits: '3', gradePoint: '8.5' },
  ]);
  const [cgpaInput, setCgpaInput] = useState('8.4');
  const [cgpaMult, setCgpaMult] = useState('9.5');
  const [cgpaOffset, setCgpaOffset] = useState('0');

  // 4: Internal & External
  const [ieSubjects, setIeSubjects] = useState<InternalExternalSubjectInput[]>([
    {
      name: 'Subject 1',
      internalObtained: '18',
      internalMax: '20',
      externalObtained: '62',
      externalMax: '80',
    },
    {
      name: 'Subject 2',
      internalObtained: '16',
      internalMax: '20',
      externalObtained: '58',
      externalMax: '80',
    },
  ]);
  const [minIntPct, setMinIntPct] = useState('');
  const [minExtPct, setMinExtPct] = useState('');
  const [minCombPct, setMinCombPct] = useState('');

  const selectTopic = (next: DiplomaTopicId) => {
    setTopic(next);
    setOutcome(null);
    setMarksOutcome(null);
    setIeOutcome(null);
  };

  const handleCalculate = () => {
    setOutcome(null);
    setMarksOutcome(null);
    setIeOutcome(null);

    if (topic === 'marks') {
      const res = calculateDiplomaMarks(subjects, Math.min(decimalPrecision, 2));
      setMarksOutcome(res);
      if (res.ok) {
        void recordCalculation({
          expression: `Marks (${res.subjects.length} subjects)`,
          result: `${res.totalObtained}/${res.totalMaximum} (${res.formattedOverall})`,
          categoryId,
          categoryName,
        });
      }
      return;
    }

    if (topic === 'internal-external') {
      const res = calculateInternalExternalMarks(ieSubjects, {
        minInternalPercent: minIntPct,
        minExternalPercent: minExtPct,
        minCombinedPercent: minCombPct,
      });
      setIeOutcome(res);
      if (res.ok) {
        void recordCalculation({
          expression: `Internal/External (${res.subjects.length} subjects)`,
          result: `${res.totalCombinedObtained}/${res.totalCombinedMax} (${formatPhysicsNumber(res.overallPercent, 2)}%)`,
          categoryId,
          categoryName,
        });
      }
      return;
    }

    let res: PhysicsOutcome;
    if (topic === 'attendance') {
      res = calculateAttendance(attAttended, attTotal, attTarget, Math.min(decimalPrecision, 2));
    } else if (topic === 'gpa') {
      if (gpaSub === 'convert') {
        res = convertCgpaToPercentage(cgpaInput, cgpaMult, cgpaOffset, Math.min(decimalPrecision, 2));
      } else {
        res = calculateWeightedGpa(gpaSub, gpaRows, Math.min(decimalPrecision, 2));
      }
    } else {
      res = calculateStudyPerformance(
        subjects,
        targetOverallPct,
        upcomingMax,
        Math.min(decimalPrecision, 2)
      );
    }

    setOutcome(res);
    if (res.ok) {
      void recordCalculation({
        expression: `${res.formula} (${res.substituted})`,
        result: res.formattedResult,
        categoryId,
        categoryName,
      });
    }
  };

  return (
    <View style={styles.container}>
      {!lockTopic ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}>
          {DIPLOMA_TOPICS.map((t) => {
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
        {(topic === 'marks' || topic === 'performance') ? (
          <>
            <View style={styles.rowHeader}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                Subjects ({subjects.length})
              </Text>
              <Pressable
                onPress={() =>
                  setSubjects((prev) => [
                    ...prev,
                    { name: `Subject ${prev.length + 1}`, obtained: '', maximum: '100' },
                  ])
                }
                style={[styles.addBtn, { backgroundColor: colors.primarySoft }]}>
                <Plus size={14} color={colors.primary} />
                <Text style={[styles.addBtnText, { color: colors.primary }]}>Add Subject</Text>
              </Pressable>
            </View>

            {subjects.map((sub, idx) => (
              <View
                key={`sub-${idx}`}
                style={[
                  styles.subjectRowBox,
                  { backgroundColor: colors.backgroundElement, borderColor: colors.border },
                ]}>
                <View style={styles.subjectTopRow}>
                  <TextInput
                    value={sub.name}
                    onChangeText={(val) =>
                      setSubjects((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, name: val } : item))
                      )
                    }
                    placeholder={`Subject ${idx + 1}`}
                    placeholderTextColor={colors.textMuted}
                    style={[styles.nameInput, { color: colors.text }]}
                  />
                  {subjects.length > 1 ? (
                    <Pressable
                      onPress={() =>
                        setSubjects((prev) => prev.filter((_, i) => i !== idx))
                      }
                      hitSlop={8}>
                      <Trash2 size={16} color={colors.textMuted} />
                    </Pressable>
                  ) : null}
                </View>

                <View style={styles.twoCol}>
                  <View style={styles.flexOne}>
                    <SmallNumField
                      label="Obtained"
                      value={sub.obtained}
                      onChangeText={(val) =>
                        setSubjects((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, obtained: val } : item))
                        )
                      }
                      colors={colors}
                    />
                  </View>
                  <View style={styles.flexOne}>
                    <SmallNumField
                      label="Max Marks"
                      value={sub.maximum}
                      onChangeText={(val) =>
                        setSubjects((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, maximum: val } : item))
                        )
                      }
                      colors={colors}
                    />
                  </View>
                </View>
              </View>
            ))}

            {topic === 'performance' ? (
              <View style={styles.twoCol}>
                <View style={styles.flexOne}>
                  <SmallNumField
                    label="Target Overall %"
                    value={targetOverallPct}
                    onChangeText={setTargetOverallPct}
                    colors={colors}
                  />
                </View>
                <View style={styles.flexOne}>
                  <SmallNumField
                    label="Upcoming Max Marks"
                    value={upcomingMax}
                    onChangeText={setUpcomingMax}
                    colors={colors}
                  />
                </View>
              </View>
            ) : null}
          </>
        ) : null}

        {topic === 'attendance' ? (
          <>
            <View style={styles.twoCol}>
              <View style={styles.flexOne}>
                <SmallNumField
                  label="Classes Attended"
                  value={attAttended}
                  onChangeText={setAttAttended}
                  colors={colors}
                />
              </View>
              <View style={styles.flexOne}>
                <SmallNumField
                  label="Total Classes"
                  value={attTotal}
                  onChangeText={setAttTotal}
                  colors={colors}
                />
              </View>
            </View>
            <SmallNumField
              label="Target Attendance (%)"
              value={attTarget}
              onChangeText={setAttTarget}
              colors={colors}
            />
          </>
        ) : null}

        {topic === 'gpa' ? (
          <>
            <OptionPills
              label="Mode"
              options={[
                { id: 'sgpa', label: 'SGPA' },
                { id: 'cgpa', label: 'CGPA' },
                { id: 'convert', label: 'CGPA → %' },
              ]}
              selected={gpaSub}
              onSelect={(v) => {
                setGpaSub(v);
                setOutcome(null);
              }}
              colors={colors}
            />

            {gpaSub === 'convert' ? (
              <>
                <SmallNumField label="CGPA (0–10)" value={cgpaInput} onChangeText={setCgpaInput} colors={colors} />
                <View style={styles.twoCol}>
                  <View style={styles.flexOne}>
                    <SmallNumField
                      label="Multiplier (e.g. 9.5 or 10)"
                      value={cgpaMult}
                      onChangeText={setCgpaMult}
                      colors={colors}
                    />
                  </View>
                  <View style={styles.flexOne}>
                    <SmallNumField
                      label="Offset (e.g. 0 or -7.5)"
                      value={cgpaOffset}
                      onChangeText={setCgpaOffset}
                      colors={colors}
                    />
                  </View>
                </View>
              </>
            ) : (
              <>
                <View style={styles.rowHeader}>
                  <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                    {gpaSub === 'sgpa' ? 'Courses' : 'Semesters'} ({gpaRows.length})
                  </Text>
                  <Pressable
                    onPress={() =>
                      setGpaRows((prev) => [
                        ...prev,
                        {
                          label:
                            gpaSub === 'sgpa'
                              ? `Course ${prev.length + 1}`
                              : `Semester ${prev.length + 1}`,
                          credits: '3',
                          gradePoint: '8',
                        },
                      ])
                    }
                    style={[styles.addBtn, { backgroundColor: colors.primarySoft }]}>
                    <Plus size={14} color={colors.primary} />
                    <Text style={[styles.addBtnText, { color: colors.primary }]}>Add Row</Text>
                  </Pressable>
                </View>

                {gpaRows.map((row, idx) => (
                  <View
                    key={`gpa-${idx}`}
                    style={[
                      styles.subjectRowBox,
                      { backgroundColor: colors.backgroundElement, borderColor: colors.border },
                    ]}>
                    <View style={styles.subjectTopRow}>
                      <TextInput
                        value={row.label}
                        onChangeText={(val) =>
                          setGpaRows((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, label: val } : item))
                          )
                        }
                        placeholder={gpaSub === 'sgpa' ? `Course ${idx + 1}` : `Semester ${idx + 1}`}
                        placeholderTextColor={colors.textMuted}
                        style={[styles.nameInput, { color: colors.text }]}
                      />
                      {gpaRows.length > 1 ? (
                        <Pressable
                          onPress={() => setGpaRows((prev) => prev.filter((_, i) => i !== idx))}
                          hitSlop={8}>
                          <Trash2 size={16} color={colors.textMuted} />
                        </Pressable>
                      ) : null}
                    </View>
                    <View style={styles.twoCol}>
                      <View style={styles.flexOne}>
                        <SmallNumField
                          label="Credits"
                          value={row.credits}
                          onChangeText={(val) =>
                            setGpaRows((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, credits: val } : item))
                            )
                          }
                          colors={colors}
                        />
                      </View>
                      <View style={styles.flexOne}>
                        <SmallNumField
                          label={gpaSub === 'sgpa' ? 'Grade Point (0–10)' : 'SGPA (0–10)'}
                          value={row.gradePoint}
                          onChangeText={(val) =>
                            setGpaRows((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, gradePoint: val } : item
                              )
                            )
                          }
                          colors={colors}
                        />
                      </View>
                    </View>
                  </View>
                ))}
              </>
            )}

            <View style={[styles.noteBox, { backgroundColor: colors.backgroundElement }]}>
              <Text style={[styles.noteText, { color: colors.textSecondary }]}>
                Note: Official SBTET and institutional grading/conversion rules vary by scheme and
                regulation. Always confirm the official formula for your syllabus.
              </Text>
            </View>
          </>
        ) : null}

        {topic === 'internal-external' ? (
          <>
            <View style={styles.rowHeader}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                Subjects ({ieSubjects.length})
              </Text>
              <Pressable
                onPress={() =>
                  setIeSubjects((prev) => [
                    ...prev,
                    {
                      name: `Subject ${prev.length + 1}`,
                      internalObtained: '15',
                      internalMax: '20',
                      externalObtained: '55',
                      externalMax: '80',
                    },
                  ])
                }
                style={[styles.addBtn, { backgroundColor: colors.primarySoft }]}>
                <Plus size={14} color={colors.primary} />
                <Text style={[styles.addBtnText, { color: colors.primary }]}>Add Subject</Text>
              </Pressable>
            </View>

            {ieSubjects.map((sub, idx) => (
              <View
                key={`ie-${idx}`}
                style={[
                  styles.subjectRowBox,
                  { backgroundColor: colors.backgroundElement, borderColor: colors.border },
                ]}>
                <View style={styles.subjectTopRow}>
                  <TextInput
                    value={sub.name}
                    onChangeText={(val) =>
                      setIeSubjects((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, name: val } : item))
                      )
                    }
                    placeholder={`Subject ${idx + 1}`}
                    placeholderTextColor={colors.textMuted}
                    style={[styles.nameInput, { color: colors.text }]}
                  />
                  {ieSubjects.length > 1 ? (
                    <Pressable
                      onPress={() => setIeSubjects((prev) => prev.filter((_, i) => i !== idx))}
                      hitSlop={8}>
                      <Trash2 size={16} color={colors.textMuted} />
                    </Pressable>
                  ) : null}
                </View>

                <View style={styles.twoCol}>
                  <View style={styles.flexOne}>
                    <SmallNumField
                      label="Internal Obt."
                      value={sub.internalObtained}
                      onChangeText={(val) =>
                        setIeSubjects((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, internalObtained: val } : item
                          )
                        )
                      }
                      colors={colors}
                    />
                  </View>
                  <View style={styles.flexOne}>
                    <SmallNumField
                      label="Internal Max"
                      value={sub.internalMax}
                      onChangeText={(val) =>
                        setIeSubjects((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, internalMax: val } : item))
                        )
                      }
                      colors={colors}
                    />
                  </View>
                </View>

                <View style={styles.twoCol}>
                  <View style={styles.flexOne}>
                    <SmallNumField
                      label="External Obt."
                      value={sub.externalObtained}
                      onChangeText={(val) =>
                        setIeSubjects((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, externalObtained: val } : item
                          )
                        )
                      }
                      colors={colors}
                    />
                  </View>
                  <View style={styles.flexOne}>
                    <SmallNumField
                      label="External Max"
                      value={sub.externalMax}
                      onChangeText={(val) =>
                        setIeSubjects((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, externalMax: val } : item))
                        )
                      }
                      colors={colors}
                    />
                  </View>
                </View>
              </View>
            ))}

            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
              Optional Passing Rules (% thresholds — leave blank to omit pass/fail)
            </Text>
            <View style={styles.row3}>
              <View style={styles.flexOne}>
                <SmallNumField
                  label="Min Int %"
                  value={minIntPct}
                  onChangeText={setMinIntPct}
                  placeholder="Optional"
                  colors={colors}
                />
              </View>
              <View style={styles.flexOne}>
                <SmallNumField
                  label="Min Ext %"
                  value={minExtPct}
                  onChangeText={setMinExtPct}
                  placeholder="Optional"
                  colors={colors}
                />
              </View>
              <View style={styles.flexOne}>
                <SmallNumField
                  label="Min Total %"
                  value={minCombPct}
                  onChangeText={setMinCombPct}
                  placeholder="Optional"
                  colors={colors}
                />
              </View>
            </View>
          </>
        ) : null}

        <CalculateButton onPress={handleCalculate} />
      </View>

      {/* Marks Result */}
      {marksOutcome ? (
        !marksOutcome.ok ? (
          <ErrorBox message={marksOutcome.error} colors={colors} />
        ) : (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}>
            <Text style={[styles.formulaBadgeText, { color: colors.primary }]}>
              {marksOutcome.formula}
            </Text>
            <Text style={[styles.bigResult, { color: colors.text }]}>
              {`${marksOutcome.totalObtained} / ${marksOutcome.totalMaximum}  (${marksOutcome.formattedOverall})`}
            </Text>
            {marksOutcome.subjects.map((sub, i) => (
              <View
                key={`res-sub-${i}`}
                style={[styles.breakdownRow, { borderTopColor: colors.border }]}>
                <Text style={[styles.breakdownName, { color: colors.text }]}>{sub.name}</Text>
                <Text style={[styles.breakdownVal, { color: colors.textSecondary }]}>
                  {`${sub.obtained}/${sub.maximum} (${formatPhysicsNumber(sub.percentage, 2)}%)`}
                </Text>
              </View>
            ))}
          </View>
        )
      ) : null}

      {/* Internal/External Result */}
      {ieOutcome ? (
        !ieOutcome.ok ? (
          <ErrorBox message={ieOutcome.error} colors={colors} />
        ) : (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}>
            <Text style={[styles.formulaBadgeText, { color: colors.primary }]}>
              {ieOutcome.formula}
            </Text>
            <Text style={[styles.bigResult, { color: colors.text }]}>
              {`${ieOutcome.totalCombinedObtained} / ${ieOutcome.totalCombinedMax} (${formatPhysicsNumber(ieOutcome.overallPercent, 2)}%)`}
            </Text>
            <Text style={[styles.subSummary, { color: colors.textSecondary }]}>
              {`Internal: ${ieOutcome.totalInternalObtained}/${ieOutcome.totalInternalMax}  •  External: ${ieOutcome.totalExternalObtained}/${ieOutcome.totalExternalMax}`}
              {ieOutcome.overallStatus ? `  •  Result: ${ieOutcome.overallStatus}` : ''}
            </Text>
            {ieOutcome.subjects.map((sub, i) => (
              <View
                key={`ie-res-${i}`}
                style={[styles.breakdownRow, { borderTopColor: colors.border }]}>
                <Text style={[styles.breakdownName, { color: colors.text }]}>{sub.name}</Text>
                <Text style={[styles.breakdownVal, { color: colors.textSecondary }]}>
                  {`${sub.combinedObtained}/${sub.combinedMax} (${formatPhysicsNumber(sub.combinedPercent, 1)}%)${sub.status ? ` • ${sub.status}` : ''}`}
                </Text>
              </View>
            ))}
          </View>
        )
      ) : null}

      <FormulaResultCard outcome={outcome} />
    </View>
  );
}

function ErrorBox({
  message,
  colors,
}: {
  message: string;
  colors: ReturnType<typeof useAppContext>['colors'];
}) {
  return (
    <View
      style={[
        styles.errorCard,
        { backgroundColor: colors.warningSoft, borderColor: colors.warning },
      ]}>
      <Text style={[styles.errorText, { color: colors.warning }]}>{message}</Text>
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

function SmallNumField({
  label,
  value,
  onChangeText,
  placeholder,
  colors,
}: {
  label: string;
  value: string;
  onChangeText: (val: string) => void;
  placeholder?: string;
  colors: ReturnType<typeof useAppContext>['colors'];
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={[styles.smallLabel, { color: colors.textSecondary }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        keyboardType="numeric"
        style={[
          styles.smallInput,
          {
            color: colors.text,
            backgroundColor: colors.surface,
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
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  addBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  subjectRowBox: {
    padding: 10,
    borderRadius: Radius.md,
    borderWidth: 1,
    gap: 8,
  },
  subjectTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  nameInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    paddingVertical: 2,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 8,
  },
  row3: {
    flexDirection: 'row',
    gap: 8,
  },
  flexOne: {
    flex: 1,
  },
  fieldGroup: {
    gap: 4,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  smallLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  smallInput: {
    minHeight: 40,
    borderRadius: Radius.sm,
    borderWidth: 1,
    paddingHorizontal: 10,
    fontSize: 14,
    fontWeight: '700',
    fontFamily: Fonts.mono,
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
  noteBox: {
    padding: 10,
    borderRadius: Radius.md,
  },
  noteText: {
    fontSize: 11.5,
    lineHeight: 16,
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
  errorCard: {
    padding: 12,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '700',
  },
  formulaBadgeText: {
    fontSize: 11.5,
    fontWeight: '700',
    fontFamily: Fonts.mono,
  },
  bigResult: {
    fontSize: 20,
    fontWeight: '800',
    fontFamily: Fonts.mono,
  },
  subSummary: {
    fontSize: 12,
    fontWeight: '600',
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  breakdownName: {
    fontSize: 13,
    fontWeight: '700',
  },
  breakdownVal: {
    fontSize: 12.5,
    fontWeight: '600',
    fontFamily: Fonts.mono,
  },
});
