(function () {
    'use strict';

    document.addEventListener('DOMContentLoaded', function () {
        const $  = (sel, ctx = document) => ctx.querySelector(sel);
        const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

        /* ---------- Toast (small message at the bottom of the screen) ---------- */
        const toastEl = $('#toast');
        let toastTimer;
        function toast(msg) {
            toastEl.textContent = msg;
            toastEl.classList.remove('hidden');
            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2200);
        }

        /* ---------- Close every open post menu ---------- */
        const closeAllPostMenus = () => {
            $$('.post-menu-panel').forEach(p => p.classList.add('hidden'));
            $$('.post-menu-btn').forEach(b => b.setAttribute('aria-expanded', 'false'));
        };
        /* the navbar (layout.js) asks pages to close their popups when it opens one */
        document.addEventListener('layout:popup-open', closeAllPostMenus);

        /* =========================================================
           2. LIKE BUTTONS (visual toggle only)
           Reads the initial state from data-count, updates count.
           ========================================================= */
        $$('.like-btn').forEach(btn => {
            const countEl = btn.querySelector('.like-count');
            let count = parseInt(btn.dataset.count, 10) || 0;
            let liked = btn.classList.contains('liked');

            const render = () => { countEl.textContent = count; };

            btn.addEventListener('click', () => {
                liked = !liked;
                count += liked ? 1 : -1;
                btn.classList.toggle('liked', liked);
                // restart the pop animation
                const icon = btn.querySelector('.like-icon');
                icon.style.animation = 'none';
                void icon.offsetWidth; // reflow
                icon.style.animation = '';
                render();
            });

            render();
        });

        /* =========================================================
           3. FOLLOW BUTTONS (visual toggle only)
           ========================================================= */
        $$('.follow-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const following = btn.classList.toggle('is-following');
                btn.classList.toggle('follow-btn--outline', following);
                btn.textContent = following ? 'Followed' : 'Follow';
            });
        });

        /* =========================================================
           4. COMMENT SECTIONS (toggle open / close)
           ========================================================= */
        $$('.comment-toggle').forEach(btn => {
            btn.addEventListener('click', () => {
                const section = btn.closest('.post-card').querySelector('.comments-section');
                const opening = section.classList.toggle('hidden') === false;
                btn.setAttribute('aria-expanded', String(opening));
            });
        });

        /* Post a new comment (visual only, added above the input) */
        $$('.comment-form').forEach(form => {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const input = form.querySelector('.comment-input');
                const text = input.value.trim();
                if (!text) return;

                const comment = document.createElement('div');
                comment.className = 'comment';
                comment.innerHTML = `
          <span class="comment-avatar bg-gradient-to-br from-brand to-aqua">K</span>
          <div class="comment-bubble">
            <p class="comment-name">Khalid Mansouri <span>&middot; now</span></p>
            <p class="comment-text"></p>
          </div>`;
                /* textContent => no HTML injection */
                comment.querySelector('.comment-text').textContent = text;

                form.before(comment);
                input.value = '';
                input.focus();
            });
        });

        /* =========================================================
           5. SAVE BUTTONS (visual toggle only)
           ========================================================= */
        $$('.save-btn').forEach(btn => {
            const label = btn.querySelector('span:last-child');
            btn.addEventListener('click', () => {
                const saved = btn.classList.toggle('saved');
                const icon = btn.querySelector('.save-icon');
                /* restart the pop animation */
                icon.style.animation = 'none';
                void icon.offsetWidth; // reflow
                icon.style.animation = '';
                label.textContent = saved ? 'Saved' : 'Save';
            });
        });

        /* =========================================================
           6. POST MENU (Modifier / Supprimer)
           ========================================================= */
        $$('.post-menu-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const panel = btn.parentElement.querySelector('.post-menu-panel');
                const willOpen = panel.classList.contains('hidden');
                closeAllPostMenus();
                if (willOpen) {
                    panel.classList.remove('hidden');
                    btn.setAttribute('aria-expanded', 'true');
                }
            });
        });
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.post-menu')) closeAllPostMenus();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') { closeAllPostMenus(); closeDeleteModal(); }
        });

        /* ---------- Edit post (inline, visual only) ---------- */
        function startEdit(card) {
            if (card.querySelector('.edit-box')) return;
            const textEl = $('.post-text', card);
            if (!textEl) return;

            const original = textEl.textContent.trim().replace(/\s+/g, ' ');
            const box = document.createElement('div');
            box.className = 'edit-box';
            box.innerHTML = `
        <textarea class="edit-textarea" aria-label="Modifier le post"></textarea>
        <div class="edit-actions">
          <button type="button" class="edit-btn edit-btn--ghost">Annuler</button>
          <button type="button" class="edit-btn edit-btn--primary">Enregistrer</button>
        </div>`;
            const ta = $('textarea', box);
            ta.value = original;

            textEl.classList.add('hidden');
            textEl.after(box);
            ta.focus();
            ta.setSelectionRange(ta.value.length, ta.value.length);

            const close = () => { box.remove(); textEl.classList.remove('hidden'); };
            $('.edit-btn--ghost', box).addEventListener('click', close);
            $('.edit-btn--primary', box).addEventListener('click', () => {
                const val = ta.value.trim();
                if (!val) { ta.focus(); return; }
                if (val !== original) {
                    textEl.textContent = val;
                    const name = $('.post-header p.text-sm', card);
                    if (name && !$('.edited-tag', name)) {
                        const tag = document.createElement('span');
                        tag.className = 'edited-tag';
                        tag.textContent = '(modifié)';
                        name.appendChild(tag);
                    }
                    toast('Post modifié');
                }
                close();
            });
        }

        /* ---------- Delete post (confirm modal) ---------- */
        const deleteModal = $('#delete-modal');
        let cardToDelete = null;

        function openDeleteModal(card) {
            cardToDelete = card;
            deleteModal.classList.remove('hidden');
            $('#delete-cancel').focus();
        }
        function closeDeleteModal() {
            if (!deleteModal) return;
            deleteModal.classList.add('hidden');
            cardToDelete = null;
        }
        $('#delete-cancel').addEventListener('click', closeDeleteModal);
        deleteModal.addEventListener('click', (e) => { if (e.target === deleteModal) closeDeleteModal(); });
        $('#delete-confirm').addEventListener('click', () => {
            const card = cardToDelete;
            closeDeleteModal();
            if (!card) return;
            card.classList.add('is-removing');
            setTimeout(() => { card.remove(); toast('Post supprimé'); }, 280);
        });

        /* ---------- Menu actions ---------- */
        $$('.post-menu-item').forEach(item => {
            item.addEventListener('click', () => {
                const card = item.closest('.post-card');
                closeAllPostMenus();
                if (item.dataset.action === 'edit') startEdit(card);
                if (item.dataset.action === 'delete') openDeleteModal(card);
            });
        });

        /* =========================================================
           7. FRIEND REQUESTS (visual toggle only)
           Click once to send, click again to cancel.
           ========================================================= */
        const requestCounter = $('#request-counter');
        function updateRequestCounter() {
            const n = $$('.friend-add-btn.is-sent').length;
            requestCounter.textContent = n + (n > 1 ? ' en attente' : ' en attente');
            requestCounter.classList.toggle('hidden', n === 0);
        }
        $$('.friend-add-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const sent = btn.classList.toggle('is-sent');
                const name = btn.dataset.name;
                btn.title = sent ? 'Annuler la demande' : 'Ajouter';
                btn.setAttribute('aria-label', (sent ? 'Annuler la demande à ' : 'Envoyer une demande d\'ami à ') + name);
                toast(sent ? 'Demande en attente pour ' + name : 'Demande annulée');
                updateRequestCounter();
            });
        });

        /* =========================================================
           9. FEED TABS — Friends / Discover
           ========================================================= */
        const feedTabs = $$('.feed-tab');
        feedTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                feedTabs.forEach(t => {
                    const on = t === tab;
                    t.classList.toggle('feed-tab--active', on);
                    t.setAttribute('aria-selected', String(on));
                    $('#feed-' + t.dataset.feed).classList.toggle('hidden', !on);
                });
                closeAllPostMenus();
            });
        });

        /* =========================================================
           11. RECEIVED INVITATIONS (accept / decline, visual only)
           Updates the card counter and the menu badges.
           ========================================================= */
        const invitesList    = $('#invites-list');
        const invitesCounter = $('#invites-counter');
        const invitesEmpty   = $('#invites-empty');

        function updateInvites() {
            const n = $$('.invite-row', invitesList).length;
            invitesCounter.textContent = n;
            invitesCounter.classList.toggle('hidden', n === 0);
            invitesEmpty.classList.toggle('hidden', n !== 0);
            $$('.invites-badge').forEach(b => { b.textContent = n; b.classList.toggle('hidden', n === 0); });
        }

        function removeInvite(row, delay = 0) {
            setTimeout(() => {
                row.classList.add('is-leaving');
                setTimeout(() => { row.remove(); updateInvites(); }, 280);
            }, delay);
        }

        $$('[data-invite]', invitesList).forEach(btn => {
            btn.addEventListener('click', () => {
                const row  = btn.closest('.invite-row');
                const name = row.dataset.name;
                if (btn.dataset.invite === 'accept') {
                    $('.invite-actions', row).innerHTML = '<span class="invite-result">Amis ✓</span>';
                    toast('Vous êtes maintenant ami avec ' + name);
                    removeInvite(row, 900);
                } else {
                    toast('Invitation refusée');
                    removeInvite(row);
                }
            });
        });
        updateInvites();
    });
})();
