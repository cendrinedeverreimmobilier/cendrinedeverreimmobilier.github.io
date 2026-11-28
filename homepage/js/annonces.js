/* =====================================================================
   RUBRIQUE « À L'AFFICHE » : BANDE D'ANNONCES QUI DÉFILE
   ---------------------------------------------------------------------
   • Les photos défilent seules, lentement, de droite à gauche, en boucle
     infinie (la bande est répétée pour qu'on ne voie jamais de coupure).
   • Trois photos sont visibles en même temps.
   • La carte blanche (en bas à gauche) affiche le texte de la photo qui
     se trouve au-dessus d'elle ; quand une autre photo arrive, le texte
     change en fondu.
   • Aucun clic nécessaire. Le défilement s'arrête quand la rubrique n'est
     plus visible à l'écran.

   POUR AJOUTER UNE ANNONCE : ajouter un bloc { … } dans la liste ANNONCES
   ci-dessous (et déposer la photo, de préférence en .webp et 1500 px de large, dans le dossier images/annonces_web/).
   Cette liste sert pour TOUTES les pages du site.
   ===================================================================== */
(function () {
  /* ---------- LES ANNONCES ---------- */
  var ANNONCES = [
    { photo: 'annonce_01.webp', position: '50% 46%', type: 'Maison Angers',          prix: '426 400 €*',   titre: 'Maison à vendre à Angers<br>Saint-Léonard en<br>Maine-et-Loire',                  surface: '103m²', ref: 'Réf : 49115/MAIS/529',   cp: '49000' },
    { photo: 'annonce_02.webp', position: '50% 37%', type: 'Appartement Paris 10<sup>e</sup>', prix: '728 000 €*', titre: 'Appartement haussmannien à<br>vendre et à rénover, Paris<br>10ème',          surface: '109m²', ref: 'Réf : 49115/APPT/541',   cp: '75010' },
    { photo: 'annonce_03.webp', position: '50% 33%', type: 'Maison Angers',          prix: '393 750 €*',   titre: 'Maison traditionnelle à<br>vendre secteur Angers<br>Chatenay',                    surface: '133m²', ref: 'Réf : 49115/MAIS/570',   cp: '49100' },
    { photo: 'annonce_04.webp', position: '50% 43%', type: 'Maison Sucé-sur-Erdre',  prix: '1 130 000 €*', titre: 'Maison d’architecte à<br>vendre à Sucé-sur-Erdre<br>en Loire-Atlantique',        surface: '186m²', ref: 'Réf : 49115/MAIS/546',   cp: '44240' },
    { photo: 'annonce_05.webp', position: '50% 46%', type: 'Appartement Saint-Mandé', prix: '985 000 €*',  titre: 'Appartement<br>haussmannien entièrement<br>rénové à Saint-Mandé',                 surface: '95m²',  ref: 'Réf : 49115/APPT/537',   cp: '94160' },
    { photo: 'annonce_06.webp', position: '50% 37%', type: 'Maison Chaudefonds-sur-Layon', prix: '295 700 €*', titre: 'Maison à vendre à<br>Chaudefonds-sur-Layon<br>en Maine-et-Loire',            surface: '167m²', ref: 'Réf : 49115/MAIS/511',   cp: '49290' },
    { photo: 'annonce_07.webp', position: '50% 75%', type: 'Maison Cantenay-Épinard', prix: '462 000 €*',  titre: 'Maison à vendre à<br>Cantenay-Épinard en<br>Maine-et-Loire',                      surface: '148m²', ref: 'Réf : 49115/MAISDELEG/55', cp: '49460' }
  ];

  var VITESSE = 85;        // vitesse du défilement, en pixels (d'une page de 1920 px) par seconde
  var VISIBLES = 3;        // nombre de photos visibles en même temps

  var section = document.querySelector('.annonces');
  if (!section) return;
  var track = section.querySelector('.annonces__track');
  var card = section.querySelector('.annonces__card');
  if (!track || !card) return;

  var N = ANNONCES.length;

  /* ---------- construction de la bande (photos : liste + 3 copies pour la boucle) ---------- */
  var html = '';
  for (var k = 0; k < N + VISIBLES; k++) {
    var a = ANNONCES[k % N];
    html += '<div class="annonce__photo-wrap" aria-hidden="' + (k >= N) + '">' +
            '<div class="annonce__photo" style="background-image:url(\'../images/annonces_web/' + a.photo + '\');background-position:' + a.position + '"></div></div>';
  }
  track.innerHTML = html;

  /* ---------- construction des textes (un par annonce, empilés) ---------- */
  var infos = '';
  ANNONCES.forEach(function (a, i) {
    infos += '<div class="annonce__info' + (i === 0 ? ' is-active' : '') + '">' +
      '<span class="annonce__type">' + a.type + '</span>' +
      '<span class="annonce__price">' + a.prix + '</span>' +
      '<p class="annonce__text">' + a.titre.replace(/<br>/g, ' <br>').replace(/[^\s<>]+-[^\s<>]+/g, '<span class="sans-coupure">$&</span>') + '</p>' +
      '<span class="annonce__surface">' + a.surface + '</span>' +
      '<span class="annonce__ref">' + a.ref + '</span>' +
      '<span class="annonce__zip">' + a.cp + '</span></div>';
  });
  card.innerHTML = infos;
  var infoEls = card.querySelectorAll('.annonce__info');

  /* ---------- défilement ---------- */
  var photos = track.children;
  var offset = 0;           // décalage actuel de la bande (px)
  var last = 0;
  var raf = null;
  var activeIndex = 0;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function pitch() { return photos[1].offsetLeft - photos[0].offsetLeft; }  // largeur d'une photo + espace

  function setActive(i) {
    if (i === activeIndex) return;
    activeIndex = i;
    for (var j = 0; j < infoEls.length; j++) infoEls[j].classList.toggle('is-active', j === i);
  }

  function frame(now) {
    var dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    var p = pitch();
    var speed = VITESSE * (p / 649);      // 649 = largeur d'une photo + espace sur la maquette de 1920 px
    offset += speed * dt;
    var loop = p * N;
    if (offset >= loop) offset -= loop;   // retour invisible : la bande est identique
    track.style.transform = 'translate3d(' + (-offset) + 'px,0,0)';

    // la photo située au-dessus de la carte (centre de la carte) donne le texte
    var cx = card.offsetLeft + card.offsetWidth / 2;
    var idx = Math.floor((offset + cx) / p) % N;
    setActive(idx);

    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (reduce || raf) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = null; }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries[0].isIntersecting ? start() : stop();
    }, { threshold: 0.05 }).observe(section);
  } else {
    start();
  }
})();
