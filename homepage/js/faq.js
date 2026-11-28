/* =====================================================================
   QUESTIONS FRÉQUENTES : UNE SEULE RÉPONSE OUVERTE À LA FOIS
   ---------------------------------------------------------------------
   Quand on clique sur une question :
     • la réponse correspondante s'ouvre ;
     • celle qui était ouverte se referme automatiquement ;
     • un clic sur la question déjà ouverte la referme.
   L'animation (glissement + fondu + rotation de la flèche) est faite
   par le CSS : ce script ne fait qu'ajouter / retirer la classe
   "is-open" sur les questions.
   ===================================================================== */
(function () {
  var items = document.querySelectorAll('.faq__item');

  function setOpen(item, open) {
    item.classList.toggle('is-open', open);
    item.querySelector('.faq__question').setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  items.forEach(function (item) {
    item.querySelector('.faq__question').addEventListener('click', function () {
      var willOpen = !item.classList.contains('is-open');

      // on ferme toutes les autres
      items.forEach(function (other) {
        if (other !== item) setOpen(other, false);
      });

      setOpen(item, willOpen);
    });
  });
})();
