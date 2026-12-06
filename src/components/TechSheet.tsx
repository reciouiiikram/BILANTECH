import { useState } from 'react';
import {
  FlaskConical, Layers, Cpu, Database, ShieldCheck, GitBranch, Users,
  Target, Zap, MessageSquare, Scale, ArrowRight, CheckCircle2, AlertTriangle,
  Stethoscope, GraduationCap, Clock, Puzzle, Server, Lock, Smartphone, Rocket,
  Printer, Download, Loader2,
} from 'lucide-react';

interface Section {
  id: string;
  title: string;
  icon: React.ReactNode;
}

const sections: Section[] = [
  { id: 'resume', title: 'Résumé exécutif', icon: <Target className="w-4 h-4" /> },
  { id: 'probleme', title: 'Problème & solution', icon: <Puzzle className="w-4 h-4" /> },
  { id: 'fonctionnalites', title: 'Fonctionnalités', icon: <Zap className="w-4 h-4" /> },
  { id: 'moteur', title: 'Moteur d\'interprétation', icon: <Cpu className="w-4 h-4" /> },
  { id: 'architecture', title: 'Architecture technique', icon: <Layers className="w-4 h-4" /> },
  { id: 'donnees', title: 'Modèle de données', icon: <Database className="w-4 h-4" /> },
  { id: 'securite', title: 'Sécurité & limites', icon: <ShieldCheck className="w-4 h-4" /> },
  { id: 'cibles', title: 'Utilisateurs cibles', icon: <Users className="w-4 h-4" /> },
  { id: 'roadmap', title: 'Perspectives', icon: <GitBranch className="w-4 h-4" /> },
];

const categories = [
  { name: 'NFS / Hématologie', count: 10 },
  { name: 'Bilan rénal', count: 9 },
  { name: 'Bilan hépatique', count: 9 },
  { name: 'Glycémie / Diabète', count: 4 },
  { name: 'Thyroïde', count: 6 },
  { name: 'Bilan phosphocalcique', count: 7 },
  { name: 'Ionogramme', count: 6 },
  { name: 'Bilan lipidique', count: 5 },
  { name: 'Syndrome inflammatoire', count: 4 },
  { name: 'Bilan martial', count: 5 },
  { name: 'Immunologie', count: 7 },
  { name: 'Bilan infectieux', count: 3 },
  { name: 'Bilan pancréatique', count: 2 },
  { name: 'Bilan urinaire', count: 7 },
  { name: 'Bilan cardiaque', count: 3 },
];

const crossRefExamples = [
  { title: 'Carence martiale', pattern: 'Hb basse + VGM bas + Ferritine basse + CST bas', orientation: 'Anémie microcytaire ferriprive' },
  { title: 'Cytolyse hépatique', pattern: 'ASAT élevées + ALAT élevées', orientation: 'Atteinte hépatocytaire (virale, alcoolique, NASH, médicamenteuse)' },
  { title: 'Cholestase', pattern: 'PAL élevées + GGT élevée + Bilirubine directe élevée', orientation: 'Obstacle biliaire ou cholestase intra-hépatique' },
  { title: 'Hypothyroïdie', pattern: 'TSH élevée + FT4 basse', orientation: 'Hypothyroïdie avérée, origine auto-immune à chercher' },
  { title: 'Diabète sucré', pattern: 'Glycémie à jeun élevée + HbA1c élevée', orientation: 'Diabète confirmé, type 1 vs 2 selon le contexte' },
  { title: 'Insuffisance rénale', pattern: 'Créatinine élevée + DFG bas (+ ACR élevé)', orientation: 'Atteinte rénale avec ou sans composante glomérulaire' },
  { title: 'Infection bactérienne', pattern: 'Leucocytes élevés + Neutrophiles élevés + CRP élevée', orientation: 'Syndrome infectieux bactérien probable' },
  { title: 'Hyperkaliémie', pattern: 'Potassium élevée', orientation: 'Urgence potentielle : ECG + fonction rénale' },
];

