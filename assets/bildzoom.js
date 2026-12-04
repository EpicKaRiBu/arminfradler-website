/* Bild antippen = groß ansehen. Für Bilder im Inhalt, die nicht schon ein Link oder Knopf sind.
   Ausnahme setzen mit data-kein-zoom am Bild oder an einem Eltern-Element. */
(() => {
  const bilder = [...document.querySelectorAll('main img')].filter(img =>
    !img.closest('a,button,dialog,[data-kein-zoom]') && !/\.svg(\?|$)/.test(img.getAttribute('src') || ''));
  if (!bilder.length || !window.HTMLDialogElement) return;

  const css = document.createElement('style');
  css.textContent = `
.bz-ok{cursor:zoom-in}
.bz-ok:focus-visible{outline:3px solid var(--pencil,#c0392b);outline-offset:3px}
.bz{border:0;padding:0;margin:auto;background:transparent;max-width:100vw;max-height:100vh;max-height:100dvh;width:100vw;height:100vh;height:100dvh;overflow:hidden}
.bz::backdrop{background:rgba(20,18,16,.95)}
.bz figure{margin:0;width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:56px 12px 16px;box-sizing:border-box;cursor:zoom-out}
.bz img{max-width:100%;max-height:calc(100% - 3.5em);width:auto;height:auto;object-fit:contain;border-radius:4px;box-shadow:0 20px 40px -20px #000}
.bz figcaption{color:#f3ede3;font-size:15px;line-height:1.4;text-align:center;max-width:60ch}
.bz-zu{position:absolute;top:10px;right:10px;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.4);background:rgba(0,0,0,.4);color:#fff;font-size:22px;line-height:1;cursor:pointer}
.bz-zu:focus-visible{outline:3px solid #fff;outline-offset:2px}
@media (prefers-reduced-motion:no-preference){.bz[open] img{animation:bz-auf .18s ease-out}@keyframes bz-auf{from{opacity:0;transform:scale(.96)}}}`;
  document.head.appendChild(css);

  const dlg = document.createElement('dialog');
  dlg.className = 'bz';
  dlg.setAttribute('aria-label', 'Bild groß');
  dlg.innerHTML = '<button type="button" class="bz-zu" aria-label="Schließen">✕</button><figure><img alt=""><figcaption></figcaption></figure>';
  document.body.appendChild(dlg);
  const gross = dlg.querySelector('img'), text = dlg.querySelector('figcaption');
  let zuletzt = null;

  const auf = img => {
    zuletzt = img;
    gross.src = img.currentSrc || img.src;
    gross.alt = img.alt || '';
    text.textContent = img.alt || '';
    text.hidden = !img.alt;
    dlg.showModal();
  };
  dlg.addEventListener('click', () => dlg.close());
  dlg.addEventListener('close', () => { gross.removeAttribute('src'); if (zuletzt) zuletzt.focus({preventScroll: true}); });

  bilder.forEach(img => {
    img.classList.add('bz-ok');
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', 'Bild vergrößern' + (img.alt ? ': ' + img.alt : ''));
    img.addEventListener('click', e => { e.preventDefault(); auf(img); });
    img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); auf(img); } });
  });
})();
