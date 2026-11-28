/* =====================================================================
   FORMULAIRE « ACHETER » : boutons - / + du nombre de pièces
   ===================================================================== */
(function () {
  var input = document.querySelector('input[name="nombre_de_pieces"]');
  if (!input) return;

  document.querySelectorAll('.stepper__btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var step = parseInt(btn.getAttribute('data-step'), 10);
      var value = parseInt(input.value, 10);
      if (isNaN(value)) value = 0;
      input.value = Math.max(1, value + step);
    });
  });
})();

/* =====================================================================
   FORMULAIRE « ACHETER » : CHAMPS OBLIGATOIRES ET ERREURS DE SAISIE
   ---------------------------------------------------------------------
   Un champ passe en rouge (texte, ligne, icône, unité) quand :
     • il est obligatoire (*) et vide      → au clic sur ENVOYER ;
     • il est rempli de façon incorrecte   → e-mail sans « @ », téléphone
       trop court ou avec des lettres, surface / budget avec autre chose
       que des chiffres.
   Quand l'erreur est corrigée, le champ redevient normal tout de suite.

   Quand le contrôle se fait :
     • surface et budget (attribut data-live) : dès qu'on tape un caractère
       interdit, sans attendre ;
     • e-mail, téléphone… : quand on quitte le champ (pour ne pas afficher
       une erreur pendant qu'on est encore en train d'écrire) ;
     • ensuite, un champ déjà en rouge est revérifié à chaque frappe.
   Quand tout est correct, les informations sont transmises au programme
   Google Apps Script (adresse dans js/envoi-config.js), qui envoie la fiche
   récapitulative par e-mail. La confirmation ne s'affiche QUE si le
   programme répond que l'e-mail est parti.
   ===================================================================== */
(function () {
  var form = document.querySelector('.form');
  if (!form) return;

  var controls = form.querySelectorAll('input, select, textarea');

  function fieldOf(control) { return control.closest('.field'); }

  // true = champ correct. Un champ facultatif vide est correct.
  function isValid(control) {
    var value = control.value.trim();
    if (value === '') return !control.required;
    return control.checkValidity();
  }

  function mark(control, ok) {
    var field = fieldOf(control);
    if (field) field.classList.toggle('is-invalid', !ok);
    control.setAttribute('aria-invalid', ok ? 'false' : 'true');
  }

  function check(control) {
    var ok = isValid(control);
    mark(control, ok);
    return ok;
  }

  controls.forEach(function (c) {
    if (c.type === 'hidden' || c.type === 'submit') return;

    c.addEventListener('input', function () {
      var f = fieldOf(c);
      var flagged = f && f.classList.contains('is-invalid');
      var typed = c.value.trim() !== '';
      // contrôle immédiat (surface, budget) ou revérification d'un champ déjà en rouge
      if (c.hasAttribute('data-live') ? typed || flagged : flagged) check(c);
    });

    c.addEventListener('blur', function () {
      // en quittant le champ : on signale une saisie incorrecte (pas un champ simplement vide)
      if (c.value.trim() !== '') check(c);
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    controls.forEach(function (c) {
      if (c.type === 'hidden' || c.type === 'submit') return;
      if (!check(c) && !firstBad) firstBad = c;
    });
    if (firstBad) {
      firstBad.focus();
      return;
    }
    // Tout est correct : on envoie.
    send();
  });

  var DELAI_MAX = 20000;   // 20 secondes sans réponse = échec
  var sending = false;

  var CONTACT_DIRECT = ' Vous pouvez appeler le 06 64 79 96 08 ou écrire à deverre.cendrine@gmail.com.';

  // message affiché sous le bouton en cas de problème
  function showError(text) {
    var box = form.querySelector('.form__error');
    if (!box) {
      box = document.createElement('p');
      box.className = 'form__error';
      box.setAttribute('role', 'alert');
      form.appendChild(box);
    }
    box.textContent = text;
    box.hidden = !text;
    form.classList.toggle('has-error', !!text);
  }

  function send() {
    var btn = form.querySelector('.form__submit');
    if (sending) return;
    showError('');

    if (!window.URL_ENVOI) {
      showError('L’envoi du formulaire n’est pas encore activé.' + CONTACT_DIRECT);
      return;
    }

    var data = new URLSearchParams(new FormData(form));
    data.set('formulaire', document.body.classList.contains('page-acheter') ? 'acheter' : 'contact');

    sending = true;
    btn.disabled = true;
    btn.textContent = 'Envoi en cours…';

    var abort = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (abort) abort.abort(); }, DELAI_MAX);

    fetch(window.URL_ENVOI, { method: 'POST', body: data, signal: abort ? abort.signal : undefined })
      .then(function (response) { return response.json(); })
      .then(function (result) {
        if (!result || result.ok !== true) throw new Error('refus');
        confirmSent();
      })
      .catch(function () {
        // les informations saisies restent dans le formulaire
        btn.disabled = false;
        btn.textContent = 'Envoyer';
        showError('Nous n’avons pas pu confirmer l’envoi de votre message.' + CONTACT_DIRECT);
      })
      .then(function () {
        clearTimeout(timer);
        sending = false;
      });
  }

  // le bouton ENVOYER devient le message de confirmation
  function confirmSent() {
    var btn = form.querySelector('.form__submit');
    btn.textContent = 'Merci, votre message a bien été envoyé !';
    btn.classList.add('is-sent');
    btn.disabled = true;
    btn.setAttribute('aria-live', 'polite');
  }
})();
