/* =====================================================================
   PAGE D'INTRO
   ---------------------------------------------------------------------
   Au chargement : fond blanc + logo pendant 2 secondes, puis fondu vers
   la page d'accueil. Le fondu est géré par le CSS (animation "intro-out").
   Ce script bloque seulement le défilement pendant l'intro, puis retire
   la page d'intro quand elle est terminée.

   L'intro ne s'affiche qu'UNE FOIS par visite : on retient (dans
   sessionStorage) qu'elle a été vue. Elle réapparaît quand le visiteur
   ferme l'onglet / le navigateur puis revient, mais pas quand il revient
   sur l'accueil depuis une autre page du site.
   ===================================================================== */
/* Retour sur l'accueil avec le bouton « retour » : certains navigateurs réaffichent la page
   telle quelle, sans la recharger. On relance alors le fondu de « Immobilier sur-mesure ». */
window.addEventListener('pageshow', function (e) {
  if (!e.persisted) return;
  var texte = document.querySelector('.hero__tagline');
  if (!texte) return;
  document.documentElement.classList.add('intro-vue');   // pas d'intro cette fois : attente de 1 s
  texte.style.animation = 'none';
  void texte.offsetWidth;                                // oblige le navigateur à repartir de zéro
  texte.style.animation = '';
});

(function () {
  var intro = document.querySelector('.intro');
  if (!intro) return;

  var html = document.documentElement;

  // déjà vue pendant cette visite : on retire l'intro tout de suite
  var vue = false;
  try { vue = !!sessionStorage.getItem('introVue'); } catch (e) {}
  if (vue) {
    intro.parentNode.removeChild(intro);
    return;
  }
  try { sessionStorage.setItem('introVue', '1'); } catch (e) {}

  html.classList.add('intro-active');

  function finish() {
    html.classList.remove('intro-active');
    if (intro.parentNode) intro.parentNode.removeChild(intro);
  }

  intro.addEventListener('animationend', finish);
  setTimeout(finish, 3500); // sécurité si l'animation ne se déclenche pas
})();
