import type { FullInterpretation, Sex } from './types';
import { labCategories, allTests, testMap } from './labData';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

interface ChatContext {
  interpretation: FullInterpretation | null;
  values: Record<string, number>;
  patientName: string;
  patientAge: string;
  patientSex: Sex;
}

function normalize(str: string): string {
  return str.toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function findTestIds(query: string): string[] {
  const q = normalize(query);
  return allTests.filter((t) => {
    const label = normalize(t.label);
    const id = normalize(t.id);
    return q.includes(label) || q.includes(id) || q.includes(label.split(' ')[0]);
  }).map((t) => t.id);
}

function findCategoryIds(query: string): string[] {
  const q = normalize(query);
  return labCategories.filter((c) => {
    const name = normalize(c.name);
    return q.includes(normalize(c.id)) || name.split(/[\s/]+/).some((word) => word.length > 3 && q.includes(word));
  }).map((c) => c.id);
}

function getAbnormalResults(interp: FullInterpretation | null) {
  if (!interp) return [];
  return interp.categories.flatMap((c) =>
    c.results.filter((r) => r.severity !== 'normal')
  );
}

function getCriticalResults(interp: FullInterpretation | null) {
  if (!interp) return [];
  return interp.categories.flatMap((c) =>
    c.results.filter((r) => r.severity === 'critical_low' || r.severity === 'critical_high')
  );
}

export function generateResponse(query: string, ctx: ChatContext): string {
  const q = normalize(query);
  const { interpretation: interp, values, patientSex } = ctx;

  // Greeting
  if (q.match(/^(bonjour|salut|hello|hi|coucou|hey)/)) {
    return 'Bonjour ! Je suis l\'assistant d\'orientation clinique de BilanTech. ' +
      'Vous pouvez me poser des questions sur les résultats d\'analyses, les anomalies détectées, ' +
      'les associations entre bilans, ou demander des orientations diagnostiques. ' +
      (interp ? 'J\'ai accès aux résultats actuellement affichés.' : 'Aucune analyse n\'est chargée pour le moment. Saisissez des valeurs et lancez l\'interprétation d\'abord.');
  }

  // Help / capabilities
  if (q.match(/(aide|help|que peux|comment ca marche|fonctionnal)/)) {
    return 'Je peux vous aider avec:\n\n' +
      '1. Expliquer un résultat spécifique ("Que signifie une CRP à 50 ?")\n' +
      '2. Résumer les anomalies détectées ("Quelles sont les anomalies ?")\n' +
      '3. Discuter des orientations diagnostiques ("Quels diagnostics envisager ?")\n' +
      '4. Lister les examens complémentaires recommandés ("Quels examens faire ensuite ?")\n' +
      '5. Expliquer une association entre bilans ("Pourquoi VGM bas + ferritine basse ?")\n' +
      '6. Donner une synthèse clinique ("Synthèse du patient")\n\n' +
      'Posez votre question en langage naturel.';
  }

  // Synthesis / summary
  if (q.match(/(synthese|resume|bilan global|vue d ensemble|recap)/)) {
    if (!interp) return 'Aucune interprétation n\'est disponible. Saisissez des valeurs et lancez l\'interprétation d\'abord.';
    return interp.clinicalSynthesis;
  }

  // Abnormalities list
  if (q.match(/(anomal|anormal|perturb|elev|baisse|hausse|probleme)/)) {
    if (!interp) return 'Aucune interprétation disponible pour le moment.';
    const abnormals = getAbnormalResults(interp);
    const criticals = getCriticalResults(interp);
    if (abnormals.length === 0) return 'Aucune anomalie détectée. Tous les paramètres analysés sont dans les normes.';
    let response = `${abnormals.length} anomalie(s) détectée(s):\n\n`;
    if (criticals.length > 0) {
      response += 'VALEURS CRITIQUES:\n';
      criticals.forEach((r) => {
        response += `• ${r.label}: ${r.value} ${r.unit} (norme: ${r.refRange.min}-${r.refRange.max})\n`;
      });
      response += '\n';
    }
    const nonCritical = abnormals.filter((r) => r.severity !== 'critical_low' && r.severity !== 'critical_high');
    if (nonCritical.length > 0) {
      response += 'VALEURS ANORMALES:\n';
      nonCritical.forEach((r) => {
        const dir = r.severity === 'low' ? 'bas' : 'élevé';
        response += `• ${r.label}: ${r.value} ${r.unit} (${dir}, norme: ${r.refRange.min}-${r.refRange.max})\n`;
      });
    }
    return response;
  }

  // Critical values
  if (q.match(/(critique|urgent|grav|dangereu)/)) {
    if (!interp) return 'Aucune interprétation disponible.';
    const criticals = getCriticalResults(interp);
    if (criticals.length === 0) return 'Aucune valeur critique détectée. Les paramètres sont anormaux ou normaux mais aucun ne nécessite une prise en charge immédiate.';
    let response = `${criticals.length} valeur(s) critique(s) détectée(s):\n\n`;
    criticals.forEach((r) => {
      response += `• ${r.label}: ${r.value} ${r.unit} (norme: ${r.refRange.min}-${r.refRange.max})\n`;
      response += `  ${r.interpretation}\n`;
    });
    response += '\nUne prise en charge médicale rapide est recommandée pour ces valeurs.';
    return response;
  }

  // Cross-references / associations / orientations
  if (q.match(/(associat|crois|orient|diagnost|differentiel|hypothese)/)) {
    if (!interp) return 'Aucune interprétation disponible. Lancez d\'abord l\'analyse des résultats.';
    if (interp.crossReferences.length === 0) return 'Aucune association significative n\'a été détectée entre les bilans. Les anomalies individuelles sont listées dans les résultats par bilan.';
    let response = `${interp.crossReferences.length} association(s) détectée(s):\n\n`;
    interp.crossReferences.forEach((cr, i) => {
      response += `${i + 1}. ${cr.title}\n`;
      response += `   Orientation: ${cr.orientation}\n`;
      response += `   Diagnostics différentiels: ${cr.differentials.join(', ')}\n`;
      response += `   Examens complémentaires: ${cr.additionalTests.join(', ')}\n\n`;
    });
    return response;
  }

  // Additional tests / next steps
  if (q.match(/(complement|next|prochain|ensuite|suivant|approfond|examen.*faire|quel.*examen)/)) {
    if (!interp) return 'Aucune interprétation disponible. Lancez d\'abord l\'analyse.';
    const allAdditional = new Set<string>();
    interp.crossReferences.forEach((cr) => {
      cr.additionalTests.forEach((t) => allAdditional.add(t));
    });
    if (allAdditional.size === 0) {
      return 'Aucun examen complémentaire spécifique n\'est recommandé par les associations détectées. ' +
        'Si des valeurs individuelles sont anormales, consultez les orientations par bilan dans les résultats.';
    }
    let response = 'Examens complémentaires recommandés d\'après les associations détectées:\n\n';
    Array.from(allAdditional).forEach((t, i) => {
      response += `${i + 1}. ${t}\n`;
    });
    return response;
  }

  // Specific test query
  const testIds = findTestIds(query);
  if (testIds.length > 0) {
    let response = '';
    for (const tid of testIds.slice(0, 3)) {
      const test = testMap.get(tid);
      if (!test) continue;
      const val = values[tid];
      if (val === undefined || val === null) {
        response += `${test.label}: aucune valeur renseignée. Norme: ${test.refRange.min}-${test.refRange.max} ${test.unit}. ${test.description}.\n`;
        continue;
      }
      const range = test.sexSpecific && test.sexSpecific[patientSex]
        ? { ...test.refRange, ...test.sexSpecific[patientSex]! }
        : test.refRange;
      let status = 'normal';
      if (range.criticalHigh !== undefined && val >= range.criticalHigh) status = 'critique (élevé)';
      else if (range.criticalLow !== undefined && val <= range.criticalLow) status = 'critique (bas)';
      else if (val > range.max) status = 'élevé';
      else if (val < range.min) status = 'bas';

      response += `${test.label}: ${val} ${test.unit} — ${status} (norme: ${range.min}-${range.max} ${test.unit}).\n`;
      response += `${test.description}.\n`;

      // Find related cross-references
      if (interp) {
        const related = interp.crossReferences.filter((cr) => cr.relatedTests.includes(tid));
        if (related.length > 0) {
          response += `Associations pertinentes:\n`;
          related.forEach((cr) => {
            response += `  → ${cr.title}: ${cr.orientation}\n`;
          });
        }
      }
      response += '\n';
    }
    return response.trim();
  }

  // Specific category query
  const catIds = findCategoryIds(query);
  if (catIds.length > 0) {
    if (!interp) return 'Aucune interprétation disponible. Lancez d\'abord l\'analyse.';
    let response = '';
    for (const cid of catIds.slice(0, 2)) {
      const catResult = interp.categories.find((c) => c.categoryId === cid);
      const catDef = labCategories.find((c) => c.id === cid);
      if (!catResult || !catDef) continue;
      response += `${catResult.categoryName}:\n`;
      response += `Statut: ${catResult.overallStatus === 'normal' ? 'Normal' : catResult.overallStatus === 'critical' ? 'Critique' : 'Anormal'}\n`;
      response += `${catResult.summary}\n\n`;
      response += 'Paramètres:\n';
      catResult.results.forEach((r) => {
        const dir = r.severity === 'normal' ? '✓' : r.severity === 'low' || r.severity === 'critical_low' ? '↓' : '↑';
        response += `  ${dir} ${r.label}: ${r.value} ${r.unit}\n`;
      });
      response += '\n';
    }
    return response.trim();
  }

  // Anemia
  if (q.match(/(anemi|fer|martial|carence)/)) {
    if (!interp) return 'Aucune interprétation disponible.';
    const hb = values['hb'];
    const vgm = values['vgm'];
    const ferritine = values['ferritine'];
    const cst = values['cst'];
    if (hb === undefined) return 'Pour analyser une anémie, il faut au minimum l\'hémoglobine. Renseignez Hb, VGM, ferritine et CST pour une orientation précise.';
    let response = `Hémoglobine: ${hb} g/dL. `;
    if (hb < (patientSex === 'F' ? 12 : 13)) {
      response += 'Anémie confirmée. ';
      if (vgm !== undefined && vgm < 80) {
        response += `VGM ${vgm} fL: anémie microcytaire. `;
        if (ferritine !== undefined && ferritine < 30) {
          response += `Ferritine ${ferritine} ng/mL: carence martiale probable. `;
          if (cst !== undefined && cst < 20) {
            response += `CST ${cst}%: confirme la carence en fer. Orientation: anémie ferriprive. Examens: recherche de saignement, FOGD/coloscopie, bilan gynécologique si femme.`;
          } else {
            response += 'CST non renseigné. Recommandé pour confirmer la carence martiale.';
          }
        } else if (ferritine !== undefined) {
          response += `Ferritine ${ferritine} ng/mL: non compatible avec une carence simple. Évoquer thalassémie (électrophorèse Hb) ou anémie inflammatoire.`;
        } else {
          response += 'Ferritine non renseignée. Dosage recommandé pour orienter.';
        }
      } else if (vgm !== undefined && vgm > 100) {
        response += `VGM ${vgm} fL: anémie macrocytaire. Évoquer carence en B12/folates, éthylisme, thyroïde, ou myélodysplasie. Examens: B12, folates, TSH, frottis sanguin.`;
      } else if (vgm !== undefined) {
        response += `VGM ${vgm} fL: anémie normocytaire. Évoquer anémie inflammatoire, hémolyse, insuffisance rénale, ou saignement. Examens: réticulocytes, CRP, créatinine, bilan martial.`;
      }
    } else {
      response += 'Pas d\'anémie (Hb dans les normes).';
    }
    return response;
  }

  // Renal
  if (q.match(/(renal|rein|creatin|dfg|filtration|glomerul)/)) {
    if (!interp) return 'Aucune interprétation disponible.';
    const creat = values['creat'];
    const dfg = values['dfg'];
    const acr = values['acr'];
    if (creat === undefined && dfg === undefined) return 'Pour évaluer la fonction rénale, renseignez la créatinine et/ou le DFG.';
    let response = '';
    if (creat !== undefined) response += `Créatinine: ${creat} mg/dL. `;
    if (dfg !== undefined) {
      response += `DFG: ${dfg} mL/min. `;
      if (dfg < 15) response += 'Insuffisance rénale stade 5 (terminale). ';
      else if (dfg < 30) response += 'Insuffisance rénale stade 4 (sévère). ';
      else if (dfg < 60) response += 'Insuffisance rénale stade 3 (modérée). ';
      else if (dfg < 90) response += 'Insuffisance rénale stade 2 (discrète). ';
      else response += 'Fonction rénale conservée. ';
    }
    if (acr !== undefined && acr > 30) {
      response += `ACR: ${acr} mg/g — protéinurie glomérulaire. Orientation: néphropathie diabétique, hypertensive ou glomérulaire. Examens: protéinurie 24h, échographie rénale, immunologie.`;
    } else if (acr !== undefined) {
      response += `ACR: ${acr} mg/g — pas de protéinurie significative.`;
    }
    return response;
  }

  // Hepatic
  if (q.match(/(hepat|foie|asat|alat|cytoly|cholest|bilirub|ggt|pal)/)) {
    if (!interp) return 'Aucune interprétation disponible.';
    const asat = values['asat'];
    const alat = values['alat'];
    const ggt = values['ggt'];
    const pal = values['pal'];
    const bili = values['bili_tot'];
    let response = '';
    if (asat !== undefined && alat !== undefined && (asat > 40 || alat > 40)) {
      response += `Cytolyse hépatique: ASAT ${asat}, ALAT ${alat}. `;
      if (asat > 2 * alat) response += 'Ratio ASAT/ALAT > 2: évoque une origine alcoolique. ';
      else response += 'Évoquer hépatite virale, NASH, médicamenteuse, auto-immune. Examens: sérologies, échographie, auto-anticorps. ';
    }
    if (pal !== undefined && ggt !== undefined && (pal > 130 || ggt > 50)) {
      response += `Profil cholestatique: PAL ${pal}, GGT ${ggt}. Évoquer obstacle biliaire ou cholestase. Examens: échographie, MRCP. `;
    }
    if (bili !== undefined && bili > 1.2) {
      response += `Bilirubine ${bili} mg/dL: ictère. `;
    }
    if (!response) response = 'Bilan hépatique sans anomalie significative sur les paramètres renseignés.';
    return response;
  }

  // Thyroid
  if (q.match(/(thyroid|tsh|ft4|ft3|hypo.*thyre|hyper.*thyre|hashimoto|basedow)/)) {
    if (!interp) return 'Aucune interprétation disponible.';
    const tsh = values['tsh'];
    const ft4 = values['ft4'];
    if (tsh === undefined) return 'Renseignez la TSH pour évaluer la fonction thyroïdienne.';
    let response = `TSH: ${tsh} µUI/mL. `;
    if (tsh > 4.0) {
      response += 'TSH élevée. ';
      if (ft4 !== undefined && ft4 < 0.8) {
        response += `FT4 ${ft4} basse: hypothyroïdie avérée. Orientation: Hashimoto si anti-TPO positifs. Examens: anti-TPO, anti-thyroglobuline, échographie thyroïdienne.`;
      } else if (ft4 !== undefined) {
        response += `FT4 ${ft4} normale: hypothyroïdie frustre. Surveiller la TSH à 6-8 semaines.`;
      } else {
        response += 'FT4 non renseignée. Dosage recommandé pour confirmer.';
      }
    } else if (tsh < 0.4) {
      response += 'TSH freinée. ';
      if (ft4 !== undefined && ft4 > 1.8) {
        response += `FT4 ${ft4} élevée: hyperthyroïdie avérée. Orientation: Basedow (TRAb), nodule toxique, thyroïdite. Examens: TRAb, scintigraphie, échographie.`;
      } else {
        response += 'FT4 normale ou non renseignée. Dosage FT4/FT3 recommandé.';
      }
    } else {
      response += 'Fonction thyroïdienne normale.';
    }
    return response;
  }

  // Diabetes / glycemia
  if (q.match(/(diabet|glycem|glucose|hba1c|sucre)/)) {
    if (!interp) return 'Aucune interprétation disponible.';
    const glyc = values['glyc_jun'];
    const hba1c = values['hba1c'];
    if (glyc === undefined && hba1c === undefined) return 'Renseignez la glycémie à jeun et/ou l\'HbA1c pour évaluer le bilan glucidique.';
    let response = '';
    if (glyc !== undefined) {
      response += `Glycémie à jeun: ${glyc} mg/dL. `;
      if (glyc >= 126) response += 'Diabète (si confirmée sur 2 prélèvements). ';
      else if (glyc >= 100) response += 'Hyperglycémie modérée (prédiabète). ';
      else if (glyc < 70) response += 'Hypoglycémie. ';
      else response += 'Normale. ';
    }
    if (hba1c !== undefined) {
      response += `HbA1c: ${hba1c}%. `;
      if (hba1c >= 6.5) response += 'Diabète confirmé. ';
      else if (hba1c >= 5.7) response += 'Prédiabète. ';
      else response += 'Normale. ';
    }
    if ((glyc !== undefined && glyc >= 126) || (hba1c !== undefined && hba1c >= 6.5)) {
      response += 'Orientation: diabète sucré. Examens complémentaires: bilan rénal (DFG, ACR), bilan lipidique, BU, anti-GAD si type 1 suspecté.';
    }
    return response;
  }

  // Inflammation / infection
  if (q.match(/(inflamm|infect|crp|sepsis|bacter)/)) {
    if (!interp) return 'Aucune interprétation disponible.';
    const crp = values['crp'];
    const gb = values['gb'];
    const neutro = values['neutro'];
    const pct = values['pct'];
    let response = '';
    if (crp !== undefined) {
      response += `CRP: ${crp} mg/L. `;
      if (crp > 100) response += 'Inflammation marquée, souvent infection bactérienne sévère. ';
      else if (crp > 5) response += 'Syndrome inflammatoire. ';
      else response += 'Pas de syndrome inflammatoire. ';
    }
    if (gb !== undefined) {
      response += `Leucocytes: ${gb}/mm³. `;
      if (gb > 10000) response += 'Hyperleucocytose. ';
      else if (gb < 4000) response += 'Leucopénie. ';
    }
    if (neutro !== undefined && neutro > 7000) response += `Neutrophilie (${neutro}/mm³): oriente vers infection bactérienne. `;
    if (pct !== undefined && pct > 0.5) response += `Procalcitonine ${pct}: infection bactérienne probable. `;
    if (!response) response = 'Renseignez CRP, leucocytes et procalcitonine pour évaluer le syndrome inflammatoire/infectieux.';
    return response;
  }

  // Ionogram / electrolytes
  if (q.match(/(iono|sodium|potassium|natrem|kaliem|electrolyt|desydrat)/)) {
    if (!interp) return 'Aucune interprétation disponible.';
    const na = values['na_iono'] ?? values['na_renal'];
    const k = values['k_iono'] ?? values['k_renal'];
    let response = '';
    if (na !== undefined) {
      response += `Sodium: ${na} mmol/L. `;
      if (na < 135) response += 'Hyponatrémie. Évoquer SIADH, déshydratation, insuffisance cardiaque/surrénalienne. ';
      else if (na > 145) response += 'Hypernatrémie. Évoquer déshydratation, diabète insipide. ';
      else response += 'Normal. ';
    }
    if (k !== undefined) {
      response += `Potassium: ${k} mmol/L. `;
      if (k < 3.5) response += 'Hypokaliémie. Évoquer diurétiques, vomissements, hyperaldostéronisme. ';
      else if (k > 5.0) response += 'Hyperkaliémie. Urgence: ECG, rechercher insuffisance rénale, acidose, iatrogène. ';
      else response += 'Normal. ';
    }
    if (!response) response = 'Renseignez le sodium et le potassium pour analyser l\'ionogramme.';
    return response;
  }

  // Lipids
  if (q.match(/(lipid|cholester|ldl|hdl|triglycer|cardiovasculaire)/)) {
    if (!interp) return 'Aucune interprétation disponible.';
    const ldl = values['ldl'];
    const hdl = values['hdl'];
    const tg = values['tg'];
    let response = '';
    if (ldl !== undefined) {
      response += `LDL: ${ldl} mg/dL. `;
      if (ldl > 160) response += 'Élevé (risque cardiovasculaire élevé). ';
      else if (ldl > 100) response += 'Modérément élevé. ';
      else response += 'Normal. ';
    }
    if (hdl !== undefined) {
      response += `HDL: ${hdl} mg/dL. `;
      if (hdl < 40) response += 'Bas (facteur de risque). ';
      else response += 'Normal. ';
    }
    if (tg !== undefined) {
      response += `Triglycérides: ${tg} mg/dL. `;
      if (tg > 500) response += 'Très élevés (risque de pancréatite). ';
      else if (tg > 150) response += 'Élevés. ';
      else response += 'Normaux. ';
    }
    if (!response) response = 'Renseignez LDL, HDL et triglycérides pour évaluer le profil lipidique.';
    return response;
  }

  // Patient info
  if (q.match(/(patient|qui|age|sexe|nom)/)) {
    return `Patient: ${ctx.patientName || 'Non renseigné'}\nÂge: ${ctx.patientAge || 'Non renseigné'}\nSexe: ${ctx.patientSex === 'M' ? 'Homme' : 'Femme'}`;
  }

  // Default / fallback
  let response = 'Je n\'ai pas compris votre question. Voici ce que je peux faire:\n\n';
  response += '• "Quelles sont les anomalies ?" — lister les valeurs anormales\n';
  response += '• "Quelles orientations diagnostiques ?" — associations entre bilans\n';
  response += '• "Quels examens complémentaires ?" — prochains examens recommandés\n';
  response += '• "Synthèse du patient" — résumé global\n';
  response += '• "Que signifie [nom du test] ?" — explication d\'un paramètre\n';
  response += '• Questions sur l\'anémie, la fonction rénale, le foie, la thyroïde, le diabète, l\'inflammation, les électrolytes, les lipides...\n';
  response += '\nPosez votre question en langage naturel.';
  return response;
}

export const suggestedQuestions = [
  'Quelles sont les anomalies détectées ?',
  'Quelles orientations diagnostiques ?',
  'Quels examens complémentaires recommander ?',
  'Donnez-moi la synthèse du patient',
  'Y a-t-il des valeurs critiques ?',
  'Interprétez l\'anémie',
  'Analysez la fonction rénale',
  'Évaluez le bilan hépatique',
];
