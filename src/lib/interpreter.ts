import type { LabTestRef, Severity, Sex, TestResult, CategoryResult, FullInterpretation, CrossReference } from './types';
import { labCategories } from './labData';
import { evaluateCrossReferences } from './crossRefs';
import { convertFromBase, formatDisplayValue } from './units';

function getRefRange(test: LabTestRef, sex: Sex): { min: number; max: number; criticalLow?: number; criticalHigh?: number } {
  if (test.sexSpecific && test.sexSpecific[sex]) {
    return { ...test.refRange, ...test.sexSpecific[sex]! };
  }
  return test.refRange;
}

function getSeverity(test: LabTestRef, value: number, sex: Sex): Severity {
  const range = getRefRange(test, sex);
  if (range.criticalHigh !== undefined && value >= range.criticalHigh) return 'critical_high';
  if (range.criticalLow !== undefined && value <= range.criticalLow) return 'critical_low';
  if (value > range.max) return 'high';
  if (value < range.min) return 'low';
  return 'normal';
}

function getInterpretation(test: LabTestRef, value: number, severity: Severity, sex: Sex, displayValue: number, displayUnit: string): string {
  const range = getRefRange(test, sex);
  const dMin = formatDisplayValue(convertFromBase(test, range.min, displayUnit));
  const dMax = formatDisplayValue(convertFromBase(test, range.max, displayUnit));
  const dv = formatDisplayValue(displayValue);
  switch (severity) {
    case 'normal':
      return `${test.label} à ${dv} ${displayUnit} dans les valeurs de référence (${dMin}-${dMax} ${displayUnit}). ${test.description}: résultat normal.`;
    case 'low':
      return `${test.label} bas (${dv} ${displayUnit}, normale: ${dMin}-${dMax} ${displayUnit}). ${test.description}: valeur abaissée. À interpréter selon le contexte clinique.`;
    case 'high':
      return `${test.label} élevé (${dv} ${displayUnit}, normale: ${dMin}-${dMax} ${displayUnit}). ${test.description}: valeur augmentée. À interpréter selon le contexte clinique.`;
    case 'critical_low':
      return `${test.label} très bas (${dv} ${displayUnit}, normale: ${dMin}-${dMax} ${displayUnit}). ${test.description}: valeur critique basse. Une prise en charge rapide est recommandée.`;
    case 'critical_high':
      return `${test.label} très élevé (${dv} ${displayUnit}, normale: ${dMin}-${dMax} ${displayUnit}). ${test.description}: valeur critique haute. Une prise en charge rapide est recommandée.`;
  }
}

export function interpretTest(test: LabTestRef, value: number, sex: Sex, displayUnit: string = test.unit): TestResult {
  const severity = getSeverity(test, value, sex);
  const range = getRefRange(test, sex);
  const displayValue = convertFromBase(test, value, displayUnit);
  const dMin = convertFromBase(test, range.min, displayUnit);
  const dMax = convertFromBase(test, range.max, displayUnit);
  return {
    testId: test.id,
    label: test.label,
    value,
    unit: test.unit,
    displayValue,
    displayUnit,
    category: test.category,
    severity,
    refRange: { min: range.min, max: range.max },
    displayRefRange: { min: dMin, max: dMax },
    interpretation: getInterpretation(test, value, severity, sex, displayValue, displayUnit),
  };
}

