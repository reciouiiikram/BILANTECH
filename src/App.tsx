import { useEffect, useState } from 'react';
import { FlaskConical, Plus, History, Loader2, Trash2, FileText, Presentation, FileSliders } from 'lucide-react';
import { labCategories, testMap } from '@/lib/labData';
import { runInterpretation } from '@/lib/interpreter';
import { convertToBase } from '@/lib/units';
import type { Sex, FullInterpretation, AnalysisRecord } from '@/lib/types';
import { supabase } from '@/lib/supabase';
import { CategoryInput, PatientInfo, EmptyState } from '@/components/CategoryInput';
import { InterpretationView } from '@/components/InterpretationView';
import { ChatBot } from '@/components/ChatBot';
import { PitchDeck } from '@/components/PitchDeck';
import TechSheet from '@/components/TechSheet';

type View = 'dashboard' | 'input' | 'result' | 'history';
type Mode = 'app' | 'pitch' | 'techsheet';

export default function App() {
  const [mode, setMode] = useState<Mode>('app');
  const [view, setView] = useState<View>('dashboard');
  const [patientName, setPatientName] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [patientSex, setPatientSex] = useState<Sex>('M');
  const [values, setValues] = useState<Record<string, string>>({});
  const [unitMap, setUnitMap] = useState<Record<string, string>>({});
  const [interpretation, setInterpretation] = useState<FullInterpretation | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [history, setHistory] = useState<AnalysisRecord[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [savedRecord, setSavedRecord] = useState<AnalysisRecord | null>(null);

  useEffect(() => {
    if (view === 'history') loadHistory();
  }, [view]);

  async function loadHistory() {
    setLoadingHistory(true);
    const { data, error } = await supabase
      .from('analyses')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    if (!error && data) {
      setHistory(data as AnalysisRecord[]);
    }
    setLoadingHistory(false);
  }

  function handleValueChange(testId: string, value: string) {
    setValues((prev) => ({ ...prev, [testId]: value }));
  }

  function handleUnitChange(testId: string, unit: string) {
    const test = testMap.get(testId);
    if (!test) return;
    const oldUnit = unitMap[testId] ?? test.unit;
    const raw = values[testId];
    if (raw !== undefined && raw !== '' && !isNaN(parseFloat(raw))) {
      const baseVal = convertToBase(test, parseFloat(raw), oldUnit);
      const newVal = test.unit === unit ? baseVal : (test.alternativeUnits?.find((u) => u.unit === unit)?.fromBase(baseVal) ?? baseVal);
      setValues((prev) => ({ ...prev, [testId]: newVal.toString() }));
    }
    setUnitMap((prev) => ({ ...prev, [testId]: unit }));
  }

  function handlePatientChange(field: 'name' | 'age' | 'sex', value: string) {
    if (field === 'name') setPatientName(value);
    if (field === 'age') setPatientAge(value);
    if (field === 'sex') setPatientSex(value as Sex);
  }

  function getNumericValues(): Record<string, number> {
    const result: Record<string, number> = {};
    for (const [id, val] of Object.entries(values)) {
      const n = parseFloat(val);
      if (isNaN(n)) continue;
      const test = testMap.get(id);
      if (!test) { result[id] = n; continue; }
      const selectedUnit = unitMap[id] ?? test.unit;
      result[id] = convertToBase(test, n, selectedUnit);
    }
    return result;
  }

  function handleAnalyze() {
    setAnalyzing(true);
    const numValues = getNumericValues();
    const interp = runInterpretation(numValues, patientSex, unitMap);
    setInterpretation(interp);
    setView('result');
    setAnalyzing(false);
  }

  async function handleSave() {
    if (!interpretation) return;
    const numValues = getNumericValues();
    const record = {
      patient_name: patientName || 'Patient',
      patient_age: patientAge ? parseInt(patientAge) : null,
      patient_sex: patientSex,
      lab_values: numValues,
      interpretation: interpretation as any,
    };
    const { data, error } = await supabase.from('analyses').insert(record).select().single();
    if (!error && data) {
      setSavedRecord(data as AnalysisRecord);
    }
  }

  function handleNewAnalysis() {
    setValues({});
    setUnitMap({});
    setInterpretation(null);
    setSavedRecord(null);
    setPatientName('');
    setPatientAge('');
    setPatientSex('M');
    setView('input');
  }

  function loadRecord(rec: AnalysisRecord) {
    setPatientName(rec.patient_name);
    setPatientAge(rec.patient_age?.toString() ?? '');
    setPatientSex(rec.patient_sex as Sex);
    const strValues: Record<string, string> = {};
    for (const [k, v] of Object.entries(rec.lab_values)) {
      strValues[k] = v.toString();
    }
    setValues(strValues);
    if (rec.interpretation) {
      setInterpretation(rec.interpretation);
      setView('result');
    } else {
      setView('input');
    }
  }

  async function deleteRecord(id: string) {
    await supabase.from('analyses').delete().eq('id', id);
    setHistory((prev) => prev.filter((h) => h.id !== id));
  }

  if (mode === 'techsheet') {
    return (
      <div className="relative">
        <button
          onClick={() => setMode('app')}
          className="no-print fixed top-4 right-4 z-[60] flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 text-slate-100 text-sm font-medium hover:bg-slate-700 transition-colors shadow-lg border border-white/10"
        >
          <FlaskConical className="w-4 h-4 text-teal-400" />
          Retour à l'application
        </button>
        <TechSheet />
      </div>
    );
  }

  if (mode === 'pitch') {
    return (
      <div className="relative">
        <button
          onClick={() => setMode('app')}
          className="fixed top-4 right-4 z-[60] flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 text-slate-100 text-sm font-medium hover:bg-slate-700 transition-colors shadow-lg border border-white/10"
        >
          <FlaskConical className="w-4 h-4 text-teal-400" />
          Retour à l'application
        </button>
        <PitchDeck />
      </div>
    );
  }

  const filledCount = Object.values(values).filter((v) => v !== '' && !isNaN(parseFloat(v))).length;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center shadow-sm">
                <FlaskConical className="w-5.5 h-5.5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-800 leading-none">BilanTech</h1>
                <p className="text-xs text-slate-500 mt-0.5">Interprétation biologique croisée</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <nav className="flex items-center gap-1">
                <NavButton active={view === 'dashboard'} onClick={() => setView('dashboard')} icon={<FlaskConical className="w-4 h-4" />} label="Accueil" />
                <NavButton active={view === 'input'} onClick={() => setView('input')} icon={<Plus className="w-4 h-4" />} label="Nouvelle" />
                <NavButton active={view === 'history'} onClick={() => setView('history')} icon={<History className="w-4 h-4" />} label="Historique" />
              </nav>
              <button
                onClick={() => setMode('techsheet')}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 border border-slate-200 hover:bg-slate-50 transition-colors ml-2"
                title="Voir la fiche technique"
              >
                <FileSliders className="w-4 h-4" />
                <span className="hidden sm:inline">Fiche technique</span>
              </button>
              <button
                onClick={() => setMode('pitch')}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-teal-700 bg-teal-50 hover:bg-teal-100 transition-colors ml-2"
                title="Voir le pitch deck"
              >
                <Presentation className="w-4 h-4" />
                <span className="hidden sm:inline">Pitch Deck</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard */}
        {view === 'dashboard' && (
          <div className="space-y-8">
            <div className="text-center py-8">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-600 mb-6 shadow-lg shadow-teal-500/20">
                <FlaskConical className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-slate-800 mb-3">Interprétation biologique intelligente</h2>
              <p className="text-slate-500 max-w-2xl mx-auto text-base leading-relaxed">
                Saisissez les résultats d'analyses biologiques. BilanTech les interprète automatiquement,
                détecte les associations entre bilans et propose des orientations diagnostiques.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {labCategories.map((cat) => (
                <div key={cat.id} className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-md hover:border-teal-200 transition-all cursor-pointer"
                  onClick={() => setView('input')}>
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-teal-50 flex items-center justify-center flex-shrink-0">
                      <FlaskConical className="w-5 h-5 text-teal-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800 text-sm">{cat.name}</h3>
                      <p className="text-xs text-slate-500 mt-1">{cat.description}</p>
                      <p className="text-xs text-teal-600 mt-2 font-medium">{cat.tests.length} paramètres</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-center pt-4">
              <button
                onClick={() => setView('input')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal-600 text-white font-medium hover:bg-teal-700 transition-colors shadow-sm"
              >
                <Plus className="w-5 h-5" />
                Commencer une analyse
              </button>
            </div>
          </div>
        )}

        {/* Input */}
        {view === 'input' && (
          <div className="space-y-6 max-w-3xl mx-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800">Saisie des résultats</h2>
              <span className="text-sm text-slate-500">{filledCount} valeur(s) renseignée(s)</span>
            </div>

            <PatientInfo name={patientName} age={patientAge} sex={patientSex} onChange={handlePatientChange} />

            <div className="space-y-3">
              {labCategories.map((cat) => (
                <CategoryInput
                  key={cat.id}
                  category={cat}
                  values={values}
                  onChange={handleValueChange}
                  sex={patientSex}
                  unitMap={unitMap}
                  onUnitChange={handleUnitChange}
                />
              ))}
            </div>

            <div className="sticky bottom-4 flex gap-3">
              <button
                onClick={handleAnalyze}
                disabled={filledCount === 0 || analyzing}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-teal-600 text-white font-medium hover:bg-teal-700 transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {analyzing ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileText className="w-5 h-5" />}
                Interpréter les résultats
              </button>
              <button
                onClick={() => setView('dashboard')}
                className="px-6 py-3.5 rounded-xl border border-slate-200 text-slate-600 font-medium hover:bg-slate-50 transition-colors"
              >
                Annuler
              </button>
            </div>
          </div>
        )}

        {/* Result */}
        {view === 'result' && interpretation && (
          <div className="space-y-6 max-w-5xl mx-auto">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  {patientName || 'Patient'} · {patientAge ? `${patientAge} ans` : ''} · {patientSex === 'M' ? 'Homme' : 'Femme'}
                </h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  {savedRecord ? 'Analyse enregistrée' : 'Analyse non enregistrée'}
                </p>
              </div>
              <div className="flex gap-2">
                {!savedRecord && (
                  <button onClick={handleSave} className="px-4 py-2 rounded-lg bg-teal-600 text-white text-sm font-medium hover:bg-teal-700 transition-colors">
                    Enregistrer
                  </button>
                )}
                <button onClick={handleNewAnalysis} className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition-colors">
                  Nouvelle analyse
                </button>
              </div>
            </div>

            <InterpretationView interpretation={interpretation} />
          </div>
        )}

        {/* History */}
        {view === 'history' && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-xl font-bold text-slate-800 mb-6">Historique des analyses</h2>
            {loadingHistory ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-8 h-8 text-teal-500 animate-spin" />
              </div>
            ) : history.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="space-y-3">
                {history.map((rec) => {
                  const status = rec.interpretation?.overallStatus ?? 'normal';
                  const filledCount = Object.keys(rec.lab_values).length;
                  return (
                    <div key={rec.id} className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md transition-shadow cursor-pointer"
                      onClick={() => loadRecord(rec)}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-2 h-12 rounded-full ${
                            status === 'critical' ? 'bg-rose-500' :
                            status === 'abnormal' ? 'bg-amber-500' : 'bg-emerald-500'
                          }`} />
                          <div>
                            <h3 className="font-semibold text-slate-800 text-sm">{rec.patient_name}</h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {rec.patient_age ? `${rec.patient_age} ans · ` : ''}{rec.patient_sex === 'M' ? 'Homme' : 'Femme'} · {filledCount} paramètre(s)
                            </p>
                            <p className="text-xs text-slate-400 mt-0.5">
                              {new Date(rec.created_at).toLocaleString('fr-FR')}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {rec.interpretation && rec.interpretation.crossReferences.length > 0 && (
                            <span className="text-xs px-2 py-1 rounded-full bg-teal-50 text-teal-700 font-medium">
                              {rec.interpretation.crossReferences.length} association(s)
                            </span>
                          )}
                          <button
                            onClick={(e) => { e.stopPropagation(); deleteRecord(rec.id); }}
                            className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      <ChatBot
        interpretation={interpretation}
        values={getNumericValues()}
        patientName={patientName}
        patientAge={patientAge}
        patientSex={patientSex}
      />

      <footer className="border-t border-slate-200 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-xs text-slate-400">
            BilanTech — Outil d'aide à l'interprétation biologique. Ne remplace pas l'avis d'un professionnel de santé.
          </p>
        </div>
      </footer>
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: {
  active: boolean; onClick: () => void; icon: React.ReactNode; label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
        active ? 'bg-teal-50 text-teal-700' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
      }`}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}
