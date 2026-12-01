/**
 * Hero: timelapse «dal vuoto al progetto».
 * Una timeline GSAP costruita dai dati dei livelli (src/data/hero.json → attributi data-*):
 *  - la luce passa dal giorno (stanza vuota) alla sera (guscio con la luce finale);
 *  - "build": il pezzo si costruisce con un fronte morbido nella sua direzione di montaggio;
 *  - "rise"/"drop": il pezzo sale dal pavimento o scende al suo posto e si ferma;
 *  - alla fine la foto finale copre tutto, identica al riferimento.
 * Parte da sola una volta (≈ 6 s), si ferma fuori schermo, ha Pausa / Riproduci / Rivedi.
 * Senza movimento non parte: resta la stanza arredata.
 */
import { gsap, hasMotion, initMotion } from './motion';

const num = (v: string | undefined, d = 0) => (v === undefined || v === '' ? d : Number(v));

/** attende il caricamento (e la decodifica) di un'immagine, senza mai rifiutare */
function ready(img: HTMLImageElement): Promise<void> {
  if (img.loading === 'lazy') img.loading = 'eager';
  const dec = () => (img.decode ? img.decode().catch(() => undefined) : Promise.resolve());
  if (img.complete && img.naturalWidth) return dec();
  return new Promise<void>((res) => {
    img.addEventListener('load', () => dec().then(() => res()), { once: true });
    img.addEventListener('error', () => res(), { once: true });
  });
}

/** il caricatore della prima visita copre la pagina: si parte quando se ne va */
function afterLoader(): Promise<void> {
  const d = document.documentElement;
  if (!d.classList.contains('loading')) return Promise.resolve();
  return new Promise((res) => {
    const mo = new MutationObserver(() => {
      if (!d.classList.contains('loading')) {
        mo.disconnect();
        res();
      }
    });
    mo.observe(d, { attributes: true, attributeFilter: ['class'] });
  });
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export async function initHero() {
  const root = document.querySelector<HTMLElement>('[data-hero]');
  if (!root || root.dataset.ready) return;
  root.dataset.ready = '1';
  initMotion();
  if (!hasMotion()) return;

  const guscio = root.querySelector<HTMLElement>('[data-guscio]')!;
  const finale = root.querySelector<HTMLElement>('[data-finale]')!;
  const layers = Array.from(root.querySelectorAll<HTMLElement>('[data-l]'));
  const bar = root.querySelector<HTMLElement>('[data-hero-bar]')!;
  const ctl = root.querySelector<HTMLButtonElement>('[data-hero-ctl]')!;
  const ctlLabel = root.querySelector<HTMLElement>('[data-hero-ctl-label]')!;
  const [luceT, luceD] = (root.dataset.luce || '0.3,4.7').split(',').map(Number);
  const [finT, finD] = (root.dataset.finale || '5.3,0.6').split(',').map(Number);
  const durata = num(root.dataset.durata, 6);

  // ---- timeline ----
  const tl = gsap.timeline({
    paused: true,
    defaults: { ease: 'power3.out' },
    onUpdate: () => {
      bar.style.transform = `scaleX(${tl.progress()})`;
    },
    onStart: () => root.classList.add('is-playing'),
    onComplete: () => {
      root.classList.remove('is-playing');
      setState('ended');
    },
  });
  tl.fromTo(guscio, { opacity: 0 }, { opacity: 1, duration: luceD, ease: 'sine.inOut' }, luceT);
  for (const el of layers) {
    const t = num(el.dataset.t);
    const d = num(el.dataset.d, 0.6);
    const xp = num(el.dataset.xp);
    const yp = num(el.dataset.yp);
    if (el.dataset.tipo === 'build') {
      tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: d * 0.2, ease: 'none' }, t);
      tl.fromTo(el, { '--r': 0 }, { '--r': 1, duration: d, ease: 'power2.inOut' }, t);
    } else {
      tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: d * 0.45, ease: 'power1.out' }, t);
    }
    if (xp || yp) tl.fromTo(el, { xPercent: xp, yPercent: yp }, { xPercent: 0, yPercent: 0, duration: d }, t);
  }
  tl.fromTo(finale, { opacity: 0 }, { opacity: 1, duration: finD, ease: 'none' }, finT);
  tl.set({}, {}, durata);

  // ---- comando: Pausa / Riproduci / Rivedi ----
  type State = 'playing' | 'paused' | 'ended';
  let userPaused = false;
  let started = false;
  function setState(s: State) {
    ctl.dataset.state = s;
    ctlLabel.textContent = s === 'playing' ? 'Pausa' : s === 'paused' ? 'Riproduci' : 'Rivedi';
    ctl.setAttribute(
      'aria-label',
      s === 'playing' ? 'Metti in pausa il timelapse' : s === 'paused' ? 'Riprendi il timelapse' : 'Rivedi il timelapse dall’inizio',
    );
  }
  ctl.addEventListener('click', () => {
    const s = ctl.dataset.state as State;
    if (s === 'playing') {
      userPaused = true;
      tl.pause();
      root.classList.remove('is-playing');
      setState('paused');
    } else {
      userPaused = false;
      if (s === 'ended') tl.restart();
      else tl.play();
      root.classList.add('is-playing');
      setState('playing');
    }
  });

  // fuori schermo si ferma, al ritorno riprende (se non l'ha fermato chi guarda)
  let visible = true;
  new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
      if (!started || userPaused || tl.progress() >= 1) return;
      if (visible) tl.play();
      else tl.pause();
    },
    { threshold: 0.15 },
  ).observe(root);

  // debug/verifica: window.__hero(p) ferma il timelapse a una posizione (0 → 1)
  (window as unknown as { __hero: (p: number) => void }).__hero = (p: number) => {
    userPaused = true;
    tl.pause().progress(p);
    setState(p >= 1 ? 'ended' : 'paused');
  };

  // ---- partenza: dopo le immagini (al massimo 6 s) e dopo il caricatore ----
  const imgs = Array.from(root.querySelectorAll<HTMLImageElement>('.hero__plate img'));
  const all = Promise.all(imgs.map(ready)).then(() => true);
  const ok = await Promise.race([all, wait(6000).then(() => false)]);
  await afterLoader();
  tl.progress(0).pause();
  ctl.hidden = false;
  if (!ok) {
    // rete lenta: niente montaggio a metà, si mostra il risultato (si può rivedere dopo)
    tl.progress(1);
    setState('ended');
    return;
  }
  await wait(250);
  started = true;
  setState('playing');
  if (visible) tl.play();
}
