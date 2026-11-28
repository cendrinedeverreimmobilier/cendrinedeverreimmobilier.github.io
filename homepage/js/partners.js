/* =====================================================================
   PARTENAIRES : sur mobile les logos défilent en continu de gauche à droite,
   à la même vitesse que le bandeau de mots-clés (compétences).
   (Sur ordinateur, rien ne change : les 6 logos restent fixes.)
   ===================================================================== */
(function () {
  var zone = document.querySelector('.partners__logos');
  if (!zone) return;

  // chaque logo est placé dans une case, puis la série est doublée pour une boucle sans coupure
  var piste = document.createElement('div');
  piste.className = 'partners__track';
  var cases = Array.prototype.slice.call(zone.querySelectorAll('img')).map(function (img) {
    var c = document.createElement('span');
    c.className = 'partners__item';
    c.appendChild(img);
    piste.appendChild(c);
    return c;
  });
  cases.forEach(function (c) {
    var copie = c.cloneNode(true);
    copie.classList.add('partners__item--copy');
    copie.setAttribute('aria-hidden', 'true');
    piste.appendChild(copie);
  });
  zone.appendChild(piste);

  var DUREE_MOTS = 150;     // secondes : voir « .marquee__track » dans le CSS
  var RATIO_MOTS = 150;     // largeur d'une série de mots ÷ taille des lettres (pages sans bandeau de mots)

  // vitesse du bandeau de mots-clés, en pixels par seconde
  function vitesse() {
    var texte = document.querySelector('.marquee__track span');
    if (texte && texte.offsetWidth) return texte.offsetWidth / DUREE_MOTS;
    return RATIO_MOTS * (35 * window.innerWidth / 1500) / DUREE_MOTS;
  }
  function regler() {
    var largeur = piste.scrollWidth / 2;
    if (largeur) piste.style.animationDuration = (largeur / vitesse()) + 's';
  }
  window.addEventListener('resize', regler);
  window.addEventListener('load', regler);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(regler);
  regler();
})();
