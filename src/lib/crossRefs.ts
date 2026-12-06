import type { CrossReference } from './types';

interface Values {
  [testId: string]: number;
}

const has = (v: Values, id: string, dir: 'high' | 'low' | 'any' = 'any'): boolean => {
  if (v[id] === undefined || v[id] === null) return false;
  if (dir === 'any') return true;
  const test = testMapRef[id];
  if (!test) return false;
  const range = test.sexSpecific ? test.refRange : test.refRange;
  if (dir === 'high') return v[id] > range.max;
  return v[id] < range.min;
};

let testMapRef: Record<string, { refRange: { min: number; max: number }; sexSpecific?: any }> = {};

export function evaluateCrossReferences(values: Values, testMap: Record<string, any>): CrossReference[] {
  testMapRef = testMap;
  const refs: CrossReference[] = [];

  // 1. Carence martiale: Hb ↓ + VGM ↓ + Ferritine ↓ + CST ↓
  if (has(values, 'hb', 'low') && has(values, 'vgm', 'low') && has(values, 'ferritine', 'low') && has(values, 'cst', 'low')) {
    refs.push({
      title: 'Profil évocateur d\'une carence martiale',
      description: 'L\'association d\'une anémie (Hb basse), microcytaire (VGM bas), d\'une ferritine basse et d\'un CST bas est très évocatrice d\'une carence en fer.',
      relatedTests: ['hb', 'vgm', 'ferritine', 'cst', 'tcmh'],
      orientation: 'Carence martiale probable (anémie microcytaire hypochrome ferriprive).',
      differentials: ['Thalassémie (VGM bas mais ferritine normale/élevée)', 'Anémie des maladies chroniques (ferritine normale/élevée, CST bas)', 'Sidéroblastique (VGM peut être normal ou élevé)'],
      additionalTests: ['Frottis sanguin', 'Recherche de saignement (FOGD/coloscopie selon contexte)', 'Bilan gynécologique si femme', 'Ferritine + CST de contrôle'],
    });
  }

  // 2. Anémie microcytaire sans carence évidente
  if (has(values, 'hb', 'low') && has(values, 'vgm', 'low') && !has(values, 'ferritine', 'low')) {
    refs.push({
      title: 'Anémie microcytaire non ferriprive',
      description: 'Anémie microcytaire sans effondrement de la ferritine. La thalassémie ou l\'anémie inflammatoire doivent être évoquées.',
      relatedTests: ['hb', 'vgm', 'ferritine', 'cst', 'tcmh'],
      orientation: 'Recherche d\'une thalassémie ou d\'une anémie des maladies chroniques.',
      differentials: ['Thalassémie mineure', 'Anémie inflammatoire', 'Sidéroblastique'],
      additionalTests: ['Électrophorèse de l\'hémoglobine', 'Frottis sanguin', 'CRP/VS', 'Enquête familiale'],
    });
  }

  // 3. Insuffisance rénale: Créatinine ↑ + DFG ↓ + ACR ↑
  if (has(values, 'creat', 'high') && has(values, 'dfg', 'low') && has(values, 'acr', 'high')) {
    refs.push({
      title: 'Anomalie de la fonction rénale avec atteinte urinaire',
      description: 'L\'élévation de la créatinine, la baisse du DFG et l\'augmentation de l\'ACR traduisent une atteinte rénale avec composante glomérulaire.',
      relatedTests: ['creat', 'dfg', 'uree', 'acr', 'na_renal', 'k_renal'],
      orientation: 'Insuffisance rénale avec protéinurie glomérulaire.',
      differentials: ['Néphropathie diabétique', 'Néphropathie hypertensive', 'Glomérulonéphrite', 'Néphropathie tubulo-interstitielle'],
      additionalTests: ['Protéinurie des 24h', 'Échographie rénale', 'Sédiment urinaire', 'Immunologie (ANA, anti-DNA, C3/C4)', 'Biopsie rénale si indiquée'],
    });
  }

  // 4. Insuffisance rénale sans protéinurie
  if (has(values, 'creat', 'high') && has(values, 'dfg', 'low') && !has(values, 'acr', 'high')) {
    refs.push({
      title: 'Insuffisance rénale sans protéinurie significative',
      description: 'Élévation de la créatinine et baisse du DFG sans protéinurie glomérulaire majeure.',
      relatedTests: ['creat', 'dfg', 'uree', 'na_renal', 'k_renal'],
      orientation: 'Atteinte tubulo-interstitielle ou post-rénale à évoquer.',
      differentials: ['Néphropathie tubulo-interstitielle', 'Obstacle urinaire (lithiase, hypertrophie prostatique)', 'Néphropathie ischémique', 'AKI pré-rénale'],
      additionalTests: ['Échographie rénale (obstacle ?)', 'BU + ECBU', 'Protéinurie des 24h', 'Ionogramme urinaire'],
    });
  }

  // 5. Profil hépatique cytolytique: ASAT ↑ + ALAT ↑
  if (has(values, 'asat', 'high') && has(values, 'alat', 'high')) {
    refs.push({
      title: 'Profil de cytolyse hépatique',
      description: 'Élévation prédominante des transaminases (ASAT/ALAT) évoquant une atteinte hépatocytaire.',
      relatedTests: ['asat', 'alat', 'ggt', 'pal', 'bili_tot', 'bili_dir', 'tp', 'albumine'],
      orientation: 'Hépatite cytolytique. Rapport ASAT/ALAT et contexte clinique orientent l\'étiologie.',
      differentials: ['Hépatite virale (B, C)', 'Hépatite alcoolique', 'Stéatohépatite non alcoolique (NASH)', 'Hépatite médicamenteuse', 'Hépatite auto-immune'],
      additionalTests: ['Sérologies virales (HBV, HCV)', 'Fibroscan/échographie', 'Auto-anticorps (FAN, LKM1)', 'Bilan toxicologique', 'GGT et PAL pour confirmer la cytolyse'],
    });
  }

  // 6. Profil cholestatique: PAL ↑ + GGT ↑ + Bili directe ↑
  if (has(values, 'pal', 'high') && has(values, 'ggt', 'high') && has(values, 'bili_dir', 'high')) {
    refs.push({
      title: 'Profil de cholestase',
      description: 'Élévation des PAL, GGT et de la bilirubine directe évoquant une cholestase.',
      relatedTests: ['pal', 'ggt', 'bili_tot', 'bili_dir', 'asat', 'alat'],
      orientation: 'Cholestase à explorer (intra- ou extra-hépatique).',
      differentials: ['Obstacle biliaire (lithiase, tumeur)', 'Cholangite', 'Cirrhose biliaire primitive', 'Cholangite biliaire primitive', 'Médicaments'],
      additionalTests: ['Échographie abdominale', 'MRCP/CPRE si obstacle', 'Anti-mitochondries (CBP)', 'IgM', 'Bilan de coagulation'],
    });
  }

  // 7. Hypothyroïdie: TSH ↑ + FT4 ↓
  if (has(values, 'tsh', 'high') && has(values, 'ft4', 'low')) {
    refs.push({
      title: 'Profil biologique d\'hypothyroïdie',
      description: 'TSH élevée avec FT4 basse = hypothyroïdie avérée.',
      relatedTests: ['tsh', 'ft4', 'ft3', 'anti_tpo', 'anti_tg'],
      orientation: 'Hypothyroïdie franche. Recherche d\'une origine auto-immune.',
      differentials: ['Thyroïdite de Hashimoto', 'Thyroïdite post-partum', 'Hypothyroïdie iatrogène', 'Insuffisance thyroïdienne centrale (rare, FT4 basse avec TSH non élevée)'],
      additionalTests: ['Anti-TPO et anti-thyroglobuline', 'Échographie thyroïdienne', 'TSH de contrôle à 6-8 semaines'],
    });
  }

  // 8. Hyperthyroïdie: TSH ↓ + FT4 ↑
  if (has(values, 'tsh', 'low') && has(values, 'ft4', 'high')) {
    refs.push({
      title: 'Profil biologique d\'hyperthyroïdie',
      description: 'TSH freinée avec FT4 élevée = hyperthyroïdie avérée.',
      relatedTests: ['tsh', 'ft4', 'ft3', 'trab', 'anti_tpo'],
      orientation: 'Hyperthyroïdie. La cause (Basedow, nodule toxique, thyroïdite) est à préciser.',
      differentials: ['Maladie de Basedow (TRAb +)', 'Goitre multinodulaire toxique', 'Adénome toxique', 'Thyroïdite (transitoire)'],
      additionalTests: ['TRAb', 'Scintigraphie thyroïdienne', 'Échographie thyroïdienne', 'FT3 si FT4 normal'],
    });
  }

  // 9. Diabète: Glycémie à jeun ↑ + HbA1c ↑
  if (has(values, 'glyc_jun', 'high') && has(values, 'hba1c', 'high')) {
    refs.push({
      title: 'Profil biologique de diabète sucré',
      description: 'Glycémie à jeun élevée et HbA1c élevée confirment un diabète.',
      relatedTests: ['glyc_jun', 'hba1c', 'glyc_rand', 'insuline'],
      orientation: 'Diabète sucré. Type 1 vs Type 2 à déterminer selon le contexte clinique.',
      differentials: ['Diabète de type 2', 'Diabète de type 1 (si jeune, cétonurie, insuline basse)', 'Diabète secondaire (corticoïdes, pancréatopathie)', 'Diabète gestationnel'],
      additionalTests: ['C-peptide / insuline', 'Anti-anticorps anti-îlots (anti-GAD, anti-IA2)', 'Bilan rénal (DFG, ACR)', 'Bilan lipidique', 'BU (glycosurie, cétonurie)'],
    });
  }

  // 10. Hyperglycémie modérée sans HbA1c
  if (has(values, 'glyc_jun', 'high') && !has(values, 'hba1c', 'high')) {
    refs.push({
      title: 'Hyperglycémie à confirmer',
      description: 'Glycémie à jeun élevée sans confirmation par l\'HbA1c. Une hyperglycémie modérée ou un prédiabète sont possibles.',
      relatedTests: ['glyc_jun', 'hba1c', 'glyc_rand'],
      orientation: 'Prédiabète ou diabète récent, à confirmer.',
      differentials: ['Prédiabète', 'Diabète débutant', 'Hyperglycémie de stress', 'Erreur pré-analytique'],
      additionalTests: ['HbA1c de contrôle', 'Glycémie à jeun de contrôle', 'HGPO si doute', 'Bilan lipidique'],
    });
  }

  // 11. Hypoglycémie: Glycémie ↓
  if (has(values, 'glyc_jun', 'low')) {
    refs.push({
      title: 'Hypoglycémie',
      description: 'Glycémie à jeun basse. En dehors d\'un traitement hypoglycémiant, une cause organique doit être recherchée.',
      relatedTests: ['glyc_jun', 'insuline', 'hba1c'],
      orientation: 'Hypoglycémie à explorer étiologiquement.',
      differentials: ['Insulinome (insuline haute)', 'Traitement hypoglycémiant', 'Insuffisance surrénalienne', 'Carence nutritionnelle', 'Hypoglycémie réactionnelle'],
      additionalTests: ['Insuline + peptide C à jeun', 'Cortisol', 'Bilan hépatique', 'Recherche de prise médicamenteuse'],
    });
  }

  // 12. Hypercalcémie: Ca ↑ + PTH variable
  if (has(values, 'ca', 'high')) {
    refs.push({
      title: 'Hypercalcémie',
      description: 'Calcémie élevée. Le dosage de la PTH permet de distinguer une origine parathyroïdienne (PTH haute/inadaptée) d\'une origine non-PTH (PTH basse).',
      relatedTests: ['ca', 'ca_corr', 'pth', 'phos', 'vitd', 'alb'],
      orientation: 'Hypercalcémie. Interpréter selon la PTH.',
      differentials: ['Hyperparathyroïdie (primitive/secondaire)', 'Hypercalcémie maligne (PTH basse, PTHrP)', 'Intoxication vitamine D', 'Sarcoïdose', 'Hyperthyroïdie', 'Immobilisation'],
      additionalTests: ['PTH', 'Calcium corrigé', 'Phosphore', 'Vitamine D', 'Électrophorèse des protéines', 'Imagerie parathyroïdienne'],
    });
  }

  // 13. Hypocalcémie: Ca ↓
  if (has(values, 'ca', 'low')) {
    refs.push({
      title: 'Hypocalcémie',
      description: 'Calcémie basse. À corréler avec l\'albumine et la PTH.',
      relatedTests: ['ca', 'ca_corr', 'pth', 'phos', 'mg', 'vitd'],
      orientation: 'Hypocalcémie. PTH et vitamine D orientent l\'étiologie.',
      differentials: ['Hypoparathyroïdie (PTH basse)', 'Carence en vitamine D (PTH haute)', 'Hypomagnésémie', 'Insuffisance rénale', 'Chondrocalcinose'],
      additionalTests: ['Calcium corrigé', 'PTH', 'Vitamine D', 'Magnésium', 'Bilan rénal'],
    });
  }

  // 14. Hyponatrémie: Na ↓
  if (has(values, 'na_iono', 'low') || has(values, 'na_renal', 'low')) {
    refs.push({
      title: 'Hyponatrémie',
      description: 'Natrémie basse. L\'osmolalité, l\'état volémique et la natriurie orientent le mécanisme.',
      relatedTests: ['na_iono', 'na_renal', 'osm', 'k_iono', 'cl_iono', 'hco3_iono', 'creat'],
      orientation: 'Trouble hydro-électrolytique à explorer (SIADH, hypovolémie, hypervolémie).',
      differentials: ['SIADH', 'Déshydratation extracellulaire', 'Insuffisance cardiaque/cirrhose', 'Hypothyroïdie', 'Insuffisance surrénalienne', 'Polydipsie'],
      additionalTests: ['Osmolalité sérique et urinaire', 'Natriurie', 'Cortisol', 'TSH', 'BU', 'Examen clinique (état volémique)'],
    });
  }

  // 15. Hyperkaliémie: K ↑
  if (has(values, 'k_iono', 'high') || has(values, 'k_renal', 'high')) {
    refs.push({
      title: 'Hyperkaliémie',
      description: 'Kaliémie élevée. Urgence potentielle (risque cardiaque). À corréler avec l\'ECG et la fonction rénale.',
      relatedTests: ['k_iono', 'k_renal', 'creat', 'dfg', 'na_iono', 'hco3_iono'],
      orientation: 'Hyperkaliémie. Recherche d\'une cause (insuffisance rénale, acidose, hyperaldostéronisme, iatrogène).',
      differentials: ['Insuffisance rénale', 'Acidose métabolique', 'Hyperkaliémie iatrogène (IEC/ARA2, diurétiques épargneurs)', 'Insuffisance surrénalienne', 'Hémolyse/erreur pré-analytique'],
      additionalTests: ['ECG en urgence', 'Gazométrie', 'Aldostérone/rénine', 'Bilan rénal', 'Contrôle kaliémie'],
    });
  }

  // 16. Hypokaliémie: K ↓
  if (has(values, 'k_iono', 'low') || has(values, 'k_renal', 'low')) {
    refs.push({
      title: 'Hypokaliémie',
      description: 'Kaliémie basse. À corréler avec la pression artérielle et la kaliurèse.',
      relatedTests: ['k_iono', 'k_renal', 'na_iono', 'hco3_iono', 'creat', 'mg'],
      orientation: 'Hypokaliémie. Origine digestive ou rénale (diurétiques, hyperaldostéronisme).',
      differentials: ['Diurétiques', 'Vomissements/diarrhée', 'Hyperaldostéronisme primaire', 'Acidose tubulaire rénale', 'Alcalose métabolique'],
      additionalTests: ['Kaliurèse des 24h', 'Aldostérone/rénine', 'Gazométrie', 'Magnésium', 'ECG'],
    });
  }

  // 17. Syndrome inflammatoire: CRP ↑ + VS ↑ + Fibrinogène ↑
  if (has(values, 'crp', 'high') && (has(values, 'vs', 'high') || has(values, 'fibrino', 'high'))) {
    refs.push({
      title: 'Syndrome inflammatoire biologique',
      description: 'Élévation de la CRP et d\'autres marqueurs inflammatoires (VS, fibrinogène).',
      relatedTests: ['crp', 'vs', 'fibrino', 'gb', 'neutro', 'ferritine_inflam'],
      orientation: 'Syndrome inflammatoire. Contexte clinique indispensable (infectieux, auto-immun, néoplasique).',
      differentials: ['Infection bactérienne', 'Infection virale', 'Maladie auto-immune/inflammatoire', 'Pathologie néoplasique', 'Maladie thrombotique'],
      additionalTests: ['NFS + formule', 'Procalcitonine (si infection bactérienne suspectée)', 'Hémocultures', 'Sérologies', 'Imagerie selon clinique', 'Électrophorèse des protéines'],
    });
  }

  // 18. Thrombopénie: Plaq ↓
  if (has(values, 'plat', 'low')) {
    refs.push({
      title: 'Thrombopénie',
      description: 'Numération plaquettaire basse. À corréler avec le contexte (saignement, infection, médication).',
      relatedTests: ['plat', 'gb', 'hb', 'creat', 'inr', 'tp'],
      orientation: 'Thrombopénie. Mécanisme central ou périphérique à préciser.',
      differentials: ['Thrombopénie centrale (aplasie, leucémie, myélodysplasie)', 'Thrombopénie périphérique (ITP, CIVD, microangiopathie)', 'Hypersplénisme', 'Thrombopénie induite (médicaments, infections)'],
      additionalTests: ['Frottis sanguin', 'Myélogramme/biopsie ostéomédullaire si central', 'Bilan de coagulation (TP, TCA, D-Dimères)', 'Recherche de CIVD', 'Sérologies (VIH, VHC, VHB)'],
    });
  }

  // 19. Leucocytose + neutrophilie + CRP ↑ = infection bactérienne probable
  if (has(values, 'gb', 'high') && has(values, 'neutro', 'high') && has(values, 'crp', 'high')) {
    refs.push({
      title: 'Profil évocateur d\'infection bactérienne',
      description: 'Hyperleucocytose à polynucléaires neutrophiles avec CRP élevée.',
      relatedTests: ['gb', 'neutro', 'crp', 'pct', 'lympho'],
      orientation: 'Syndrome infectieux bactérien probable.',
      differentials: ['Infection bactérienne localisée', 'Sepsis', 'Syndrome de réponse inflammatoire systémique (SIRS)', 'Stress/épilepsie/corticoïdes (sans infection)'],
      additionalTests: ['Hémocultures', 'ECBU', 'Procalcitonine', 'Imagerie selon point d\'appel', 'Lactates si sepsis suspecté'],
    });
  }

  // 20. Leucopénie + lymphopénie
  if (has(values, 'gb', 'low') && has(values, 'lympho', 'low')) {
    refs.push({
      title: 'Leucopénie avec lymphopénie',
      description: 'Baisse des leucocytes avec lymphopénie.',
      relatedTests: ['gb', 'lympho', 'neutro', 'plat', 'hb'],
      orientation: 'Aplasie médicamenteuse, virale ou immunologique à évoquer.',
      differentials: ['Infection virale (VIH, EBV, CMV)', 'Aplasie médicamenteuse', 'Hypersplénisme', 'Leucémie/Lymphome', 'Insuffisance médullaire'],
      additionalTests: ['Sérologies virales', 'Frottis sanguin', 'Myélogramme si nécessaire', 'Échographie (rate)'],
    });
  }

  // 21. Pancréatite: Lipase ↑ (×3 N)
  if (has(values, 'lipase', 'high')) {
    refs.push({
      title: 'Élévation de la lipase',
      description: 'Lipase élevée, évocatrice d\'une atteinte pancréatique si > 3× la normale.',
      relatedTests: ['lipase', 'amylase', 'glyc_jun', 'asat', 'alat', 'ggt', 'bili_tot'],
      orientation: 'Pancréatite aiguë probable si lipase > 3× N. Étiologie à rechercher.',
      differentials: ['Pancréatite biliaire', 'Pancréatite alcoolique', 'Pancréatite médicamenteuse', 'Pancréatite auto-immune', 'Hypertriglycéridémie'],
      additionalTests: ['Scanner abdominal', 'Échographie (voies biliaires)', 'Triglycérides', 'Calcémie', 'Bilan hépatique', 'Éthylémie'],
    });
  }

  // 22. Dérèglement lipidique: LDL ↑ + TG ↑
  if (has(values, 'ldl', 'high') && has(values, 'tg', 'high')) {
    refs.push({
      title: 'Dyslipidémie mixte',
      description: 'Élévation du LDL et des triglycérides.',
      relatedTests: ['chol', 'ldl', 'hdl', 'tg', 'non_hdl', 'glyc_jun', 'hba1c'],
      orientation: 'Dyslipidémie mixte. Évaluation du risque cardiovasculaire global.',
      differentials: ['Dyslipidémie familiale combinée', 'Diabète/hyperglycémie associée', 'Hypothyroïdie', 'Syndrome métabolique', 'Alcool'],
      additionalTests: ['Glycémie/HbA1c', 'TSH', 'Bilan hépatique', 'Apolipoprotéine B', 'Lp(a)'],
    });
  }

  // 23. Hypertriglycéridémie isolée + pancréatite
  if (has(values, 'tg', 'high') && has(values, 'tg', 'any') && values['tg'] > 500 && has(values, 'lipase', 'high')) {
    refs.push({
      title: 'Pancréatite hypertriglycéridémique',
      description: 'Triglycérides très élevés avec lipase haute évoquant une pancréatie hypertriglycéridémique.',
      relatedTests: ['tg', 'lipase', 'chol', 'ldl', 'hdl'],
      orientation: 'Pancréatite sur hypertriglycéridémie.',
      differentials: ['Hypertriglycéridémie familiale', 'Diabète déséquilibré', 'Alcool', 'Médicaments'],
      additionalTests: ['Glycémie/HbA1c', 'Bilan hépatique', 'Éthylémie', 'Lipasémie de contrôle'],
    });
  }

  // 24. Cardiaque: Troponine ↑
  if (has(values, 'trop', 'high')) {
    refs.push({
      title: 'Élévation de la troponine',
      description: 'Troponine élevée. À interpréter avec la clinique et l\'ECG.',
      relatedTests: ['trop', 'bnp', 'crp_card', 'creat', 'k_iono'],
      orientation: 'Syndrome coronarien aigu probable si contexte clinique compatible.',
      differentials: ['SCA ST+/ST-', 'Myocardite', 'Insuffisance rénale (troponine chronique)', 'Embolie pulmonaire', 'Sepsis sévère', 'Insuffisance cardiaque'],
      additionalTests: ['ECG', 'Troponine de contrôle (cinétique)', 'BNP/NT-proBNP', 'Échographie cardiaque', 'Coronarographie si indiquée'],
    });
  }

  // 25. Insuffisance cardiaque: BNP ↑
  if (has(values, 'bnp', 'high')) {
    refs.push({
      title: 'Élévation du BNP/NT-proBNP',
      description: 'BNP élevé, compatible avec une dysfonction ventriculaire.',
      relatedTests: ['bnp', 'trop', 'creat', 'na_iono', 'k_iono'],
      orientation: 'Insuffisance cardiaque probable. À corréler avec la clinique et l\'échographie.',
      differentials: ['Insuffisance cardiaque gauche', 'Insuffisance cardiaque droite', 'Embolie pulmonaire', 'Insuffisance rénale (BNP modérément élevé)'],
      additionalTests: ['Échographie cardiaque', 'BNP de contrôle', 'Radiographie thoracique', 'Pro-BNP', 'Bilan rénal'],
    });
  }

  // 26. Lupus: ANA + + anti-DNA + + C3/C4 ↓
  if (has(values, 'ana', 'high') && has(values, 'anti_dna', 'high') && (has(values, 'c3', 'low') || has(values, 'c4', 'low'))) {
    refs.push({
      title: 'Profil immunologique évocateur de lupus',
      description: 'ANA positifs, anti-DNA élevés et complément bas: profil très évocateur de lupus érythémateux systémique.',
      relatedTests: ['ana', 'anti_dna', 'c3', 'c4', 'creat', 'acr', 'gb', 'plat'],
      orientation: 'Lupus érythémateux systémique avec consommation du complément.',
      differentials: ['Lupus érythémateux systémique', 'Autre connectivite (syndrome des antiphospholipides)', 'Glomérulonéphrite lupique'],
      additionalTests: ['Anti-Sm, anti-RNP', 'Anticorps antiphospholipides', 'Anticoagulant lupique', 'BU/ACR (atteinte rénale)', 'Immunofixation'],
    });
  }

  // 27. Polyarthrite rhumatoïde: FR + + anti-CCP +
  if (has(values, 'fr', 'high') && has(values, 'anti_ccp', 'high')) {
    refs.push({
      title: 'Profil évocateur de polyarthrite rhumatoïde',
      description: 'Facteur rhumatoïde et anti-CCP positifs: forte valeur prédictive pour la polyarthrite rhumatoïde.',
      relatedTests: ['fr', 'anti_ccp', 'crp', 'vs', 'ana'],
      orientation: 'Polyarthrite rhumatoïde probable (anti-CCP très spécifique).',
      differentials: ['Polyarthrite rhumatoïde', 'Autre rhumatisme inflammatoire', 'Syndrome de Sjögren secondaire'],
      additionalTests: ['Radiographies des mains/pieds', 'CRP/VS', 'Échographie articulaire', 'NFS, bilan hépatique/renal'],
    });
  }

  // 28. CIVD: Plaq ↓ + INR ↑ + TP ↓
  if (has(values, 'plat', 'low') && has(values, 'inr', 'high') && has(values, 'tp', 'low')) {
    refs.push({
      title: 'Profil évocateur de CIVD',
      description: 'Thrombopénie, allongement du TP/INR: suspicion de coagulation intravasculaire disséminée.',
      relatedTests: ['plat', 'inr', 'tp', 'fibrino', 'hb'],
      orientation: 'CIVD à confirmer (D-Dimères, facteurs).',
      differentials: ['CIVD', 'Insuffisance hépatique sévère', 'Thrombopénie + coagulopathie isolée'],
      additionalTests: ['D-Dimères', 'TCA', 'Fibrinogène', 'PDF', 'Frottis sanguin'],
    });
  }

  // 29. Insuffisance hépatique: Albumine ↓ + TP ↓ + Bili ↑
  if (has(values, 'albumine', 'low') && has(values, 'tp', 'low') && has(values, 'bili_tot', 'high')) {
    refs.push({
      title: 'Profil d\'insuffisance hépatique',
      description: 'Baisse de l\'albumine et du TP avec hyperbilirubinémie: insuffisance hépatocellulaire.',
      relatedTests: ['albumine', 'tp', 'inr', 'bili_tot', 'asat', 'alat', 'ggt', 'pal'],
      orientation: 'Insuffisance hépatique. Évaluation de la gravité (score de Child-Pugh).',
      differentials: ['Cirrhose décompensée', 'Hépatite fulminante', 'Insuffisance hépatique chronique'],
      additionalTests: ['Échographie/Scanner abdominal', 'Fibroscan', 'Sérologies virales', 'Alpha-fœtoprotéine', 'NFS, plaquettes', 'Ionogramme'],
    });
  }

  // 30. Carence vitamine D: Vit D ↓ + Ca ↓/normal + PTH ↑
  if (has(values, 'vitd', 'low') && has(values, 'pth', 'high')) {
    refs.push({
      title: 'Carence en vitamine D avec hyperparathyroïdie secondaire',
      description: 'Vitamine D basse avec PTH élevée: hyperparathyroïdie secondaire à la carence.',
      relatedTests: ['vitd', 'pth', 'ca', 'ca_corr', 'phos', 'pal_phos'],
      orientation: 'Carence en vitamine D avec hyperparathyroïdie secondaire.',
      differentials: ['Carence simple', 'Ostéomalacie', 'Malabsorption'],
      additionalTests: ['Calcium corrigé', 'Phosphore', 'PAL osseuses', 'Densitométrie osseuse', 'Bilan rénal'],
    });
  }

  return refs;
}
