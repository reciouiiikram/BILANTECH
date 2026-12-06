export type Severity = 'normal' | 'low' | 'high' | 'critical_low' | 'critical_high';

export type Sex = 'M' | 'F';

export type UnitId = string;

export interface UnitAlternative {
  unit: string;
  toBase: (v: number) => number;
  fromBase: (v: number) => number;
}

export interface LabTestRef {
  id: string;
  label: string;
  unit: string;
  category: string;
  refRange: {
    min: number;
    max: number;
  criticalLow?: number;
    criticalHigh?: number;
  };
  sexSpecific?: {
    M?: { min: number; max: number; criticalLow?: number; criticalHigh?: number };
    F?: { min: number; max: number; criticalLow?: number; criticalHigh?: number };
  };
  description: string;
  alternativeUnits?: UnitAlternative[];
}

export interface LabTestCategory {
  id: string;
  name: string;
  icon: string;
  description: string;
  tests: LabTestRef[];
}

export interface LabValueInput {
  testId: string;
  value: number | null;
}

export interface TestResult {
  testId: string;
  label: string;
  value: number | null;
  unit: string;
  displayValue: number | null;
  displayUnit: string;
  category: string;
  severity: Severity;
  refRange: { min: number; max: number };
  displayRefRange: { min: number; max: number };
  interpretation: string;
}

export interface CategoryResult {
  categoryId: string;
  categoryName: string;
  icon: string;
  results: TestResult[];
  overallStatus: 'normal' | 'abnormal' | 'critical';
  summary: string;
}

export interface CrossReference {
  title: string;
  description: string;
  relatedTests: string[];
  orientation: string;
  differentials: string[];
  additionalTests: string[];
}

export interface FullInterpretation {
  categories: CategoryResult[];
  crossReferences: CrossReference[];
  clinicalSynthesis: string;
  overallStatus: 'normal' | 'abnormal' | 'critical';
}

export interface AnalysisRecord {
  id: string;
  patient_name: string;
  patient_age: number | null;
  patient_sex: string;
  lab_values: Record<string, number>;
  interpretation: FullInterpretation | null;
  created_at: string;
}
