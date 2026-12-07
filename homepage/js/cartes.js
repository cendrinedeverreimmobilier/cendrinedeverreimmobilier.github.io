/* =====================================================================
   PHOTOS DES CARTES
   • « + de 20 ans » : la photo change toutes les 8 s, ou au clic / toucher.
     Un clic relance le délai de 8 s.
   • « Estimation offerte » : la photo dézoome quand elle arrive à l'écran.
   Animations réduites (réglage du visiteur) : pas de changement automatique
   ni de dézoom, le clic reste possible.
   ===================================================================== */
(function () {
  var calme = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  Array.prototype.forEach.call(document.querySelectorAll('.projet--experience .projet__photo'), function (photo) {
    var minuterie;
    function changer() { photo.classList.toggle('est-alternee'); }
    function relancer() {
      clearInterval(minuterie);
      if (!calme) minuterie = setInterval(changer, 8000);
    }
    photo.addEventListener('click', function () { changer(); relancer(); });
    relancer();
  });

  if (calme || !('IntersectionObserver' in window)) return;
  Array.prototype.forEach.call(document.querySelectorAll('.projet--offerte .projet__photo'), function (photo) {
    photo.classList.add('a-dezoomer');
    var guetteur = new IntersectionObserver(function (entrees) {
      if (!entrees[0].isIntersecting) return;
      photo.classList.add('est-dezoomee');
      guetteur.disconnect();
    }, { threshold: 0.35 });
    guetteur.observe(photo);
  });
})();
