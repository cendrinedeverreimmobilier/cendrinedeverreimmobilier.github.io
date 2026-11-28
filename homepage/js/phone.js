/* =====================================================================
   LIEN « TÉLÉPHONE » DU PIED DE PAGE : APPELER OU ENVOYER UN SMS
   ---------------------------------------------------------------------
   Au clic sur « Téléphone », une petite bulle propose deux choix :
     • Appeler           (lien tel:)
     • Envoyer un SMS    (lien sms:)
   Sur un téléphone, chaque choix ouvre directement l'app Téléphone ou
   Messages. Sans JavaScript, le lien reste un simple lien d'appel.
   ===================================================================== */
(function () {
  var NUMBER = '+33664799608';
  var link = document.querySelector('a[href^="tel:"]');
  if (!link) return;

  var item = link.parentNode;
  item.classList.add('phone');

  var menu = document.createElement('div');
  menu.className = 'phone__menu';
  menu.hidden = true;
  menu.innerHTML =
    '<a href="tel:' + NUMBER + '">Appeler</a>' +
    '<a href="sms:' + NUMBER + '">Envoyer un SMS</a>';
  item.appendChild(menu);

  link.setAttribute('aria-haspopup', 'true');
  link.setAttribute('aria-expanded', 'false');

  function setOpen(open) {
    menu.hidden = !open;
    link.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  link.addEventListener('click', function (e) {
    e.preventDefault();
    setOpen(menu.hidden);
  });
  document.addEventListener('click', function (e) {
    if (!item.contains(e.target)) setOpen(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setOpen(false);
  });
})();
