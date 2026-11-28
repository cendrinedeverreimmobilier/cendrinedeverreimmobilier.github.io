/* ---------- effet de dézoom des photos au défilement (mobile uniquement) ----------
   Chaque photo arrive un peu agrandie, puis retrouve sa taille normale à mesure
   qu'on la fait défiler. En remontant, l'effet se rejoue à l'envers.
   La taille est transmise au CSS par la variable --z (1 = cadrage normal). */
(function () {
  var FORCE = 0.18;            // agrandissement de départ des photos : 0.18 = 18 %
  var FORCE_PORTRAIT = 0.10;   // plus léger sur le portrait, pour ne pas trop le rogner
  var mobile = window.matchMedia('(max-width: 820px)');
  var calme = window.matchMedia('(prefers-reduced-motion: reduce)');
  var CIBLES = '.hero, .contact__photo, .about:not(.about--page) .about__photo, .about__photo-wrap, .annonces__stage,' +
               '.faq__photo, .search, .reviews__photo, .band';
  var attente = false;

  function maj() {
    attente = false;
    var actif = mobile.matches && !calme.matches;
    var ecran = window.innerHeight;
    document.querySelectorAll(CIBLES).forEach(function (el) {
      if (!actif) { el.style.removeProperty('--z'); el.removeAttribute('data-zoom'); return; }
      el.setAttribute('data-zoom', '');
      /* la photo de présentation est elle-même agrandie : on mesure son bloc, qui ne bouge pas */
      var repere = el.classList.contains('about__photo') ? el.parentElement : el;
      var r = repere.getBoundingClientRect();
      var haut = r.top + window.scrollY;
      var p;
      if (haut < ecran * 0.5) {
        /* photo visible dès l'ouverture de la page : elle se dézoome depuis le tout début */
        p = window.scrollY / Math.max(haut * 0.7, r.height * 0.8);
      } else {
        /* de « la photo entre par le bas » à « la photo est au milieu de l'écran » */
        p = (ecran - r.top) / (ecran * 0.6 + r.height * 0.5);
      }
      p = Math.min(1, Math.max(0, p));
      var force = el.classList.contains('about__photo') ? FORCE_PORTRAIT : FORCE;
      el.style.setProperty('--z', (1 + force * (1 - p)).toFixed(4));
    });
  }
  function demander() {
    if (!attente) { attente = true; window.requestAnimationFrame(maj); }
  }
  window.addEventListener('scroll', demander, { passive: true });
  window.addEventListener('resize', demander);
  window.addEventListener('load', demander);
  maj();
})();
