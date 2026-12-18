# Project memory

## Product intent & audience

- **BilanTech** — a medical lab result interpretation app: users enter lab results, and the app interprets them per panel and across panels, then explains findings via a chatbot. Positioned explicitly as an aid, **not** a diagnosis tool.
- Key domain scale: ~15 bilans (panels), ~87 paramètres, ~30 règles de croisement (cross-panel rules, e.g. "carence martiale", "cholestase").
- Target users: doctors and health students (French-speaking; product copy is in French).
- Interpretation engine works in 3 levels: per-parameter severity → cross-panel rules → clinical synthesis.
- Features: guided input, patient profile, per-panel interpretation, cross-panel detection, explanation chatbot, saved analysis history.
- The marketing/doc layer (Pitch Deck, Fiche technique pages) was removed from the frontend; header navigation now has only Accueil, Nouvelle, Historique.

## Brand personality & voice

- Professional, clinical, reassuring; pedagogical tone that explains medical concepts in plain terms.
- French-language UI throughout.

## Visual design & UX direction

- Palette: teal/slate, consistent across the app.
- Fully responsive layouts; simple header navigation between app views (no doc/marketing routes anymore).
- Vite + React + JSX, Tailwind, lucide-react icons, `@/` path alias per `.bolt/prompt` global instructions.

## Decisions, constraints & rationale

- Data model includes a database storing analyses; covered panels each have parameter counts.
- Known limitation: no user accounts/auth yet; regulatory caveats acknowledged (aid, not diagnosis).
- User chose to delete the Pitch Deck and Fiche technique pages entirely (including their components and header links); the fiche technique content may still exist only outside the app if needed later.

## Open questions & assumptions

- Whether the removed doc/pitch content should be preserved elsewhere (e.g. PDF) is undecided; user was offered that option.
- Fiche technique content previously inferred from code/schema was never clinically reviewed; if doc content is revived, it needs clinical accuracy review.
- Long/medium-term roadmap ideas (former "perspectives") are not committed plans.