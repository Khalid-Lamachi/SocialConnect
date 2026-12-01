/* SocialConnect – Friends page : recherche, filtres, menu trois points (JavaScript vanilla) */
(function () {
  var root = document.getElementById('friends-page');
  if (!root) return;

  var searchInput = root.querySelector('#friend-search');
  var filterBtns = root.querySelectorAll('.filter-btn');
  var cards = Array.prototype.slice.call(root.querySelectorAll('.friend-card'));
  var grid = root.querySelector('#friends-grid');
  var emptyState = root.querySelector('#empty-state');
  var emptyMessage = root.querySelector('#empty-message');
  var resultsCount = root.querySelector('#results-count');
  var resetBtn = root.querySelector('#reset-filters');

  var RECENT_DAYS = 14; // "Recently Added" = ajoutés dans les 14 derniers jours
  var state = { query: '', filter: 'all' };

  var ACTIVE = ['bg-[#1a4b84]', 'text-white', 'border-[#1a4b84]', 'shadow-sm'];
  var INACTIVE = ['bg-white', 'text-slate-600', 'border-slate-200', 'hover:border-[#03A1A4]', 'hover:text-[#1a4b84]'];

  function paintFilters() {
    filterBtns.forEach(function (btn) {
      var isActive = btn.dataset.filter === state.filter;
      btn.setAttribute('aria-pressed', String(isActive));
      ACTIVE.forEach(function (c) { btn.classList.toggle(c, isActive); });
      INACTIVE.forEach(function (c) { btn.classList.toggle(c, !isActive); });
    });
  }

  function matchesFilter(card) {
    if (state.filter === 'online') return card.dataset.status === 'online';
    if (state.filter === 'recent') return Number(card.dataset.added) <= RECENT_DAYS;
    return true;
  }

  function matchesQuery(card) {
    if (!state.query) return true;
    var q = state.query.toLowerCase();
    return card.dataset.name.toLowerCase().indexOf(q) !== -1 ||
           card.dataset.username.toLowerCase().indexOf(q) !== -1;
  }

  function apply() {
    var visible = 0;
    cards.forEach(function (card) {
      var show = matchesFilter(card) && matchesQuery(card);
      card.hidden = !show;
      // Recently Added : les plus récents d'abord
      card.style.order = state.filter === 'recent' ? card.dataset.added : '0';
      if (show) visible++;
    });

    var none = visible === 0;
    grid.hidden = none;
    emptyState.hidden = !none;

    if (none) {
      emptyMessage.textContent = state.query
        ? 'No results for "' + state.query + '". Try another name or username.'
        : 'No friends match this filter right now.';
    }
    resultsCount.textContent = none
      ? ''
      : 'Showing ' + visible + ' of ' + cards.length + ' friends';

    paintFilters();
    closeMenus();
  }

  /* Menu trois points */
  function closeMenus(except) {
    root.querySelectorAll('[data-menu]').forEach(function (menu) {
      if (menu === except) return;
      menu.hidden = true;
      var toggle = menu.parentElement.querySelector('[data-menu-toggle]');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
      var card = menu.closest('.friend-card');
      if (card) card.classList.remove('z-20');
    });
  }

  root.addEventListener('click', function (e) {
    var toggle = e.target.closest('[data-menu-toggle]');
    if (toggle) {
      var menu = toggle.parentElement.querySelector('[data-menu]');
      var willOpen = menu.hidden;
      closeMenus(menu);
      menu.hidden = !willOpen;
      toggle.setAttribute('aria-expanded', String(willOpen));
      toggle.closest('.friend-card').classList.toggle('z-20', willOpen);
      return;
    }
    // Actions du menu : visuelles uniquement, on referme simplement le menu
    if (e.target.closest('[data-menu] [role="menuitem"]')) closeMenus();
  });

  document.addEventListener('click', function (e) {
    if (!root.contains(e.target)) closeMenus();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMenus();
  });

  /* Recherche + filtres */
  searchInput.addEventListener('input', function () {
    state.query = searchInput.value.trim();
    apply();
  });

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.filter = btn.dataset.filter;
      apply();
    });
  });

  resetBtn.addEventListener('click', function () {
    searchInput.value = '';
    state.query = '';
    state.filter = 'all';
    apply();
    searchInput.focus();
  });

  apply();
})();
