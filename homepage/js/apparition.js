/* =====================================================================
   APPARITION DES TEXTES AU DÉFILEMENT (mobile et ordinateur)
   La citation et les textes des cartes « projet » apparaissent en fondu,
   en remontant légèrement, ligne après ligne, quand le bloc arrive à l'écran.
   L'animation joue une seule fois. Les réglages (durée, décalage) sont dans
   homepage/css/style.css. Sans JavaScript, les textes restent visibles.
   ===================================================================== */
(function () {
  if (!('IntersectionObserver' in window)) return;
  var blocs = document.querySelectorAll('.network, .projet__texte');   /* cartes « projet » : on guette le texte, sous la photo */

  var guetteur = new IntersectionObserver(function (entrees) {
    entrees.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('est-visible');
      guetteur.unobserve(e.target);
    });
  }, { threshold: 0.35, rootMargin: '0px 0px -8% 0px' });   // un bon tiers du bloc doit être à l'écran

  Array.prototype.forEach.call(blocs, function (bloc) {
    bloc.classList.add('anime');
    guetteur.observe(bloc);
  });
})();
