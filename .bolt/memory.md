# Project memory

## Product intent & audience

- **BilanTech** — a medical lab result interpretation app: users enter lab results, and the app interprets them per panel and across panels, then explains findings via a chatbot. Positioned explicitly as an aid, **not** a diagnosis tool.
- Key domain scale: ~15 bilans (panels), ~87 paramètres, ~30 règles de croisement (cross-panel rules, e.g. "carence martiale", "cholestase").
- Target users: doctors and health students (French-speaking; product copy is in French).
- Interpretation engine works in 3 levels: per-parameter severity → cross-panel rules → clinical synthesis.
- Features: guided input, patient profile, per-panel interpretation, cross-panel detection, explanation chatbot, saved analysis history.
- App includes a marketing/documentation layer: a "Pitch Deck" page and a "Fiche technique" page, both reachable from the header; these return to the app via a "Retour à l'application" button.

## Brand personality & voice

- Professional, clinical, reassuring; pedagogical tone that explains medical concepts in plain terms.
- French-language UI throughout.

## Visual design & UX direction

- Palette: teal/slate, consistent across app and documentation pages.
- Long-form doc pages (fiche technique) use a sticky table of contents with self-contained sections (9 sections in the fiche technique: résumé exécutif, problème/solution, fonctionnalités, moteur d'interprétation, architecture, modèle de données, sécurité & limites, utilisateurs cibles, perspectives).
- Fully responsive layouts; header navigation pattern with buttons linking app ↔ doc pages.
- Vite + React + JSX, Tailwind, lucide-react icons, `@/` path alias per `.bolt/prompt` global instructions.

## Decisions, constraints & rationale

- Data model includes a database storing analyses; covered panels each have parameter counts.
- Known limitation: no user accounts/auth yet; regulatory caveats acknowledged (aid, not diagnosis).
- Doc pages built as separate page components wired into shared header navigation, mirroring the existing pitch deck pattern.

## Open questions & assumptions

- Fiche technique content was inferred from current code/schema; may need review by the project owner for clinical accuracy.
- Long/medium-term roadmap items (perspectives section) are ideas, not committed plans.