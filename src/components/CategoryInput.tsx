import { useState } from 'react';
import { Droplet, ChevronDown, ChevronUp, User, FlaskConical } from 'lucide-react';
import type { LabTestCategory, Sex } from '@/lib/types';
import { severityColors } from './severityColors';
import { getAvailableUnits, convertToBase, convertFromBase, formatDisplayValue } from '@/lib/units';

interface Props {
  category: LabTestCategory;
  values: Record<string, string>;
  onChange: (testId: string, value: string) => void;
  sex: Sex;
  unitMap: Record<string, string>;
  onUnitChange: (testId: string, unit: string) => void;
}

export function CategoryInput({ category, values, onChange, sex, unitMap, onUnitChange }: Props) {
  const [expanded, setExpanded] = useState(false);

  const filledCount = category.tests.filter((t) => {
    const v = values[t.id];
    return v !== undefined && v !== '' && !isNaN(parseFloat(v));
  }).length;

  return (
    <div className="border border-slate-200 rounded-xl bg-white overflow-hidden transition-all duration-200 hover:border-slate-300">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-slate-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-teal-50 flex items-center justify-center">
            <Droplet className="w-5 h-5 text-teal-600" />
          </div>
          <div className="text-left">
            <h3 className="font-semibold text-slate-800 text-sm">{category.name}</h3>
            <p className="text-xs text-slate-500 mt-0.5">{category.tests.length} paramètres · {filledCount} renseignés</p>
          </div>
        </div>
        {expanded ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
      </button>

      {expanded && (
        <div className="px-5 pb-5 pt-1 space-y-3 border-t border-slate-100">
          {category.tests.map((test) => {
            const v = values[test.id] ?? '';
            const numVal = parseFloat(v);
            const hasVal = v !== '' && !isNaN(numVal);
            const selectedUnit = unitMap[test.id] ?? test.unit;
            const units = getAvailableUnits(test);
            const hasAltUnits = units.length > 1;

            const range = test.sexSpecific && test.sexSpecific[sex]
              ? { ...test.refRange, ...test.sexSpecific[sex]! }
              : test.refRange;

            const dMin = convertFromBase(test, range.min, selectedUnit);
            const dMax = convertFromBase(test, range.max, selectedUnit);

            let sev = 'normal';
            if (hasVal) {
              const baseVal = convertToBase(test, numVal, selectedUnit);
              if (range.criticalHigh !== undefined && baseVal >= range.criticalHigh) sev = 'critical';
              else if (range.criticalLow !== undefined && baseVal <= range.criticalLow) sev = 'critical';
              else if (baseVal > range.max || baseVal < range.min) sev = 'abnormal';
            }
            const colors = severityColors[sev as keyof typeof severityColors];

            return (
              <div key={test.id} className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-slate-700 flex items-center justify-between">
                  <span>{test.label}</span>
                  {hasVal && (
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${colors.badge}`}>
                      {sev === 'normal' ? 'Normal' : sev === 'abnormal' ? 'Anormal' : 'Critique'}
                    </span>
                  )}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="any"
                    value={v}
                    onChange={(e) => onChange(test.id, e.target.value)}
                    placeholder={`${formatDisplayValue(dMin)} - ${formatDisplayValue(dMax)}`}
                    className={`flex-1 px-3 py-2 text-sm rounded-lg border ${hasVal ? colors.border : 'border-slate-200'} focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all`}
                  />
                  {hasAltUnits ? (
                    <select
                      value={selectedUnit}
                      onChange={(e) => onUnitChange(test.id, e.target.value)}
                      className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-2 py-2 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 cursor-pointer min-w-[70px]"
                    >
                      {units.map((u) => (
                        <option key={u.unit} value={u.unit}>{u.unit}</option>
                      ))}
                    </select>
                  ) : (
                    <span className="text-xs text-slate-500 w-16 text-left">{test.unit}</span>
                  )}
                </div>
                <p className="text-xs text-slate-400">{test.description}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function PatientInfo({ name, age, sex, onChange }: {
  name: string; age: string; sex: Sex;
  onChange: (field: 'name' | 'age' | 'sex', value: string) => void;
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className="flex items-center gap-2 mb-4">
        <User className="w-5 h-5 text-teal-600" />
        <h3 className="font-semibold text-slate-800">Informations patient</h3>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="text-xs font-medium text-slate-500 mb-1 block">Nom</label>
          <input
            type="text"
            value={name}
            onChange={(e) => onChange('name', e.target.value)}
            placeholder="Nom du patient"
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500 mb-1 block">Âge</label>
          <input
            type="number"
            value={age}
            onChange={(e) => onChange('age', e.target.value)}
            placeholder="Âge"
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500 mb-1 block">Sexe</label>
          <select
            value={sex}
            onChange={(e) => onChange('sex', e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 bg-white"
          >
            <option value="M">Homme</option>
            <option value="F">Femme</option>
          </select>
        </div>
      </div>
    </div>
  );
}

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 rounded-2xl bg-teal-50 flex items-center justify-center mb-4">
        <FlaskConical className="w-8 h-8 text-teal-500" />
      </div>
      <h3 className="text-lg font-semibold text-slate-700 mb-2">Aucune analyse enregistrée</h3>
      <p className="text-sm text-slate-500 max-w-md">
        Saisissez les résultats de biologie pour générer une interprétation automatique avec croisement des différents bilans.
      </p>
    </div>
  );
}
