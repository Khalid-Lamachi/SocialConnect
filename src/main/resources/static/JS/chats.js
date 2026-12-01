/* =========================================================
   SocialConnect — chats.js
   Frontend-only behaviour of the Chats page:
   select a conversation, search/filter the list, conversation
   info popover, mobile list <-> chat navigation.

   Sending and receiving messages is NOT handled here:
   it is left to the backend (see the form#chat-form fields:
   conversationId, content, attachment).
   ========================================================= */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const $  = (sel, ctx = document) => ctx.querySelector(sel);
    const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

    /* ---------- Elements ---------- */
    const shell      = $('#chat-shell');
    const list       = $('#conversation-list');
    const noResults  = $('#no-results');
    const searchEl   = $('#chat-search');
    const searchClr  = $('#chat-search-clear');

    const headAvatar   = $('#head-avatar');
    const headPresence = $('#head-presence');
    const headName     = $('#head-name');
    const headUser     = $('#head-username');
    const headStatus   = $('#head-status');
    const headProfile  = $('#head-profile');
    const backBtn      = $('#chat-back');
    const infoBtn      = $('#info-btn');
    const infoBox      = $('#chat-info');

    const messagesBox  = $('#chat-messages');
    const input        = $('#chat-input');
    const conversationField = $('#chat-conversation-id');

    /* ---------- Helpers ---------- */
    const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const isMobile = () => window.matchMedia('(max-width: 767px)').matches;

    function scrollToBottom() {
      messagesBox.style.scrollBehavior = 'auto';
      messagesBox.scrollTop = messagesBox.scrollHeight;     // show the latest message
    }

    /* =========================================================
       1. SELECT A CONVERSATION
       ========================================================= */
    function selectConversation(id, userAction) {
      const btn = $('.conv[data-id="' + id + '"]', list);
      if (!btn) return;

      /* list state */
      $$('.conv', list).forEach(b => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      btn.classList.remove('is-unread');
      const badge = $('.conv-badge', btn);
      badge.textContent = '';
      badge.classList.add('hidden');

      /* header */
      const d = btn.dataset;
      const online = d.status === 'online';
      headAvatar.textContent = d.initials;
      headAvatar.className = 'conv-avatar bg-gradient-to-br ' + d.gradient;
      headPresence.classList.toggle('presence--on', online);
      headName.textContent = d.name;
      headUser.textContent = d.username;
      headStatus.textContent = online ? 'Online' : 'Offline';
      headStatus.classList.toggle('status--on', online);

      /* info popover */
      $('#info-avatar').textContent = d.initials;
      $('#info-avatar').className = 'info-avatar bg-gradient-to-br ' + d.gradient;
      $('#info-name').textContent = d.name;
      $('#info-username').textContent = d.username;
      $('#info-status').textContent = online ? 'Online' : 'Offline';
      $('#info-since').textContent = d.since;
      $('#info-mutual').textContent = d.mutual;
      toggleInfo(false);

      /* messages of the selected conversation */
      $$('.chat-thread', messagesBox).forEach(t => t.classList.toggle('hidden', t.dataset.thread !== id));
      conversationField.value = id;                         // tells the backend which conversation the form targets
      scrollToBottom();

      if (userAction) shell.classList.add('is-chat-open');  // mobile: open the discussion
      if (userAction && !isMobile()) input.focus();
    }

    list.addEventListener('click', (e) => {
      const btn = e.target.closest('.conv');
      if (btn) selectConversation(btn.dataset.id, true);
    });
    backBtn.addEventListener('click', () => shell.classList.remove('is-chat-open'));

    /* =========================================================
       2. SEARCH / FILTER
       ========================================================= */
    function filterConversations() {
      const q = norm(searchEl.value.trim());
      let visible = 0;
      $$('.conv', list).forEach(btn => {
        const haystack = norm([btn.dataset.name, btn.dataset.username, $('.conv-preview', btn).textContent].join(' '));
        const match = !q || haystack.includes(q);
        btn.parentElement.classList.toggle('is-hidden', !match);
        if (match) visible++;
      });
      noResults.classList.toggle('hidden', visible > 0);
      searchClr.classList.toggle('hidden', !q);
    }
    searchEl.addEventListener('input', filterConversations);
    searchClr.addEventListener('click', () => { searchEl.value = ''; filterConversations(); searchEl.focus(); });

    /* =========================================================
       3. HEADER ACTIONS (profile / info)
       ========================================================= */
    function toggleInfo(force) {
      const open = force !== undefined ? force : infoBox.classList.contains('hidden');
      infoBox.classList.toggle('hidden', !open);
      infoBtn.setAttribute('aria-expanded', String(open));
    }
    infoBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleInfo(); });
    document.addEventListener('click', (e) => { if (!e.target.closest('#chat-info')) toggleInfo(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggleInfo(false); });
    /* the real profile URL will replace "#" at integration time */
    headProfile.addEventListener('click', (e) => { if (headProfile.getAttribute('href') === '#') e.preventDefault(); });

    /* ---------- Initial state: first conversation already open ---------- */
    selectConversation($('.conv.is-active', list).dataset.id, false);
  });
})();