function buildCategoryResult(categoryId: string, values: Record<string, number>, sex: Sex, unitMap: Record<string, string>): CategoryResult | null {
  const cat = labCategories.find((c) => c.id === categoryId);
  if (!cat) return null;

  const results: TestResult[] = [];
  for (const test of cat.tests) {
    const val = values[test.id];
    if (val !== undefined && val !== null && !isNaN(val)) {
      results.push(interpretTest(test, val, sex, unitMap[test.id] ?? test.unit));
    }
  }

  if (results.length === 0) return null;

  const hasCritical = results.some((r) => r.severity === 'critical_low' || r.severity === 'critical_high');
  const hasAbnormal = results.some((r) => r.severity !== 'normal');
  const overallStatus: 'normal' | 'abnormal' | 'critical' = hasCritical ? 'critical' : hasAbnormal ? 'abnormal' : 'normal';

  const abnormalCount = results.filter((r) => r.severity !== 'normal').length;
  const summary = overallStatus === 'normal'
    ? `Tous les paramètres disponibles (${results.length}) sont dans les normes.`
    : overallStatus === 'critical'
      ? `${abnormalCount} paramètre(s) anormal(aux) dont valeur(s) critique(s). Une prise en charge rapide est recommandée.`
      : `${abnormalCount} paramètre(s) anormal(aux) sur ${results.length} analysé(s). À interpréter selon le contexte clinique.`;

  return {
    categoryId: cat.id,
    categoryName: cat.name,
    icon: cat.icon,
    results,
    overallStatus,
    summary,
  };
}

function buildClinicalSynthesis(categories: CategoryResult[], crossRefs: CrossReference[]): string {
  const criticalCats = categories.filter((c) => c.overallStatus === 'critical');
  const abnormalCats = categories.filter((c) => c.overallStatus === 'abnormal');
  const normalCats = categories.filter((c) => c.overallStatus === 'normal');

  let synthesis = 'Synthèse clinico-biologique:\n\n';

  if (criticalCats.length > 0) {
    synthesis += `Valeurs critiques dans: ${criticalCats.map((c) => c.categoryName).join(', ')}. Une prise en charge rapide est recommandée.\n`;
  }

  if (abnormalCats.length > 0) {
    synthesis += `Anomalies biologiques dans: ${abnormalCats.map((c) => c.categoryName).join(', ')}.\n`;
  }

  if (crossRefs.length > 0) {
    synthesis += `\nAssociations significatives détectées (${crossRefs.length}):\n`;
    crossRefs.forEach((cr, i) => {
      synthesis += `${i + 1}. ${cr.title}: ${cr.orientation}\n`;
    });
  }

  if (normalCats.length > 0) {
    synthesis += `\nBilans normaux: ${normalCats.map((c) => c.categoryName).join(', ')}.\n`;
  }

  if (criticalCats.length === 0 && abnormalCats.length === 0 && crossRefs.length === 0) {
    synthesis += 'L\'ensemble des paramètres analysés sont dans les normes. Aucune anomalie biologique détectée.';
  }

  synthesis += '\n\nCette synthèse est un outil d\'aide à l\'interprétation biologique. Elle ne constitue pas un diagnostic médical. L\'interprétation finale doit toujours intégrer le contexte clinique et être réalisée par un professionnel de santé.';

  return synthesis;
}

export function runInterpretation(values: Record<string, number>, sex: Sex, unitMap: Record<string, string> = {}): FullInterpretation {
  const categories: CategoryResult[] = [];

  for (const cat of labCategories) {
    const result = buildCategoryResult(cat.id, values, sex, unitMap);
    if (result) categories.push(result);
  }

  const testMapObj: Record<string, any> = {};
  for (const cat of labCategories) {
    for (const test of cat.tests) {
      testMapObj[test.id] = test;
    }
  }

  const crossRefs = evaluateCrossReferences(values, testMapObj);

  const hasCritical = categories.some((c) => c.overallStatus === 'critical');
  const hasAbnormal = categories.some((c) => c.overallStatus !== 'normal');
  const overallStatus: 'normal' | 'abnormal' | 'critical' = hasCritical ? 'critical' : hasAbnormal ? 'abnormal' : 'normal';

  const clinicalSynthesis = buildClinicalSynthesis(categories, crossRefs);

  return {
    categories,
    crossReferences: crossRefs,
    clinicalSynthesis,
    overallStatus,
  };
}
