/* =====================================================================
   HEADER QUI CHANGE DE COULEUR AU SCROLL
   ---------------------------------------------------------------------
   Le header est toujours visible. Ce petit script lui ajoute une classe
   CSS selon ce que fait le visiteur :
     • en haut de page            → aucune classe : header transparent
     • il descend dans la page    → "is-scrolled" : fond brun
     • il remonte dans la page    → "is-up"       : fond blanc
   Le fondu en douceur est géré par le CSS (propriété "transition").
   ===================================================================== */
(function () {
  var header = document.querySelector('.hero__bar');
  if (!header) return;

  // data-solid : header plein dès le haut de page (brun par défaut, blanc si data-solid="blanc")
  var solid = header.hasAttribute('data-solid');
  // data-top="sombre" : en haut de page, header transparent avec logo et menu noirs (photo claire derrière)
  var darkTop = header.getAttribute('data-top') === 'sombre';
  var solidClass = header.getAttribute('data-solid') === 'blanc' ? 'is-up' : 'is-scrolled';
  var lastY = window.scrollY;
  var ticking = false;

  function update() {
    var y = window.scrollY;
    header.classList.toggle('is-away', y > 10);   // utilisé par la version mobile

    if (y <= 10) {
      // tout en haut : retour au header transparent
      // (sur les pages sans grande photo, data-solid garde le fond brun)
      header.classList.remove('is-scrolled', 'is-up');
      if (darkTop) header.classList.add('is-dark');
      if (solid) header.classList.add(solidClass);
    } else if (y > lastY + 4) {
      header.classList.remove('is-dark');
      // on descend
      header.classList.add('is-scrolled');
      header.classList.remove('is-up');
    } else if (y < lastY - 4) {
      header.classList.remove('is-dark');
      // on remonte
      header.classList.add('is-up');
      header.classList.remove('is-scrolled');
    }

    // on ne mémorise la position que si le mouvement est net (évite les tremblements)
    if (Math.abs(y - lastY) > 4 || y <= 10) lastY = y;
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });

  update();
})();

/* =====================================================================
   MENU MOBILE : le bouton « = » ouvre l'encadré À PROPOS / CONTACT.
   Il se referme si on touche ailleurs, si on fait défiler la page
   ou avec la touche Échap.
   ===================================================================== */
(function () {
  var bar = document.querySelector('.hero__bar');
  var burger = bar && bar.querySelector('.hero__burger');
  if (!burger) return;
  var openedAt = 0;

  burger.setAttribute('aria-expanded', 'false');

  function setOpen(open) {
    bar.classList.toggle('is-menu-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) openedAt = window.scrollY;
  }

  burger.addEventListener('click', function (e) {
    e.stopPropagation();
    setOpen(!bar.classList.contains('is-menu-open'));
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.hero__nav')) setOpen(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setOpen(false);
  });
  window.addEventListener('scroll', function () {
    if (bar.classList.contains('is-menu-open') && Math.abs(window.scrollY - openedAt) > 20) setOpen(false);
  }, { passive: true });
})();
