# D-Labdesign — sito

Nuovo sito di **D-Labdesign by Arredamenti Salini**, studio e showroom di design a Treviglio (BG).
Concept: **«Lucido»** (tavola da disegno, linee di quota, cartigli). Analisi del riferimento, tre concept e scelta in [`CONCEPT.md`](CONCEPT.md).

**Hero (dal 01/12/2026): «Dal vuoto al progetto».** La home si apre con un timelapse di circa 6 secondi, a camera ferma: una stanza vuota si arreda da sola, pezzo per pezzo (prima la parete attrezzata, poi mobili, tappeto, divano, tavolino, TV, quadri e oggetti), mentre la luce passa dal giorno alla sera. Sostituisce il tour d'ingresso a scroll. Le due immagini sono **illustrative** (non lo studio né un lavoro del cliente) e l'hero lo dichiara. Dettagli più sotto, in «Hero: il timelapse».

Fonti: [`DIREZIONE-ARTISTICA-D-LABDESIGN.md`](DIREZIONE-ARTISTICA-D-LABDESIGN.md) e il sito attuale del cliente (vedi «Dati presi dal sito attuale»). Immagini: [`IMMAGINI.md`](IMMAGINI.md). Crediti: [`CREDITS.md`](CREDITS.md). Screenshot: `docs/screenshots/`.

---

## Stato in breve

- **Pronto da vedere e da far approvare**, non da pubblicare così com'è: mancano le foto definitive della visita allo studio, la conferma del logo (ora ricostruito in vettoriale dal nuovo file del cliente), alcuni dati societari e la validazione dei testi legali (elenco più sotto).
- La visita allo studio (pagina Il Lab, «Esplora lo studio») usa **foto provvisorie vere** dello studio (inaugurazione 2012, Melting Studio), dichiarate come provvisorie.
- L'hero usa due immagini **illustrative** (stanza vuota e stanza arredata): origine e diritti da confermare (vedi [`IMMAGINI.md`](IMMAGINI.md)).
- I moduli **non hanno ancora un backend**: senza `PUBLIC_FORM_ENDPOINT` preparano un'email e lo dicono chiaramente, senza mai scrivere «inviato».

## Comandi

Richiede Node ≥ 22.23.4 (in questa macchina: `~/.local/node-v22.23.5-darwin-arm64/bin`).

```bash
npm install
```

```bash
npm run dev
```
Sviluppo su http://localhost:4321, con il pannello contenuti su http://localhost:4321/keystatic.

```bash
npm run build
```

```bash
npm run verify
```
Controlli automatici sul sito costruito (aggiungi `-- --external` per verificare anche i link esterni).