const stack = [
  { icon: <Layers className="w-5 h-5" />, name: 'React 18 + TypeScript', role: 'Interface utilisateur typée et composantiel' },
  { icon: <Zap className="w-5 h-5" />, name: 'Vite', role: 'Outil de build rapide, rechargement instantané' },
  { icon: <Cpu className="w-5 h-5" />, name: 'Tailwind CSS', role: 'Design system utilitaire, thème teal/slate cohérent' },
  { icon: <Server className="w-5 h-5" />, name: 'Supabase (PostgreSQL)', role: 'Base de données managée avec sécurité au niveau des lignes (RLS)' },
  { icon: <MessageSquare className="w-5 h-5" />, name: 'Moteur de règles embarqué', role: 'Logique d\'interprétation côté client, sans serveur d\'IA externe' },
  { icon: <Smartphone className="w-5 h-5" />, name: 'Responsive design', role: 'Utilisable sur ordinateur, tablette et mobile' },
];

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-white rounded-2xl border border-slate-200 p-6 shadow-sm ${className}`}>
      {children}
    </div>
  );
}

export default function TechSheet() {
  const [activeSection, setActiveSection] = useState('resume');
  const [exporting, setExporting] = useState(false);

  function scrollTo(id: string) {
    setActiveSection(id);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function handleExportPdf() {
    setExporting(true);
    const previousTitle = document.title;
    document.title = 'BilanTech — Fiche technique';
    window.print();
    const done = () => {
      document.title = previousTitle;
      setExporting(false);
      window.removeEventListener('afterprint', done);
    };
    window.addEventListener('afterprint', done);
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero */}
      <header className="bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 text-white print:bg-white print:text-slate-900">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex items-center justify-between gap-4 flex-wrap mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center shadow-lg">
                <FlaskConical className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-teal-300 text-sm font-semibold uppercase tracking-wider">Fiche technique</p>
                <h1 className="text-2xl sm:text-3xl font-bold leading-tight">BilanTech — Interprétation biologique croisée</h1>
              </div>
            </div>
            <button
              onClick={handleExportPdf}
              disabled={exporting}
              className="no-print inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-500 text-white text-sm font-semibold hover:bg-teal-400 transition-colors shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
              title="Exporter la fiche complète en PDF"
            >
              {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              Exporter en PDF
            </button>
          </div>
          <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-3xl">
            Application web d'aide à l'interprétation des bilans biologiques : saisie des résultats,
            lecture automatique de chaque paramètre, détection d'associations entre bilans et
            orientations diagnostiques — complétées par un assistant conversationnel.
          </p>
          <div className="flex flex-wrap gap-3 mt-8">
            {[
              { icon: <Layers className="w-4 h-4" />, label: '15 catégories de bilans' },
              { icon: <FlaskConical className="w-4 h-4" />, label: '87 paramètres référencés' },
              { icon: <Puzzle className="w-4 h-4" />, label: '30 règles d\'association croisée' },
              { icon: <MessageSquare className="w-4 h-4" />, label: 'Chatbot d\'orientation clinique' },
            ].map((b, i) => (
              <span key={i} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-sm text-slate-100">
                {b.icon} {b.label}
              </span>
            ))}
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Sommaire */}
        <nav className="no-print mb-10 sticky top-4 z-40 bg-white/90 backdrop-blur rounded-xl border border-slate-200 shadow-sm p-2 overflow-x-auto">
          <div className="flex gap-1 min-w-max">
            {sections.map((s) => (
              <button
                key={s.id}
                onClick={() => scrollTo(s.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  activeSection === s.id
                    ? 'bg-teal-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {s.icon}
                {s.title}
              </button>
            ))}
          </div>
        </nav>

        <div className="space-y-8">
          {/* 1. Résumé exécutif */}
          <section id="resume">
            <Card>
              <h2 className="flex items-center gap-2 text-xl font-bold text-slate-800 mb-4">
                <Target className="w-5 h-5 text-teal-600" /> Résumé exécutif
              </h2>
              <p className="text-slate-600 leading-relaxed mb-4">
                <strong className="text-slate-800">BilanTech</strong> transforme un tableau de résultats de laboratoire
                en une lecture structurée et croisée. L'utilisateur saisit les valeurs disponibles (parmi 87 paramètres
                répartis en 15 catégories), renseigne le sexe et l'âge du patient, et obtient en une seconde :
              </p>
              <ul className="space-y-2.5 text-slate-600">
                {[
                  'Le statut de chaque paramètre : normal, abaissé, élevé, ou critique (code couleur immédiat).',
                  'Une synthèse par bilan avec les valeurs de référence adaptées au sexe du patient.',
                  'Les associations significatives entre bilans (ex. anémie + bilan martial) avec orientations diagnostiques et diagnostics différentiels.',
                  'Un historique des analyses enregistrées, consultable et supprimable.',
                ].map((t, i) => (
                  <li key={i} className="flex gap-2.5">
                    <CheckCircle2 className="w-4.5 h-4.5 text-teal-500 flex-shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{t}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 p-4 rounded-xl bg-amber-50 border border-amber-200 flex gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-amber-800 leading-relaxed">
                  <strong>Cadre d'usage :</strong> BilanTech est un outil d'aide à l'interprétation biologique.
                  Il ne constitue pas un diagnostic médical et ne remplace pas le jugement d'un professionnel de santé.
                </p>
              </div>
            </Card>
          </section>

          {/* 2. Problème & solution */}
          <section id="probleme">
            <Card>
              <h2 className="flex items-center gap-2 text-xl font-bold text-slate-800 mb-4">
                <Puzzle className="w-5 h-5 text-teal-600" /> Problème & solution
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="p-5 rounded-xl bg-slate-50 border border-slate-200">
                  <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                    <AlertTriangle className="w-4.5 h-4.5 text-rose-500" /> Le problème
                  </h3>
                  <ul className="space-y-2 text-sm text-slate-600 leading-relaxed">
                    <li>Un bilan complet contient des dizaines de paramètres à interpréter simultanément.</li>
                    <li>Les valeurs de référence varient selon le sexe et le contexte clinique.</li>
                    <li>Les croisements entre bilans (anémie + martial, iono + fonction rénale…) sont difficiles à mentaliser.</li>
                    <li>Risque d'erreurs d'interprétation, de retard diagnostique et de surcharge cognitive.</li>
                  </ul>
                </div>
                <div className="p-5 rounded-xl bg-teal-50 border border-teal-200">
                  <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                    <CheckCircle2 className="w-4.5 h-4.5 text-teal-600" /> La solution
                  </h3>
                  <ul className="space-y-2 text-sm text-slate-700 leading-relaxed">
                    <li>Saisie guidée par catégorie, avec conversion automatique d'unités (mg/dL ↔ mmol/L, etc.).</li>
                    <li>Interprétation instantanée basée sur un référentiel de normes intégré, sans connexion à un laboratoire.</li>
                    <li>Moteur de croisement multi-bilans en temps réel : la valeur ajoutée centrale du projet.</li>
                    <li>Synthèse clinico-biologique rédigée automatiquement et assistant de questions-réponses.</li>
                  </ul>
                </div>
              </div>
              <div className="mt-5 flex items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <Clock className="w-5 h-5 text-teal-600 flex-shrink-0" />
                <p className="text-sm text-slate-600">
                  <strong className="text-slate-800">Démonstration du flux en 4 temps :</strong> Saisie des valeurs → Interprétation par bilan → Interprétation croisée → Synthèse et enregistrement.
                </p>
              </div>
            </Card>
          </section>

          {/* 3. Fonctionnalités */}
          <section id="fonctionnalites">
            <Card>
              <h2 className="flex items-center gap-2 text-xl font-bold text-slate-800 mb-4">
                <Zap className="w-5 h-5 text-teal-600" /> Fonctionnalités
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { icon: <FlaskConical className="w-5 h-5" />, title: 'Saisie par catégorie', desc: 'Regroupement des 87 paramètres en 15 bilans (hématologie, rénal, hépatique, thyroïde…). Champs numériques adaptés avec unité principale et unités alternatives converties automatiquement.' },
                  { icon: <Users className="w-5 h-5" />, title: 'Profil patient', desc: 'Nom, âge et sexe. Le sexe sélectionne les valeurs de référence spécifiques (hémoglobine, ferritine, HDL, créatinine…).' },
                  { icon: <Cpu className="w-5 h-5" />, title: 'Interprétation par bilan', desc: 'Chaque valeur est classée : normal, bas, élevé, critique bas ou critique haut, avec phrase d\'interprétation générée et normes affichées dans l\'unité choisie.' },
                  { icon: <Puzzle className="w-5 h-5" />, title: 'Interprétation croisée', desc: '30 règles détectent les associations entre bilans et proposent orientation, diagnostics différentiels et examens complémentaires.' },
                  { icon: <MessageSquare className="w-5 h-5" />, title: 'Chatbot d\'orientation', desc: 'Assistant en langage naturel : résumé du patient, liste des anomalies, valeurs critiques, associations détectées, examens à demander, explication d\'un paramètre précis.' },
                  { icon: <Database className="w-5 h-5" />, title: 'Historique persistant', desc: 'Enregistrement des analyses dans une base de données, rechargement d\'une analyse antérieure en un clic, suppression individuelle.' },
                ].map((f, i) => (
                  <div key={i} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:border-teal-300 hover:bg-teal-50/30 transition-colors">
                    <div className="flex items-center gap-2.5 mb-2">
                      <div className="w-9 h-9 rounded-lg bg-teal-50 flex items-center justify-center text-teal-600 flex-shrink-0">{f.icon}</div>
                      <h3 className="font-semibold text-slate-800 text-sm">{f.title}</h3>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">{f.desc}</p>
                  </div>
                ))}
              </div>
            </Card>
          </section>

          {/* 4. Moteur d'interprétation */}
          <section id="moteur">
            <Card>
              <h2 className="flex items-center gap-2 text-xl font-bold text-slate-800 mb-4">
                <Cpu className="w-5 h-5 text-teal-600" /> Moteur d'interprétation
              </h2>

              <h3 className="font-semibold text-slate-800 text-sm mb-2">Niveau 1 — Lecture paramétrique</h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-4">
                Chaque paramètre possède une fiche de référence : plage normale (min-max), seuils critiques bas/hauts,
                et selon les cas des normes spécifiques par sexe. La sévérité est déterminée par comparaison directe :
                normal → bas/élevé → critique. Le référentiel couvre 87 paramètres.
              </p>

              <h3 className="font-semibold text-slate-800 text-sm mb-2">Niveau 2 — Croisement multi-bilans</h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-4">
                30 règles combinent plusieurs paramètres pour faire émerger des profils cliniques qu'une lecture
                isolée ne révélerait pas. Exemples représentatifs :
              </p>
              <div className="overflow-x-auto mb-5">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs uppercase tracking-wider text-slate-500 border-b border-slate-200">
                      <th className="py-2 pr-4">Profil détecté</th>
                      <th className="py-2 pr-4">Combinaison déclenchante</th>
                      <th className="py-2">Orientation proposée</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {crossRefExamples.map((r, i) => (
                      <tr key={i} className="align-top">
                        <td className="py-2.5 pr-4 font-medium text-slate-800">{r.title}</td>
                        <td className="py-2.5 pr-4 text-slate-600">{r.pattern}</td>
                        <td className="py-2.5 text-teal-700">{r.orientation}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h3 className="font-semibold text-slate-800 text-sm mb-2">Niveau 3 — Synthèse clinico-biologique</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Regroupement des résultats : bilans critiques d'abord, puis anomalies, associations détectées,
                et bilans normaux — le tout rédigé en un texte structuré avec rappel systématique du cadre d'usage
                (aide à l'interprétation, pas un diagnostic).
              </p>
            </Card>
          </section>

          {/* 5. Architecture */}
          <section id="architecture">
            <Card>
              <h2 className="flex items-center gap-2 text-xl font-bold text-slate-800 mb-4">
                <Layers className="w-5 h-5 text-teal-600" /> Architecture technique
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                {stack.map((s, i) => (
                  <div key={i} className="flex gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="w-10 h-10 rounded-lg bg-teal-50 flex items-center justify-center text-teal-600 flex-shrink-0">{s.icon}</div>
                    <div>
                      <h3 className="font-semibold text-slate-800 text-sm">{s.name}</h3>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">{s.role}</p>
                    </div>
                  </div>
                ))}
              </div>

              <h3 className="font-semibold text-slate-800 text-sm mb-3">Flux de données</h3>
              <div className="flex flex-col sm:flex-row items-stretch gap-2 text-sm">
                {[
                  { label: 'Saisie utilisateur', desc: 'valeurs + profil patient' },
                  { label: 'Normalisation', desc: 'conversion vers l\'unité de base' },
                  { label: 'Moteur d\'interprétation', desc: 'sévérité + croisements + synthèse' },
                  { label: 'Affichage / persistance', desc: 'résultats + historique en base' },
                ].map((step, i) => (
                  <div key={i} className="flex-1 flex sm:flex-col items-center sm:items-start gap-2 p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="w-6 h-6 rounded-full bg-teal-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">{i + 1}</span>
                    <div>
                      <p className="font-semibold text-slate-800">{step.label}</p>
                      <p className="text-xs text-slate-500">{step.desc}</p>
                    </div>
                    {i < 3 && <ArrowRight className="w-4 h-4 text-slate-400 hidden sm:block mt-2 rotate-90 sm:rotate-0" />}
                  </div>
                ))}
              </div>
              <p className="mt-4 text-sm text-slate-500 leading-relaxed">
                Toute la logique d'interprétation s'exécute localement dans le navigateur : aucune donnée patient
                n'est transmise à un service d'IA tiers. Seules les analyses explicitement enregistrées sont
                stockées dans la base de données.
              </p>
            </Card>
          </section>

          {/* 6. Données */}
          <section id="donnees">
            <Card>
              <h2 className="flex items-center gap-2 text-xl font-bold text-slate-800 mb-4">
                <Database className="w-5 h-5 text-teal-600" /> Modèle de données
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-4">
                Une table unique <code className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 text-xs">analyses</code> conserve
                chaque interprétation enregistrée :
              </p>
              <div className="overflow-x-auto mb-5">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs uppercase tracking-wider text-slate-500 border-b border-slate-200">
                      <th className="py-2 pr-4">Champ</th>
                      <th className="py-2">Contenu</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {[
                      ['patient_name / patient_age / patient_sex', 'Identification du patient (nom libre, âge, sexe M/F)'],
                      ['lab_values', 'Toutes les valeurs saisies, normalisées dans l\'unité de base'],
                      ['interpretation', 'Le résultat complet du moteur : statuts par bilan, croisements, synthèse'],
                      ['created_at', 'Horodatage automatique'],
                    ].map(([f, d], i) => (
                      <tr key={i}>
                        <td className="py-2.5 pr-4 font-mono text-xs text-teal-700">{f}</td>
                        <td className="py-2.5 text-slate-600">{d}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {categories.map((c) => (
                  <div key={c.name} className="flex items-center justify-between px-4 py-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-sm text-slate-700">{c.name}</span>
                    <span className="text-xs font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full">{c.count} paramètres</span>
                  </div>
                ))}
                <div className="flex items-center justify-between px-4 py-2.5 rounded-lg bg-teal-50 border border-teal-200">
                  <span className="text-sm font-semibold text-slate-800">Bilans couverts</span>
                  <span className="text-xs font-semibold text-teal-700 bg-white px-2 py-0.5 rounded-full">15 bilans</span>
                </div>
                <div className="flex items-center justify-between px-4 py-2.5 rounded-lg bg-teal-50 border border-teal-200">
                  <span className="text-sm font-semibold text-slate-800">Total paramètres</span>
                  <span className="text-xs font-semibold text-teal-700 bg-white px-2 py-0.5 rounded-full">87</span>
                </div>
              </div>
            </Card>
          </section>

          {/* 7. Sécurité */}
          <section id="securite">
            <Card>
              <h2 className="flex items-center gap-2 text-xl font-bold text-slate-800 mb-4">
                <ShieldCheck className="w-5 h-5 text-teal-600" /> Sécurité & limites
              </h2>
              <div className="space-y-4">
                <div className="flex gap-3">
                  <Lock className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-slate-800 text-sm">Sécurité d'accès à la base</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      La sécurité au niveau des lignes (RLS) est activée sur la table d'analyses : toute lecture ou
                      écriture passe par des règles explicites de la base, et non par le seul code de l'application.
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Scale className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-slate-800 text-sm">Limites actuelles et cadre réglementaire</h3>
                    <ul className="text-sm text-slate-600 leading-relaxed space-y-1.5 mt-1">
                      <li>• L'application fonctionne aujourd'hui en usage partagé, sans comptes utilisateurs ni authentification : un workstream identifié consiste à ajouter des comptes pour isoler les données de chaque praticien.</li>
                      <li>• Aucune donnée anonyme n'est transmise à un tiers ; les saisies non enregistrées restent dans le navigateur.</li>
                      <li>• Le référentiel de normes est générique : les intervalles des laboratoires peuvent différer légèrement.</li>
                      <li>• Un usage clinique en production exigerait une qualification comme dispositif médical et une conformité RGPD complète.</li>
                    </ul>
                  </div>
                </div>
              </div>
            </Card>
          </section>

          {/* 8. Cibles */}
          <section id="cibles">
            <Card>
              <h2 className="flex items-center gap-2 text-xl font-bold text-slate-800 mb-4">
                <Users className="w-5 h-5 text-teal-600" /> Utilisateurs cibles
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-xl bg-teal-50 border border-teal-200">
                  <Stethoscope className="w-6 h-6 text-teal-600 mb-3" />
                  <h3 className="font-semibold text-slate-800 mb-2">Médecins et professionnels de santé</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Gain de temps dans la lecture des bilans, réduction du risque d'erreur d'interprétation,
                    aide à la décision avec orientations et examens complémentaires suggérés.
                  </p>
                </div>
                <div className="p-5 rounded-xl bg-slate-50 border border-slate-200">
                  <GraduationCap className="w-6 h-6 text-slate-500 mb-3" />
                  <h3 className="font-semibold text-slate-800 mb-2">Étudiants (médecine, pharmacie, biologie)</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Outil pédagogique : apprendre à lire un bilan, comprendre les associations entre bilans
                    et s'entraîner au raisonnement clinico-biologique via le chatbot.
                  </p>
                </div>
              </div>
            </Card>
          </section>

          {/* 9. Roadmap */}
          <section id="roadmap">
            <Card>
              <h2 className="flex items-center gap-2 text-xl font-bold text-slate-800 mb-4">
                <GitBranch className="w-5 h-5 text-teal-600" /> Perspectives d'évolution
              </h2>
              <div className="space-y-3">
                {[
                  { icon: <Lock className="w-4 h-4" />, horizon: 'Court terme', text: 'Comptes utilisateurs et authentification pour isoler les données de chaque praticien.' },
                  { icon: <Rocket className="w-4 h-4" />, horizon: 'Moyen terme', text: 'Enrichissement du référentiel (nouvelles catégories, normes pédiatriques), export PDF de la synthèse, application mobile installable.' },
                  { icon: <Cpu className="w-4 h-4" />, horizon: 'Long terme', text: 'Interprétation assistée par IA sur les cas complexes, intégration aux logiciels de laboratoire, qualification dispositif médical.' },
                ].map((r, i) => (
                  <div key={i} className="flex gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="w-9 h-9 rounded-lg bg-teal-50 flex items-center justify-center text-teal-600 flex-shrink-0">{r.icon}</div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">{r.horizon}</p>
                      <p className="text-sm text-slate-600 leading-relaxed mt-1">{r.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </section>

          {/* Footer */}
          <footer className="text-center py-8 text-sm text-slate-400">
            <Printer className="w-4 h-4 inline-block mr-1 no-print" />
            BilanTech · Fiche technique · 2026 — Document de présentation du projet, générée à partir de l'application réelle.
          </footer>
        </div>
      </div>
    </div>
  );
}
