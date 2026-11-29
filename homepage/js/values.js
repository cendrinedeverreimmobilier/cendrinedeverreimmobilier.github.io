/* =====================================================================
   BANDEAU D'ICÔNES : sur mobile il défile en continu de gauche à droite,
   à la même vitesse que le bandeau de mots-clés.
   (Sur ordinateur, rien ne change : les 5 blocs restent fixes.)
   ===================================================================== */
(function () {
  var section = document.querySelector('.values');
  if (!section) return;

  // la liste est doublée pour que la boucle n'ait pas de coupure
  var track = document.createElement('div');
  track.className = 'values__track';
  var items = Array.prototype.slice.call(section.children);
  items.forEach(function (el) { track.appendChild(el); });
  items.forEach(function (el) {
    var copy = el.cloneNode(true);
    copy.classList.add('value--copy');
    copy.setAttribute('aria-hidden', 'true');
    track.appendChild(copy);
  });
  section.appendChild(track);

  var DUREE_MOTS = 150;        // secondes : voir « .marquee__track » dans le CSS
  var LARGEUR_MOTS = null;

  // largeur d'une série de mots-clés divisée par la taille des lettres
  // (permet de calculer la même vitesse sur les pages sans bandeau de mots)
  var RATIO_PAR_DEFAUT = 147.1;

  function speed() {
    var span = document.querySelector('.marquee__track span');
    if (span && span.offsetWidth) return span.offsetWidth / DUREE_MOTS;
    LARGEUR_MOTS = RATIO_PAR_DEFAUT * (35 * window.innerWidth / 1500);
    return LARGEUR_MOTS / DUREE_MOTS;
  }

  function update() {
    var width = track.scrollWidth / 2;
    if (width) track.style.animationDuration = (width / speed()) + 's';
  }

  window.addEventListener('resize', update);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(update);
  update();
})();
