/* =====================================================================
   SÉLECTEUR VENDRE / ACHETER (mobile)
   Présent sur l'accueil, la page Contact (Vendre) et la page « Parlons de
   votre projet » (Acheter). Au clic, le bloc brun glisse vers l'option
   choisie, puis on va sur la page correspondante (le lien est écrit dans
   le HTML). Au départ, le bloc est sur l'option indiquée par la page
   (classe "is-second" dans le HTML = Acheter). Sur l'accueil (classe
   "switch--idle"), aucun bouton n'est sélectionné avant d'être touché.
   ===================================================================== */
(function () {
  var box = document.querySelector('.switch');
  if (!box) return;
  var options = box.querySelectorAll('.switch__option');
  var DUREE = 450;   // durée du glissement (ms), identique à celle du CSS
  var timer = null;
  var idle = box.classList.contains('switch--idle');   // accueil : aucun choix au départ
  var initial = idle ? -1 : (box.classList.contains('is-second') ? 1 : 0);

  function select(i) {
    box.classList.toggle('switch--idle', i < 0);
    box.classList.toggle('is-second', i === 1);
    for (var j = 0; j < options.length; j++) options[j].classList.toggle('is-active', j === i);
  }

  Array.prototype.forEach.call(options, function (link, i) {
    link.addEventListener('click', function (e) {
      // clic spécial (nouvel onglet…) : on laisse le navigateur faire
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      // on est déjà sur cette page : le bloc revient simplement dessus, sans recharger
      if (link.getAttribute('aria-current') === 'page') {
        clearTimeout(timer);
        select(i);
        return;
      }
      var wait = link.classList.contains('is-active') ? 120 : DUREE;
      select(i);
      clearTimeout(timer);
      timer = setTimeout(function () { window.location.href = link.href; }, wait);
    });
  });

  // retour avec le bouton « précédent » : on remet le bloc à sa place de départ
  window.addEventListener('pageshow', function () { select(initial); });
})();
