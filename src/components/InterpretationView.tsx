import { AlertTriangle, CheckCircle2, AlertCircle, Link2, Stethoscope, FileText, ClipboardList, Lightbulb } from 'lucide-react';
import type { FullInterpretation, CategoryResult, CrossReference } from '@/lib/types';
import { severityColors } from './severityColors';
import { formatDisplayValue } from '@/lib/units';

function StatusBadge({ status }: { status: 'normal' | 'abnormal' | 'critical' }) {
  if (status === 'normal') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
        <CheckCircle2 className="w-3.5 h-3.5" /> Normal
      </span>
    );
  }
  if (status === 'abnormal') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
        <AlertCircle className="w-3.5 h-3.5" /> Anormal
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200">
      <AlertTriangle className="w-3.5 h-3.5" /> Critique
    </span>
  );
}

function CategoryCard({ cat }: { cat: CategoryResult }) {
  const statusKey = cat.overallStatus === 'normal' ? 'normal' : cat.overallStatus === 'critical' ? 'critical' : 'abnormal';
  const colors = severityColors[statusKey];

  return (
    <div className={`rounded-xl border-2 ${colors.border} ${colors.bg} p-5 transition-all`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-slate-800 text-base">{cat.categoryName}</h3>
        <StatusBadge status={cat.overallStatus} />
      </div>

      <div className="space-y-2.5 mb-4">
        {cat.results.map((r) => {
          const rSev = r.severity === 'normal' ? 'normal' : (r.severity === 'critical_low' || r.severity === 'critical_high') ? 'critical' : 'abnormal';
          const rColors = severityColors[rSev];
          return (
            <div key={r.testId} className="flex items-center justify-between bg-white/60 rounded-lg px-3 py-2">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${rColors.dot}`} />
                <span className="text-sm font-medium text-slate-700">{r.label}</span>
              </div>
              <div className="text-right">
                <span className="text-sm font-semibold text-slate-800">{formatDisplayValue(r.displayValue ?? r.value ?? 0)} <span className="text-xs text-slate-500 font-normal">{r.displayUnit || r.unit}</span></span>
                <span className="text-xs text-slate-400 ml-2">({formatDisplayValue(r.displayRefRange?.min ?? r.refRange.min)}-{formatDisplayValue(r.displayRefRange?.max ?? r.refRange.max)})</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white/50 rounded-lg px-3 py-2">
        <p className="text-xs text-slate-600">{cat.summary}</p>
      </div>
    </div>
  );
}

function CrossRefCard({ crossRef }: { crossRef: CrossReference }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start gap-3 mb-3">
        <div className="w-9 h-9 rounded-lg bg-teal-50 flex items-center justify-center flex-shrink-0">
          <Link2 className="w-4.5 h-4.5 text-teal-600" />
        </div>
        <h4 className="font-semibold text-slate-800 text-sm pt-1">{crossRef.title}</h4>
      </div>

      <p className="text-sm text-slate-600 mb-4">{crossRef.description}</p>

      <div className="space-y-3">
        <div className="flex gap-2">
          <Stethoscope className="w-4 h-4 text-teal-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-0.5">Orientation</p>
            <p className="text-sm text-slate-700">{crossRef.orientation}</p>
          </div>
        </div>

        <div className="flex gap-2">
          <FileText className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-0.5">Diagnostics différentiels</p>
            <ul className="text-sm text-slate-600 list-disc list-inside space-y-0.5">
              {crossRef.differentials.map((d, i) => <li key={i}>{d}</li>)}
            </ul>
          </div>
        </div>

        <div className="flex gap-2">
          <ClipboardList className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-0.5">Examens complémentaires</p>
            <ul className="text-sm text-slate-600 list-disc list-inside space-y-0.5">
              {crossRef.additionalTests.map((t, i) => <li key={i}>{t}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export function InterpretationView({ interpretation }: { interpretation: FullInterpretation }) {
  const criticalCount = interpretation.categories.filter((c) => c.overallStatus === 'critical').length;
  const abnormalCount = interpretation.categories.filter((c) => c.overallStatus === 'abnormal').length;
  const normalCount = interpretation.categories.filter((c) => c.overallStatus === 'normal').length;

  return (
    <div className="space-y-6">
      {/* Summary banner */}
      <div className={`rounded-xl p-5 border-2 ${
        interpretation.overallStatus === 'critical' ? 'border-rose-200 bg-rose-50' :
        interpretation.overallStatus === 'abnormal' ? 'border-amber-200 bg-amber-50' :
        'border-emerald-200 bg-emerald-50'
      }`}>
        <div className="flex items-center gap-3 mb-2">
          {interpretation.overallStatus === 'normal' ? <CheckCircle2 className="w-6 h-6 text-emerald-600" /> :
           interpretation.overallStatus === 'critical' ? <AlertTriangle className="w-6 h-6 text-rose-600" /> :
           <AlertCircle className="w-6 h-6 text-amber-600" />}
          <h2 className="text-lg font-bold text-slate-800">
            {interpretation.overallStatus === 'normal' ? 'Bilan global normal' :
             interpretation.overallStatus === 'critical' ? 'Valeurs critiques détectées' :
             'Anomalies biologiques détectées'}
          </h2>
        </div>
        <div className="flex flex-wrap gap-4 text-sm">
          <span className="text-rose-600 font-medium">{criticalCount} critique(s)</span>
          <span className="text-amber-600 font-medium">{abnormalCount} anormal(aux)</span>
          <span className="text-emerald-600 font-medium">{normalCount} normal(aux)</span>
          <span className="text-teal-600 font-medium">{interpretation.crossReferences.length} association(s) croisée(s)</span>
        </div>
      </div>

      {/* Categories */}
      <div>
        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">Résultats par bilan</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {interpretation.categories.map((cat) => (
            <CategoryCard key={cat.categoryId} cat={cat} />
          ))}
        </div>
      </div>

      {/* Cross references */}
      {interpretation.crossReferences.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">
            Interprétation croisée ({interpretation.crossReferences.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {interpretation.crossReferences.map((crossRef, i) => (
              <CrossRefCard key={i} crossRef={crossRef} />
            ))}
          </div>
        </div>
      )}

      {/* Clinical synthesis */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-2 mb-3">
          <Lightbulb className="w-5 h-5 text-teal-600" />
          <h3 className="font-semibold text-slate-800">Synthèse clinico-biologique</h3>
        </div>
        <div className="text-sm text-slate-600 whitespace-pre-line leading-relaxed">
          {interpretation.clinicalSynthesis}
        </div>
      </div>
    </div>
  );
}
