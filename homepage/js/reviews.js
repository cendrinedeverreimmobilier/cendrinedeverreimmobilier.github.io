/* =====================================================================
   SECTION « VOS RETOURS » : DÉFILEMENT AUTOMATIQUE DES TÉMOIGNAGES
   ---------------------------------------------------------------------
   • Toutes les 6 secondes, le témoignage affiché (texte + prénom)
     s'efface en fondu, puis le suivant apparaît en fondu.
   • Le défilement ne tourne que lorsque la section est visible à l'écran.
   • Le fondu lui-même est géré par le CSS : ce script ne fait que
     déplacer la classe "is-active" d'un témoignage au suivant.

   Pour ajouter un témoignage : dans index.html, ajoutez un
   <span class="review__name"> ET un <blockquote class="review__quote">
   (au même rang que les autres) : le script s'adapte tout seul.
   ===================================================================== */
(function () {
  var DELAY = 7000; // 7 secondes entre deux témoignages

  var section = document.querySelector('.reviews');
  if (!section) return;

  var names  = section.querySelectorAll('.review__name');
  var quotes = section.querySelectorAll('.review__quote');
  if (quotes.length < 2) return;

  var current = 0;
  var timer = null;

  function show(index) {
    for (var i = 0; i < quotes.length; i++) {
      var on = (i === index);
      quotes[i].classList.toggle('is-active', on);
      if (names[i]) names[i].classList.toggle('is-active', on);
    }
    current = index;
    fitBar();
  }

  // Version mobile : le prénom et la fin de la barre grise suivent l'avis affiché.
  // La rubrique garde la hauteur de l'avis le plus long (la page ne bouge pas) ;
  // on raccourcit seulement la barre de la différence.
  function fitBar() {
    var review = section.querySelector('.review');
    var tallest = 0;
    for (var i = 0; i < quotes.length; i++) tallest = Math.max(tallest, quotes[i].offsetHeight);
    review.style.setProperty('--fin-barre', (tallest - quotes[current].offsetHeight) + 'px');
    // chaque prénom se place juste sous son propre témoignage
    for (var n = 0; n < names.length; n++) {
      if (quotes[n]) names[n].style.setProperty('--recul', (tallest - quotes[n].offsetHeight) + 'px');
    }
  }
  // recalcul dès que la hauteur d'un avis change (police chargée, écran tourné…)
  if ('ResizeObserver' in window) {
    var observer = new ResizeObserver(function () { fitBar(); });
    for (var q = 0; q < quotes.length; q++) observer.observe(quotes[q]);
  } else {
    window.addEventListener('resize', fitBar);
    window.addEventListener('load', fitBar);
  }

  function next() { show((current + 1) % quotes.length); }

  function start() { if (!timer) timer = setInterval(next, DELAY); }
  function stop()  { clearInterval(timer); timer = null; }

  // on ne lance le défilement que si la section est à l'écran
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries[0].isIntersecting ? start() : stop();
    }, { threshold: 0.3 }).observe(section);
  } else {
    start();
  }

  show(0);
})();
