/* =====================================================================
   PARTENAIRES : sur mobile les logos défilent en continu de gauche à droite,
   à la même vitesse que le bandeau de mots-clés (compétences).
   Sur ordinateur ce script ne touche à rien : les 6 logos restent à leur
   place dans le HTML. Si la fenêtre repasse en grand, tout est remis en ordre.
   ===================================================================== */
(function () {
  var zone = document.querySelector('.partners__logos');
  if (!zone) return;

  var mobile = window.matchMedia('(max-width: 820px)');   // même seuil que le CSS
  var logos = Array.prototype.slice.call(zone.querySelectorAll('img'));
  var piste = null;

  var DUREE_MOTS = 150;     // secondes : voir « .marquee__track » dans le CSS
  var RATIO_MOTS = 147.1;   // largeur d'une série de mots ÷ taille des lettres (bandeau non affiché sur mobile)

  // vitesse du bandeau de mots-clés, en pixels par seconde
  function vitesse() {
    var texte = document.querySelector('.marquee__track span');
    if (texte && texte.offsetWidth) return texte.offsetWidth / DUREE_MOTS;
    return RATIO_MOTS * (35 * window.innerWidth / 1500) / DUREE_MOTS;
  }
  function regler() {
    if (!piste) return;
    var largeur = piste.scrollWidth / 2;
    if (largeur) piste.style.animationDuration = (largeur / vitesse()) + 's';
  }

  // mobile : chaque logo est placé dans une case, puis la série est doublée pour une boucle sans coupure
  function monter() {
    piste = document.createElement('div');
    piste.className = 'partners__track';
    var cases = logos.map(function (img) {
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
    regler();
  }
  // ordinateur : on remet les 6 logos exactement comme dans le HTML
  function demonter() {
    logos.forEach(function (img) { zone.appendChild(img); });
    zone.removeChild(piste);
    piste = null;
  }
  function adapter() {
    if (mobile.matches && !piste) monter();
    else if (!mobile.matches && piste) demonter();
    else regler();
  }

  window.addEventListener('resize', adapter);
  window.addEventListener('load', adapter);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(regler);
  adapter();
})();
