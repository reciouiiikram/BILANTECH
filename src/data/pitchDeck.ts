export interface SlideBullet {
  label?: string;
  text: string;
}

export interface Slide {
  id: number;
  kicker: string;
  title: string;
  subtitle?: string;
  bullets: SlideBullet[];
  visualIdea?: string;
  speakerNotes: string;
  highlight?: boolean;
}

export const slides: Slide[] = [
  {
    id: 1,
    kicker: 'Page de titre',
    title: 'Pitch Deck — Présentation du projet innovant',
    subtitle: 'Bilan Tech — Medical Analysis',
    bullets: [
      { label: 'Porteuse du projet', text: 'Recioui Ikram' },
      { label: 'Candidature', text: 'Label Projet Innovant — Comité National de Labellisation' },
      { label: 'Date', text: '2026' },
    ],
    speakerNotes:
      "Bonjour à toutes et à tous. Je m'appelle Recioui Ikram et je vous présente aujourd'hui Bilan Tech, un projet innovant dans le domaine de l'interprétation biologique. Cette présentation détaille notre démarche, notre solution et notre vision.",
    highlight: true,
  },
  {
    id: 2,
    kicker: 'Présentation générale',
    title: 'Bilan Tech — Medical Analysis',
    subtitle: 'L\'interprétation biologique intelligente, au service des professionnels de santé',
    bullets: [
      { label: 'Logo', text: 'Fiole médicale, dégradé turquoise-bleu (reprise de l\'identité visuelle de l\'application)' },
      { label: 'Slogan', text: '« Analyser, croiser, orienter — en quelques secondes. »' },
      { label: 'Nature', text: 'Application web d\'aide à l\'interprétation des bilans biologiques' },
    ],
    speakerNotes:
      "Bilan Tech est une application web qui analyse les résultats d'un bilan biologique et en propose une interprétation claire et structurée. Elle s'adresse aux médecins comme aux étudiants en médecine, pharmacie et biologie.",
  },
  {
    id: 3,
    kicker: 'Informations de contact',
    title: 'Informations de contact',
    bullets: [
      { label: 'Nom', text: 'Recioui Ikram' },
      { label: 'Fonction', text: 'Fondatrice du projet' },
      { label: 'Email', text: '[À COMPLÉTER : adresse email de contact]' },
      { label: 'Téléphone', text: '[À COMPLÉTER : numéro de téléphone]' },
      { label: 'Site web', text: 'https://bilan-tech-reciouiikram.bolt.host' },
      { label: 'Réseaux sociaux', text: '[À COMPLÉTER : LinkedIn, etc.]' },
    ],
    speakerNotes:
      "Voici mes coordonnées. N'hésitez pas à me contacter pour toute question ou pour accéder au prototype en ligne, déjà fonctionnel.",
  },
  {
    id: 4,
    kicker: 'Résumé du projet',
    title: 'Résumé du projet',
    bullets: [
      { label: 'Problématique', text: 'L\'interprétation des bilans biologiques est complexe, chronophage et nécessite de croiser de nombreux paramètres.' },
      { label: 'Solution', text: 'Application web qui interprète automatiquement les résultats, détecte les associations entre bilans et oriente le diagnostic.' },
      { label: 'Impact attendu', text: 'Gain de temps pour les médecins, outil d\'apprentissage pour les étudiants, réduction des erreurs d\'interprétation.' },
    ],
    speakerNotes:
      "En résumé, Bilan Tech transforme un tableau de chiffres en une interprétation structurée et croisée. L'impact attendu touche à la fois la pratique médicale et la formation des futurs professionnels.",
  },
  {
    id: 5,
    kicker: 'L\'équipe',
    title: 'L\'équipe',
    bullets: [
      { label: 'Recioui Ikram', text: 'Fondatrice — Conception du produit, développement et stratégie. [À COMPLÉTER : compétences détaillées, formation, expérience]' },
      { label: 'Membres', text: '[À COMPLÉTER : autres membres éventuels — profils, compétences, rôles]' },
    ],
    speakerNotes:
      "Je porte actuellement le projet en autonomie. Selon l'évolution, des profils complémentaires pourront rejoindre l'aventure, notamment en médecine et en data.",
  },
  {
    id: 6,
    kicker: 'Problématique ciblée',
    title: 'Problématique ciblée',
    bullets: [
      { text: 'Un bilan biologique contient des dizaines de paramètres à interpréter simultanément.' },
      { text: 'Les valeurs de référence varient selon le sexe, l\'âge et le contexte clinique.' },
      { text: 'Les croisements entre bilans (anémie + bilan martial, ionogramme + fonction rénale…) sont difficiles à manier mentalement.' },
      { text: 'Risque d\'erreurs d\'interprétation, de retard diagnostique et de surcharge cognitive.' },
    ],
    visualIdea:
      "Schéma : un bilan biologique papier rempli de valeurs, avec des annotations soulignant la difficulté de lecture et des flèches reliant des paramètres à croiser entre eux.",
    speakerNotes:
      "Le cœur du problème est la surcharge cognitive. Face à un bilan complet, il faut jongler avec des dizaines de valeurs, des références qui changent selon le profil patient, et des croisements à mentaliser. C'est exactement cette charge que Bilan Tech allège.",
  },
  {
    id: 7,
    kicker: 'La solution proposée',
    title: 'La solution proposée',
    bullets: [
      { text: 'Saisie simple des valeurs par catégorie — 16 bilans, plus de 80 paramètres gérés.' },
      { text: 'Interprétation automatique avec code couleur : normal / anormal / critique.' },
      { text: 'Détection des associations croisées entre bilans (syndrome inflammatoire, carence martiale, atteinte rénale…).' },
      { text: 'Synthèse clinico-biologique et orientations diagnostiques.' },
      { text: 'Chatbot d\'orientation clinique pour répondre aux questions sur les résultats.' },
    ],
    visualIdea:
      "Capture d\'écran de l\'interface d\'interprétation : cartes colorées par bilan (vert / orange / rouge), section « Interprétation croisée » avec orientations, et fenêtre du chatbot d\'orientation.",
    speakerNotes:
      "L'originalité de Bilan Tech tient au croisement multi-bilans en temps réel. Plutôt que de lire chaque valeur isolément, l'application relie les paramètres entre eux pour dégager des orientations. Le chatbot complète en répondant aux questions du praticien.",
  },
  {
    id: 8,
    kicker: 'Présentation du prototype',
    title: 'Présentation du prototype',
    bullets: [
      { label: 'Lien web', text: 'https://bilan-tech-reciouiikram.bolt.host' },
      { label: 'Technologie', text: 'React + TypeScript + Vite, Tailwind CSS, Supabase (PostgreSQL)' },
      { label: 'Analyses gérées', text: '16 catégories : hématologie, rénal, hépatique, glycémie, thyroïde, phosphocalcique, ionogramme, lipidique, inflammatoire, martial, immunologie, infectieux, pancréatique, urinaire, cardiaque' },
      { label: 'APK', text: '[À COMPLÉTER : lien APK éventuel]' },
      { label: 'Vidéo de démonstration', text: '[À COMPLÉTER : lien vidéo, 4 minutes maximum]' },
    ],
    visualIdea:
      "Capture d\'écran du tableau de bord (cartes des catégories d\'analyses) et de l\'écran de saisie avec champs de valeurs et sélecteur sexe/âge.",
    speakerNotes:
      "Le prototype est accessible en ligne dès maintenant. L'utilisateur saisit les valeurs de son bilan, choisit le sexe et l'âge du patient, puis lance l'interprétation. La technologie repose sur une stack moderne et un backend Supabase pour l'historique des analyses.",
  },
  {
    id: 9,
    kicker: 'Brevets, marques et droits de propriété intellectuelle',
    title: 'Brevets, marques et droits de propriété intellectuelle',
    bullets: [
      { label: 'Marque', text: '« Bilan Tech » — [À COMPLÉTER : statut de dépôt de marque]' },
      { label: 'Code source', text: '[À COMPLÉTER : statut de protection du code source]' },
      { label: 'Brevet', text: '[À COMPLÉTER : brevet éventuel sur le moteur d\'interprétation croisée]' },
      { label: 'Droits d\'auteur', text: '[À COMPLÉTER : contenu médical, références, bases de données]' },
    ],
    speakerNotes:
      "La propriété intellectuelle est en cours de structuration. Le nom de marque et le code source feront l'objet d'une protection adaptée selon les recommandations du comité.",
  },
  {
    id: 10,
    kicker: 'Valeur ajoutée pour les clients',
    title: 'Valeur ajoutée pour les clients',
    bullets: [
      { label: 'Médecins', text: 'Gain de temps, réduction des erreurs d\'interprétation, aide à la décision.' },
      { label: 'Étudiants', text: 'Outil pédagogique : apprentissage des interprétations et des associations entre bilans.' },
      { label: 'Disponibilité', text: 'Synthèse structurée immédiate, chatbot accessible à tout moment.' },
      { label: 'Garantie', text: 'Outil d\'aide — ne remplace jamais le jugement du professionnel de santé.' },
    ],
    speakerNotes:
      "La valeur ajoutée est double : côté praticien, un gain de temps et de fiabilité ; côté étudiant, un apprentissage actif. Dans tous les cas, l'outil reste une aide à la décision, jamais un substitut au jugement médical.",
  },
  {
    id: 11,
    kicker: 'Analyse concurrentielle',
    title: 'Analyse concurrentielle',
    bullets: [
      { label: 'Concurrents directs', text: '[À COMPLÉTER : noms des concurrents directs]' },
      { label: 'Concurrents indirects', text: '[À COMPLÉTER : noms des concurrents indirects]' },
      { label: 'Forces', text: 'Interprétation croisée multi-bilans, chatbot d\'orientation, interface moderne, 16 catégories couvertes.' },
      { label: 'Faiblesses', text: '[À COMPLÉTER]' },
      { label: 'Opportunités', text: '[À COMPLÉTER]' },
      { label: 'Menaces', text: '[À COMPLÉTER]' },
      { label: 'Différenciation', text: 'Croisement de bilans en temps réel et orientation diagnostique automatisée, peu répandues sur le marché.' },
    ],
    visualIdea:
      "Matrice SWOT 2×2 (Forces / Faiblesses / Opportunités / Menaces) associée à un tableau de positionnement concurrentiel positionnant Bilan Tech face aux solutions existantes.",
    speakerNotes:
      "Bilan Tech se différencie par son moteur d'interprétation croisée, qui va au-delà de la simple lecture valeur par valeur. Le détail des concurrents et du SWOT sera complété avec les données du marché.",
  },
  {
    id: 12,
    kicker: 'Analyse du marché cible',
    title: 'Analyse du marché cible',
    bullets: [
      { label: 'Cible principale', text: 'Médecins généralistes et spécialistes confrontés à l\'interprétation quotidienne de bilans biologiques.' },
      { label: 'Cible secondaire', text: 'Étudiants en médecine, pharmacie et biologie (apprentissage et entraînement).' },
      { label: 'Taille du marché', text: '[À COMPLÉTER : taille estimée du marché, nombre de médecins et d\'étudiants concernés]' },
    ],
    visualIdea:
      "Schéma de segmentation : deux cercles concentriques ou entonnoir — cible primaire (médecins) au centre, cible secondaire (étudiants) autour, avec une estimation chiffrée de chaque segment.",
    speakerNotes:
      "Notre marché se structure en deux cercles : les praticiens en exercice comme cible principale, et les étudiants comme cible secondaire, qui deviendront demain nos utilisateurs professionnels.",
  },
  {
    id: 13,
    kicker: 'Modèle économique',
    title: 'Modèle économique',
    bullets: [
      { label: 'Sources de revenus', text: '[À COMPLÉTER : abonnement, modèle freemium, licences institutionnelles, etc.]' },
      { label: 'Rentabilité', text: '[À COMPLÉTER : projections de rentabilité, points clés du modèle]' },
    ],
    speakerNotes:
      "Le modèle économique est en cours de définition. L'objectif est d'équilibrer un accès large (notamment pour les étudiants) avec des revenus récurrents côté praticiens et institutions.",
  },
  {
    id: 14,
    kicker: 'Roadmap et stratégie de développement',
    title: 'Roadmap et stratégie de développement',
    bullets: [
      { label: '6 mois', text: '[À COMPLÉTER : objectifs court terme — validation, testeurs, retours]' },
      { label: '1 an', text: '[À COMPLÉTER : objectifs moyen terme — fonctionnalités, partenariats]' },
      { label: '3 ans', text: '[À COMPLÉTER : vision long terme — déploiement, évolution]' },
      { label: 'Ressources nécessaires', text: '[À COMPLÉTER : humaines, techniques, financières]' },
    ],
    speakerNotes:
      "La roadmap s'articule sur trois horizons. À six mois, l'enjeu est la validation par les utilisateurs. À un an, l'enrichissement fonctionnel. À trois ans, le déploiement à plus grande échelle.",
  },
  {
    id: 15,
    kicker: 'Merci',
    title: 'Merci',
    subtitle: 'Pour votre attention et votre intérêt',
    bullets: [
      { label: 'Contact', text: 'Recioui Ikram — [À COMPLÉTER : email / téléphone]' },
      { label: 'Prototype', text: 'https://bilan-tech-reciouiikram.bolt.host' },
      { text: 'Vos questions sont les bienvenues.' },
    ],
    speakerNotes:
      "Merci pour votre attention. Le prototype est en ligne et je reste à votre disposition pour toute question ou démonstration complémentaire.",
    highlight: true,
  },
];