```bash
npm run tour:trace
```
Rigenera il rilievo a linee dalle foto del tour. Dal 01/12/2026 la home non lo usa più (il tour animato è stato sostituito dall'hero): lo script e i file `*.lines.svg` restano solo nel caso il tour torni.

```bash
npm run hero:layers
```
Rigenera i livelli del timelapse dell'hero (serve Python 3 con `numpy` e `opencv-python-headless`; vedi «Hero: il timelapse»).

## Stack

Astro 7 + TypeScript · GSAP + ScrollTrigger · Lenis (spento con *riduci movimento*) · SVG con `stroke-dashoffset` · content collections + Keystatic (interfaccia in italiano) · sharp in build (AVIF/WebP) · font self-hosted (Hanken Grotesk, IBM Plex Mono). Niente WebGL e niente 3D: la profondità viene dalla parallasse a strati e dal passaggio attraverso la porta.

```
src/
  components/   Hero, Esploso, ProjectStrip, ContactSheet, Cartiglio, CookieBanner, AppointmentForm…
  content/      progetti/ studi/ news/   ← YAML modificabili da Keystatic
  data/         site.ts (dati del cliente), hero.json (generato), tour.json, opening.ts, faq.ts
  scripts/      motion.ts (Lenis+GSAP, curve uniche), hero.ts, consent.ts, forms.ts…
  styles/       tokens.css (palette, tipografia, spaziature, curve e durate), global.css
scripts/        hero-layers.py + hero-spec.json (livelli dell'hero), trace-tour.mjs (rilievo dalle foto), icons.mjs (favicon, icone e logo.png dal marchio vettoriale), verify.mjs (controlli)
public/         .htaccess, _redirects, _headers, robots.txt, icone
```

## Hero: il timelapse

Come funziona (niente video: due immagini e una ventina di livelli, ~260 KB in tutto):

- `src/assets/hero/sorgenti/` contiene le due immagini di partenza: `vuota.webp` (stanza vuota, giorno) e `finale.webp` (stanza arredata, sera).
- `npm run hero:layers` (cioè `python3 scripts/hero-layers.py`) allinea la stanza vuota alla finale, ritaglia ogni arredo dalla finale (sagome in `scripts/hero-spec.json`, rifinite con GrabCut), ricostruisce ciò che sta sotto i pezzi che arrivano dopo e prepara un «guscio»: la stanza vuota con la luce della sera. Scrive `src/assets/hero/{vuota,guscio,finale}.jpg`, `src/assets/hero/livelli/*.png` e `src/data/hero.json`.
- `src/components/Hero.astro` sovrappone i piani (vuota → guscio → arredi → finale); `src/scripts/hero.ts` costruisce la timeline GSAP dai tempi di `hero.json`.
- Ordine e movimenti si cambiano in `scripts/hero-spec.json` (per ogni pezzo: `t` inizio, `d` durata, `tipo` `build`/`rise`/`drop`, `dir`, `dx`/`dy` in pixel della foto), poi si rilancia `npm run hero:layers`.
- Parte da sola una volta (dopo il caricatore), dura ~6 s, si ferma fuori schermo e ha **Pausa / Riproduci / Rivedi** (WCAG 2.2.2). Con «riduci movimento» o senza JS si vede solo la stanza arredata. Per le verifiche: `window.__hero(0.5)` ferma il timelapse a metà.
- Se arriva un **video vero** (per esempio generato da un modello video con primo e ultimo fotogramma), si può sostituire la pila di livelli con un `<video>` muto e in loop spento, tenendo la stessa tavola, la didascalia e il comando di pausa.

Per cambiare stanza: sostituisci le due sorgenti (stessa inquadratura), ricalcola l'omografia (è in `hero-spec.json`), ridisegna i poligoni dei pezzi e rilancia lo script; controlla il risultato con `-- --debug cartella` (sagome sovrapposte).

## Sostituire le foto della visita (pagina Il Lab)

1. Salva le 4 foto originali, in ordine dall'esterno all'interno, come `src/assets/tour/tour-01.jpg` … `tour-04.jpg` (lato lungo almeno 2400 px).
2. In `src/data/tour.json` aggiorna, per ogni scena, `alt`, `titolo` e `luogo`. Imposta `"provvisorio": false`.
3. Esegui `npm run build` e `npm run verify`.

Se il cliente fornisce panorami 360° o un video di cammino, «Esplora lo studio» può diventare un visualizzatore leggero (Photo Sphere Viewer).

## Pannello contenuti (Keystatic)

- **In locale**: con `npm run dev`, apri `/keystatic`. Si modificano **Progetti realizzati**, **Studi (non realizzati)** e **News**. I file vengono salvati in `src/content/` e le foto in `src/assets/`.
- **In produzione (modalità GitHub)**:
  1. Metti il progetto su un repository GitHub.
  2. Aggiungi un adapter per l'hosting scelto (per esempio `npx astro add netlify`).
  3. Imposta `KEYSTATIC=true` e `PUBLIC_KEYSTATIC_REPO=owner/nome`.
  4. Crea la GitHub App da `/keystatic` e salva `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET` e `PUBLIC_KEYSTATIC_GITHUB_APP_SLUG` (vedi `.env.example`).

  Senza questi passi il sito pubblicato resta statico e il pannello si usa solo in locale.
- Regole già scritte nel pannello: i progetti sono **solo lavori veri**; luogo e anno compaiono solo se compilati (con il consenso del cliente); gli Studi escono **sempre** con l'etichetta «Studio concettuale, non realizzato»; gli slug `casa`, `negozio` e `studi` sono riservati.

## Moduli, analytics, hosting

- **Modulo appuntamento/contatti**: imposta `PUBLIC_FORM_ENDPOINT` (Formspree, Basin, una funzione serverless o il gestionale: POST `multipart/form-data`, con CORS). Il messaggio «Richiesta ricevuta» compare **solo** con una risposta 2xx. Senza endpoint il modulo apre un'email già compilata e lo dice. Il modulo ha un honeypot, rifiuta gli invii troppo rapidi e chiede il consenso privacy obbligatorio. La newsletter è separata: link alla pagina Invionews, con il suo consenso.
- **Analytics**: nessuno attivo. Se servono, `PUBLIC_ANALYTICS_SRC` (consigliato uno strumento senza cookie, come Plausible o Umami) viene caricato **solo** dopo il consenso «Statistiche».
- **Hosting**: il sito è statico (`dist/`). Per i 301 dai vecchi URL, https e www:
  - Apache: `public/.htaccess`, con 301, `www` + `https`, 410 per la vecchia area riservata, cache e header di sicurezza (CSP pronta ma commentata);
  - Netlify o Cloudflare: `public/_redirects` e `_headers`;
  - Vercel: `vercel.json`.

### 301 dai vecchi URL

| Vecchio | Nuovo |
|---|---|
| `/d-labdesign-chi-siamo` | `/il-lab/` |
| `/progetti`, `/progetti/casa`, `/progetti/negozio` | stessi percorsi |
| `/progetti/casa/casa-\|-01` | `/progetti/casa-01/` |
| `/progetti/negozio/negozio-\|-abbigliamento` · `…-tabaccheria` | `/progetti/negozio-abbigliamento/` · `/progetti/negozio-tabaccheria/` |
| `/gallery-inaugurazione/opening/opening`, `/apertura-d-labdesign-chi-c-era` | `/the-opening/` |
| `/video-\|`, `/video-inaugurazione-d---labdesign-a-treviglio` | `/video/` |
| `/contatti-d-labdesign`, `/orari-apertura`, `/iscriviti-alla-newsletter` | `/contatti/` |
| `/il-coraggio-di-osare`, `/news//notte-rosa`, `/news//d-labdesign-al-salone…` | le news corrispondenti |
| altre `/news//…` | `/news/` |
| `/backoffice` (area riservata pubblica) | 410 Gone |

---

## Cosa serve ancora dal cliente

1. **Le 4 foto originali del tour** (`tour-01…04`, dall'esterno all'interno), con autore e diritti. Le foto di Google Foto non si possono incorporare via link. Meglio ancora: **panorami 360°** o un breve **video di cammino** stabilizzato.
2. **Logo**: il 01/12/2026 è arrivato il nuovo marchio «D-Lab Design · Salini design» (raster 225×225, sfocato). Nel sito c'è la **ricostruzione vettoriale** (`src/assets/logo/logo.svg`, `marchio.svg` per le icone), con forme e colori misurati sull'originale. Le scritte sono rese con caratteri simili (URW Gothic per «LAB DESIGN», Nimbus Sans Narrow per «salini design»): se esiste il file ufficiale (SVG, PDF, AI) o si conoscono i caratteri originali, si sostituisce e si rilancia `node scripts/icons.mjs`.
3. **Pianta e disegni reali** dello showroom e dei progetti (CAD o PDF). Oggi l'unico disegno reale è la pianta a mano di CASA | 01.
4. **Progetti realizzati** oltre ai tre del sito attuale: foto originali ad alta risoluzione, descrizione, materiali, e cosa si può dire su luogo, anno e cliente.
5. **Ragione sociale e forma da usare** (S.r.l. Salini? D-Labdesign come insegna?), **REA**, **capitale sociale**, **PEC**, eventuale socio unico o liquidazione. Oggi sono segnaposto rossi nel footer.
6. **GREEN Project**: che cos'è? Marchi o produttori trattati? Servizi esatti (progettazione, arredo su misura, ristrutturazioni, negozi)?
7. **Orari definitivi**: la domenica è indicata come «da confermare». Come si prendono gli appuntamenti (telefono, modulo, calendario)?
8. **Endpoint del modulo** (dove devono arrivare le richieste) e chi risponde.
9. **Newsletter**: Invionews resta? Chi la manda?
10. **Liberatorie** per le persone riconoscibili nelle foto dell'inaugurazione (oppure foto sostitutive) e conferma dei diritti di Melting Studio.
11. **Persone del Lab** da presentare (con consenso) e una breve intervista su come nasce un progetto.
12. Conferma del **video** YouTube dell'inaugurazione (`s1OqLSYq2kc`) come video ufficiale.
13. Hosting attuale (Apache?) e accesso al DNS, per i 301 e https.

## Dati presi dal sito attuale (non presenti nella direzione artistica): da confermare

Sono pubblicati dal cliente stesso su d-labdesign.it (letto il 22/11/2026). Li ho usati perché non sono inventati, ma vanno confermati:
- Due progetti di **Negozio** (abbigliamento, tabaccheria), con i testi e le foto delle loro pagine. Il nome del negozio di abbigliamento (citato in una vecchia news) **non** è usato.
- **The Opening**: inaugurazione di giovedì 20 settembre 2012, «oltre 200 invitati», media partner Qui Bergamo, catering San Martino, «Foto Melting Studio, Treviglio».
- CASA | 01: «progetto e arredamento realizzati a disegno e prodotti nella nostra falegnameria» (frase della pagina del progetto, usata anche in una FAQ).
- 4 news d'archivio (2012–2017), marcate «Dall'archivio»; il video YouTube; la frase scritta sulla parete d'ingresso (letta dalla foto).

## Testi legali: tutti BOZZE da validare

Ogni pagina legale mostra in alto «BOZZA DA VALIDARE»; i campi mancanti sono evidenziati.
- `/privacy/` — informativa art. 13 GDPR: titolare (da visura), PEC, hosting, fornitore del modulo, tempi di conservazione, base giuridica delle statistiche.
- `/cookie/` — cookie policy secondo le Linee guida del Garante 2021 (strumenti tecnici, contenuti esterni su consenso).
- `/termini/` — note legali: dati societari, condizioni di vendita, preventivo e garanzia (testi del cliente).
- `/accessibilita/` — dichiarazione di accessibilità (verifica con utenti da fare).
- Footer: REA, capitale sociale e PEC come segnaposto.

---

## Verifica dell'hero (01/12/2026)

- `astro check` 0 errori; `astro build` 24 pagine; `npm run verify` superato (ora controlla anche che l'hero sia dichiarato «Immagine illustrativa» e abbia il comando di pausa).
- Chromium headless, 4G simulato e CPU ×4: LCP ~1,2 s (la stanza vuota, AVIF), hero ~260 KB; il timelapse parte dopo il caricatore, finisce in 6 s su «Rivedi»; Pausa e Rivedi funzionano; con «riduci movimento» la stanza arredata è ferma e i livelli non si scaricano.
- Fotogrammi controllati a 1440 e 390 px. Le misure Lighthouse più sotto sono del 22/11 (con il tour): da ripetere.

## Verifica (22/11/2026)

**Build**: `astro check` 0 errori, 0 avvisi; `astro build` 24 pagine senza avvisi; `npm run verify` superato (dati, tracciamento, 1369 riferimenti interni, alt, meta, Studi, moduli, file di pubblicazione); link esterni raggiungibili.

**Lighthouse mobile** (Chrome 158, 4G simulato, build di produzione):

| Pagina | Perf. | Access. | Best pr. | SEO | LCP | CLS |
|---|---|---|---|---|---|---|
| `/` | 99 | 100 | 100 | 100 | 2,0 s | 0 |
| `/il-lab/` | 98 | 100 | 100 | 100 | 2,4 s | 0 |
| `/progetti/` | 98 | 100 | 100 | 100 | 2,4 s | 0 |
| `/progetti/casa/` | 99 | 100 | 100 | 100 | 2,1 s | 0 |
| `/progetti/negozio/` | 98 | 100 | 100 | 100 | 2,4 s | 0 |
| `/progetti/studi/` | 99 | 100 | 100 | 100 | 2,0 s | 0 |
| `/progetti/casa-01/` | 100 | 100 | 100 | 100 | 1,9 s | 0 |
| `/progetti/negozio-abbigliamento/` | 99 | 100 | 100 | 100 | 2,0 s | 0 |
| `/progetti/negozio-tabaccheria/` | 100 | 100 | 100 | 100 | 1,9 s | 0 |
| `/progetti/studio-01-soglia/` | 99 | 100 | 100 | 100 | 2,0 s | 0 |
| `/the-opening/` | 100 | 100 | 100 | 100 | 0,8 s | 0 |
| `/news/` | 99 | 100 | 100 | 100 | 2,0 s | 0 |
| `/video/` | 100 | 100 | 100 | 100 | 1,7 s | 0 |
| `/contatti/` | 99 | 100 | 100 | 100 | 2,0 s | 0 |
| `/privacy/` · `/cookie/` · `/accessibilita/` | 99–100 | 100 | 100 | 100 | ≤ 2,0 s | 0 |

LCP oscilla di ±0,3 s tra un'esecuzione e l'altra (simulazione Lantern). Come si tiene sotto 2,5 s:
- la prima foto è nel markup, AVIF da ~41 KB, con `fetchpriority=high`;
- il CSS è inline;
- GSAP e Lenis si caricano **dopo** che la prima foto è dipinta;
- le altre foto del tour entrano nel layout solo quando lo script è pronto.

**Prove eseguite** (Chrome headless con Puppeteer e pannello browser):
- **Modulo**:
  - invio vuoto → riepilogo errori con focus e `aria-invalid`;
  - senza endpoint → email preparata, con il testo che lo spiega;
  - endpoint simulato 200 → «Richiesta ricevuta»;
  - endpoint 500 → «La richiesta NON è partita».
- **Consenso**:
  - senza scelta il browser contatta **solo** il dominio del sito (home, video, contatti, the-opening);
  - Accetta e Rifiuta hanno pari evidenza, la × rifiuta;
  - il video si carica solo al clic (youtube-nocookie);
  - «Preferenze cookie» riapre le scelte.
- **Tour**:
  - da tastiera: le tappe sono raggiungibili con Tab, Invio porta alla tappa, focus visibile, «Salta il tour» porta al Lab;
  - al tocco (390 px): lo swipe guida il tour, il tap sulla tappa 04 porta all'interno, il tap sull'hotspot apre la descrizione.
- **Riduci movimento**: niente Lenis né animazioni; il tour diventa 4 foto in colonna con le descrizioni; l'esploso è già aperto; i disegni sono completi.
- **Mobile 360–390 px**: nessuno scorrimento orizzontale. Ho corretto un overflow di 28 px trovato durante la prova al tocco.

Screenshot a 1440 e 390 px, con movimento ridotto e banner cookie: `docs/screenshots/finale/`. Anteprima dell'hero: `docs/screenshots/anteprima-hero/`.

## Conformità e pubblicazione (20 punti)

| # | Punto | Stato |
|---|---|---|
| 1 | Privacy art. 13 | ✅ bozza, campi mancanti evidenziati |
| 2 | Termini / note legali | ✅ bozza; condizioni di vendita dal cliente |
| 3 | Cookie (Garante 2021) | ✅ Accetta/Rifiuta/Personalizza, × = rifiuta, nulla prima del consenso, «Preferenze cookie» nel footer |
| 4 | Dati societari nel footer, P.IVA anche in home | ✅ REA, capitale e PEC come segnaposto |
| 5 | Accessibilità WCAG 2.2 AA + pagina | ✅ Lighthouse 100, tastiera, riduci movimento; test con utenti da fare |
| 6 | CTA «Prenota un appuntamento» in nav, hero e chiusura | ✅ |
| 7 | FAQ con `FAQPage` | ✅ in `/contatti/`, solo risposte vere |
| 8 | Alt descrittivi, decorativi `alt=""`/`aria-hidden` | ✅ |
| 9 | Analytics senza cookie o dopo consenso | ✅ nessuno attivo; predisposto su consenso |
| 10 | Meta title ≤ 60 | ✅ (accorciato in automatico) |
| 11 | Meta description ≤ 155 con CTA | ✅ |
| 12 | Open Graph / Twitter 1200×630 con foto vera | ✅ generata in build dalla foto del cortile |
| 13 | Favicon completa | ✅ dal marchio ricostruito in vettoriale (`node scripts/icons.mjs`); da rigenerare se arriva il file ufficiale |
| 14 | Canonical, www/https, 301, LocalBusiness | ✅ `FurnitureStore` con orari confermati, senza valutazioni |
| 15 | robots.txt | ✅ |
| 16 | sitemap.xml | ✅ (senza 404 né pannello) |
| 17 | 404 a tema | ✅ disegno a linea |
| 18 | Mobile da 360 px, tour al tocco | ✅ |
| 19 | Form: validazione, errori, honeypot, consenso, invio reale | ⚠️ manca solo l'endpoint del cliente; oggi è dichiarato «via email» |
| 20 | Link rotti e prestazioni | ✅ `npm run verify --external`, Lighthouse ≥ 98 |

**Da verificare nel settore**:
- diritti sulle foto (Melting Studio, Google Foto);
- liberatorie per le persone ritratte;
- marchi dei produttori visibili nelle foto: ho escluso quelle più evidenti;
- informazioni ai consumatori e garanzie;
- correttezza delle affermazioni sui materiali: oggi solo i testi del cliente.
