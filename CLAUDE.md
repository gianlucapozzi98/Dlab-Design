# D-Labdesign — repository

Two activities live here:

1. **Website** (Astro): see `README.md`, `CONCEPT.md`, `DIREZIONE-ARTISTICA-D-LABDESIGN.md`.
2. **Instagram content production** for the client (@arredamenti_salini): everything under `social/`.

## Social production — permanent rules

For any social request (e.g. "Altri 4", "Nuova produzione", "Modifica il post 003", "Aggiorna la presentazione"), first read, in this order:

1. `social/MASTER-PROMPT.md`: permanent instructions from the user. Mandatory.
2. `social/brand-guidelines/README.md`: art direction and client decisions already taken.
3. `social/tracking/content-register.json` and `social/tracking/production-summary.md`: history, numbering, statuses.
4. `social/STORICO-EDITORIALE.md`: topics and photos already used.

Always talk to the user in **Italian**. Never invent facts about the client (services, dates, clients, promotions, reviews).
Rendering: `cd social/_sorgenti && npm i && node render.mjs <batch> && node presentazione.mjs <batch>`.
