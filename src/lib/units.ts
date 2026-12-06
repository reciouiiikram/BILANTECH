import type { LabTestRef, UnitAlternative } from './types';

export function getAvailableUnits(test: LabTestRef): UnitAlternative[] {
  return [{ unit: test.unit, toBase: (v) => v, fromBase: (v) => v }, ...(test.alternativeUnits ?? [])];
}

export function isUnitSupported(test: LabTestRef, unit: string): boolean {
  return getAvailableUnits(test).some((u) => u.unit === unit);
}

export function convertToBase(test: LabTestRef, value: number, fromUnit: string): number {
  if (fromUnit === test.unit) return value;
  const alt = test.alternativeUnits?.find((u) => u.unit === fromUnit);
  if (!alt) return value;
  return alt.toBase(value);
}

export function convertFromBase(test: LabTestRef, value: number, toUnit: string): number {
  if (toUnit === test.unit) return value;
  const alt = test.alternativeUnits?.find((u) => u.unit === toUnit);
  if (!alt) return value;
  return alt.fromBase(value);
}

export function formatDisplayValue(v: number): string {
  if (Number.isInteger(v)) return v.toString();
  if (Math.abs(v) < 0.01) return v.toExponential(2);
  if (Math.abs(v) < 1) return v.toFixed(3).replace(/0+$/, '').replace(/\.$/, '');
  if (Math.abs(v) < 10) return v.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
  if (Math.abs(v) < 100) return v.toFixed(1).replace(/0+$/, '').replace(/\.$/, '');
  return Math.round(v).toString();
}
