/* =====================================================================
   CHAMP « LOCALISATION » : SUGGESTIONS DE VRAIS LIEUX EN FRANCE
   ---------------------------------------------------------------------
   Quand on tape (au moins 2 lettres), la liste propose des communes,
   départements et régions de France.
   Les données viennent de l'API officielle gratuite de l'État :
   https://geo.api.gouv.fr   (pas de clé, pas de compte à créer).

   On peut aussi taper :
     • un code postal complet (ex. 49000) → les communes de ce code postal
     • un numéro de département (ex. 49)  → le département
   Clavier : flèches haut/bas pour naviguer, Entrée pour choisir,
   Échap pour fermer.
   ===================================================================== */
(function () {
  var API = 'https://geo.api.gouv.fr';
  var DELAY = 200;      // attente (ms) après la dernière frappe avant d'interroger l'API
  var MAX_ITEMS = 7;

  var field = document.getElementById('localisation');
  if (!field) return;
  var input = document.getElementById('localisation-input');
  var list = document.getElementById('localisation-liste');
  var typeField = document.getElementById('localisation-type');
  var codeField = document.getElementById('localisation-code');

  var items = [];       // suggestions affichées
  var active = -1;      // suggestion surlignée (clavier)
  var timer = null;
  var controller = null;

  /* ---------- affichage ---------- */
  function open() {
    list.hidden = false;
    field.classList.add('is-open');
    input.setAttribute('aria-expanded', 'true');
  }
  function close() {
    list.hidden = true;
    field.classList.remove('is-open');
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    active = -1;
  }

  function showMessage(text) {
    items = [];
    active = -1;
    list.innerHTML = '';
    var li = document.createElement('li');
    li.className = 'suggest__message';
    li.textContent = text;
    list.appendChild(li);
    open();
  }

  function highlight(text, query) {
    // met en gras les lettres tapées (sans tenir compte des accents / majuscules)
    var plain = function (s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
    var i = plain(text).indexOf(plain(query));
    var frag = document.createDocumentFragment();
    if (i < 0 || !query) { frag.appendChild(document.createTextNode(text)); return frag; }
    frag.appendChild(document.createTextNode(text.slice(0, i)));
    var b = document.createElement('strong');
    b.textContent = text.slice(i, i + query.length);
    frag.appendChild(b);
    frag.appendChild(document.createTextNode(text.slice(i + query.length)));
    return frag;
  }

  function render(results, query) {
    items = results;
    active = -1;
    list.innerHTML = '';
    if (!results.length) { showMessage('Aucun lieu trouvé en France. Vérifiez l’orthographe.'); return; }
    results.forEach(function (r, i) {
      var li = document.createElement('li');
      li.className = 'suggest__item';
      li.id = 'localisation-option-' + i;
      li.setAttribute('role', 'option');
      var title = document.createElement('span');
      title.className = 'suggest__title';
      title.appendChild(highlight(r.title, query));
      var sub = document.createElement('span');
      sub.className = 'suggest__sub';
      sub.textContent = r.subtitle;
      li.appendChild(title);
      li.appendChild(sub);
      // mousedown (et pas click) : le champ ne doit pas perdre le focus avant le choix
      li.addEventListener('mousedown', function (e) { e.preventDefault(); choose(i); });
      list.appendChild(li);
    });
    open();
  }

  function setActive(i) {
    var nodes = list.querySelectorAll('.suggest__item');
    if (!nodes.length) return;
    active = (i + nodes.length) % nodes.length;
    nodes.forEach(function (n, k) {
      n.classList.toggle('is-active', k === active);
      n.setAttribute('aria-selected', k === active ? 'true' : 'false');
    });
    input.setAttribute('aria-activedescendant', nodes[active].id);
    nodes[active].scrollIntoView({ block: 'nearest' });
  }

  function choose(i) {
    var r = items[i];
    if (!r) return;
    input.value = r.value;
    typeField.value = r.type;
    codeField.value = r.code;
    close();
  }

  /* ---------- données ---------- */
  function getJSON(url, signal) {
    return fetch(url, { signal: signal }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }

  function communeItem(c, postal) {
    var cp = postal || (c.codesPostaux && c.codesPostaux[0]) || '';
    return {
      type: 'commune',
      code: c.code,
      value: c.nom + (cp ? ' (' + cp + ')' : ''),
      title: c.nom + (cp ? ' ' + cp : ''),
      subtitle: [c.departement && c.departement.nom, c.region && c.region.nom].filter(Boolean).join(', ')
    };
  }
  function departementItem(d) {
    return { type: 'departement', code: d.code, value: d.nom + ' (' + d.code + ')', title: d.nom + ' (' + d.code + ')', subtitle: 'Département' };
  }
  function regionItem(r) {
    return { type: 'region', code: r.code, value: r.nom, title: r.nom, subtitle: 'Région' };
  }

  function search(query) {
    if (controller) controller.abort();
    controller = new AbortController();
    var signal = controller.signal;
    var enc = encodeURIComponent(query);
    var fields = 'nom,code,codesPostaux,departement,region';
    var jobs;

    if (/^\d{5}$/.test(query)) {
      // code postal complet
      jobs = [getJSON(API + '/communes?codePostal=' + query + '&fields=' + fields + '&limit=' + MAX_ITEMS, signal)
        .then(function (a) { return a.map(function (c) { return communeItem(c, query); }); })];
    } else if (/^\d{2,3}$/.test(query)) {
      // numéro de département
      jobs = [getJSON(API + '/departements?code=' + query, signal)
        .then(function (a) { return a.map(departementItem); })
        .catch(function () { return []; })];
    } else if (/^\d+$/.test(query)) {
      showMessage('Entrez un code postal complet (5 chiffres).');
      return;
    } else {
      jobs = [
        getJSON(API + '/communes?nom=' + enc + '&fields=' + fields + '&boost=population&limit=5', signal)
          .then(function (a) { return a.map(function (c) { return communeItem(c); }); }),
        getJSON(API + '/departements?nom=' + enc + '&limit=2', signal)
          .then(function (a) { return a.map(departementItem); }).catch(function () { return []; }),
        getJSON(API + '/regions?nom=' + enc + '&limit=2', signal)
          .then(function (a) { return a.map(regionItem); }).catch(function () { return []; })
      ];
    }

    Promise.all(jobs).then(function (groups) {
      if (signal.aborted) return;
      var all = [].concat.apply([], groups).slice(0, MAX_ITEMS);
      render(all, query);
    }).catch(function (err) {
      if (err && err.name === 'AbortError') return;
      showMessage('Suggestions indisponibles pour le moment. Vous pouvez saisir votre localisation librement.');
    });
  }

  /* ---------- événements ---------- */
  function onType() {
    // si on retape, l'ancien choix n'est plus valable
    typeField.value = '';
    codeField.value = '';
    clearTimeout(timer);
    var q = input.value.trim();
    if (q.length < 2) {
      if (controller) controller.abort();
      showMessage('Entrez une ville, un code postal, un département ou une région…');
      return;
    }
    timer = setTimeout(function () { search(q); }, DELAY);
  }

  input.addEventListener('input', onType);
  // la liste s'ouvre au clic dans le champ (pas quand le formulaire y place le curseur
  // tout seul pour signaler une erreur)
  input.addEventListener('click', function () {
    if (list.hidden) onType();
  });
  input.addEventListener('blur', function () { setTimeout(close, 120); });

  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (list.hidden) onType(); else setActive(active + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
    else if (e.key === 'Enter') { if (!list.hidden && active >= 0) { e.preventDefault(); choose(active); } }
    else if (e.key === 'Escape') { close(); }
  });

  document.addEventListener('mousedown', function (e) {
    if (!field.contains(e.target)) close();
  });
})();
