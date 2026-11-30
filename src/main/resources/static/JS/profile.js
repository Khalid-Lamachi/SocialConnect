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

        /* ---------- Current profile data (mock) ---------- */
        const profile = {
            name: $('.pf-name').textContent.trim(),
            username: 'khalid',
            bio: $('.pf-bio').textContent.trim(),
            location: $('[data-bind="location"]').textContent.trim()
        };
        const initialsOf = (name) =>
            name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';

        /* Writes the profile everywhere it is displayed (header, About, posts, comment form) */
        function renderProfile() {
            const values = {
                name: profile.name,
                username: '@' + profile.username,
                bio: profile.bio,
                location: profile.location,
                initials: initialsOf(profile.name)
            };
            $$('[data-bind]').forEach(el => { el.textContent = values[el.dataset.bind]; });
            $('.pf-bio').classList.toggle('hidden', !profile.bio);
        }

        /* =========================================================
           1. TABS (Posts / About / Friends)
           ========================================================= */
        const tabs = $$('.pf-tab');

        function selectTab(tab, focus) {
            tabs.forEach(t => {
                const on = t === tab;
                t.classList.toggle('pf-tab--active', on);
                t.setAttribute('aria-selected', String(on));
                t.tabIndex = on ? 0 : -1;
                $('#tab-' + t.dataset.tab).classList.toggle('hidden', !on);
            });
            closeAllPostMenus();
            if (focus) tab.focus();
        }
        tabs.forEach((tab, i) => {
            tab.addEventListener('click', () => selectTab(tab));
            /* keyboard: ← → Home End */
            tab.addEventListener('keydown', (e) => {
                const map = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
                if (!(e.key in map)) return;
                e.preventDefault();
                selectTab(tabs[(map[e.key] + tabs.length) % tabs.length], true);
            });
        });

        /* =========================================================
           2. POSTS — newest first (sorted by data-posted)
           ========================================================= */
        const postsBox = $('#pf-posts');
        $$('.post-card', postsBox)
            .sort((a, b) => new Date(b.dataset.posted) - new Date(a.dataset.posted))
            .forEach(card => postsBox.appendChild(card));

        const postsCount = $('#pf-posts-count');
        const noPosts = $('#pf-no-posts');

        /* ---------- Like (visual toggle) ---------- */
        $$('.like-btn').forEach(btn => {
            const countEl = btn.querySelector('.like-count');
            let count = parseInt(btn.dataset.count, 10) || 0;
            let liked = btn.classList.contains('liked');
            btn.addEventListener('click', () => {
                liked = !liked;
                count += liked ? 1 : -1;
                btn.classList.toggle('liked', liked);
                const icon = btn.querySelector('.like-icon');
                icon.style.animation = 'none';
                void icon.offsetWidth;            // restart the pop animation
                icon.style.animation = '';
                countEl.textContent = count;
            });
        });

        /* ---------- Comments (open / close + add) ---------- */
        $$('.comment-toggle').forEach(btn => {
            btn.addEventListener('click', () => {
                const section = btn.closest('.post-card').querySelector('.comments-section');
                const opening = section.classList.toggle('hidden') === false;
                btn.setAttribute('aria-expanded', String(opening));
            });
        });
        $$('.comment-form').forEach(form => {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const input = $('.comment-input', form);
                const text = input.value.trim();
                if (!text) return;

                const comment = document.createElement('div');
                comment.className = 'comment';
                comment.innerHTML = `
          <span class="comment-avatar bg-gradient-to-br from-brand to-aqua" data-bind="initials"></span>
          <div class="comment-bubble">
            <p class="comment-name"><span data-bind="name"></span> <span>&middot; now</span></p>
            <p class="comment-text"></p>
          </div>`;
                $('.comment-text', comment).textContent = text;          // textContent => no HTML injection
                form.before(comment);
                renderProfile();                                         // fills the data-bind placeholders

                const counter = $('.comment-count', form.closest('.post-card'));
                counter.textContent = (parseInt(counter.textContent, 10) || 0) + 1;
                input.value = '';
                input.focus();
            });
        });

        /* ---------- Save (visual toggle) ---------- */
        $$('.save-btn').forEach(btn => {
            const label = btn.querySelector('span:last-child');
            btn.addEventListener('click', () => {
                const saved = btn.classList.toggle('saved');
                const icon = btn.querySelector('.save-icon');
                icon.style.animation = 'none';
                void icon.offsetWidth;
                icon.style.animation = '';
                label.textContent = saved ? 'Saved' : 'Save';
            });
        });

        /* ---------- Three-dots menu ---------- */
        function closeAllPostMenus() {
            $$('.post-menu-panel').forEach(p => p.classList.add('hidden'));
            $$('.post-menu-btn').forEach(b => b.setAttribute('aria-expanded', 'false'));
        }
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

        /* ---------- Edit a post (inline) ---------- */
        function startEdit(card) {
            if ($('.edit-box', card)) return;
            const textEl = $('.post-text', card);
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
                    const nameLine = $('.post-header p.text-sm', card);
                    if (!$('.edited-tag', nameLine)) {
                        const tag = document.createElement('span');
                        tag.className = 'edited-tag';
                        tag.textContent = '(modifié)';
                        nameLine.appendChild(tag);
                    }
                    toast('Post modifié');
                }
                close();
            });
        }

        /* ---------- Delete a post (confirmation modal) ---------- */
        const deleteModal = $('#delete-modal');
        let cardToDelete = null;
        function openDeleteModal(card) {
            cardToDelete = card;
            deleteModal.classList.remove('hidden');
            $('#delete-cancel').focus();
        }
        function closeDeleteModal() {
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
            setTimeout(() => {
                card.remove();
                postsCount.textContent = Math.max(0, (parseInt(postsCount.textContent, 10) || 0) - 1);
                noPosts.classList.toggle('hidden', $$('.post-card', postsBox).length > 0);
                toast('Post supprimé');
            }, 280);
        });

        $$('.post-menu-item').forEach(item => {
            item.addEventListener('click', () => {
                const card = item.closest('.post-card');
                closeAllPostMenus();
                if (item.dataset.action === 'edit') startEdit(card);
                if (item.dataset.action === 'delete') openDeleteModal(card);
            });
        });

        /* =========================================================
           3. EDIT PROFILE (modal)
           ========================================================= */
        const modal    = $('#edit-profile-modal');
        const form     = $('#edit-profile-form');
        const fName    = $('#ep-name');
        const fUser    = $('#ep-username');
        const fBio     = $('#ep-bio');
        const fLoc     = $('#ep-location');
        const bioCount = $('#ep-bio-count');

        const showError = (field, msg) => {
            field.classList.toggle('is-invalid', !!msg);
            $('[data-error-for="' + field.name + '"]').textContent = msg || '';
        };
        const updateBioCount = () => { bioCount.textContent = fBio.value.length + '/160'; };

        function openProfileModal() {
            fName.value = profile.name;
            fUser.value = profile.username;
            fBio.value  = profile.bio;
            fLoc.value  = profile.location;
            showError(fName, ''); showError(fUser, '');
            updateBioCount();
            modal.classList.remove('hidden');
            fName.focus();
        }
        function closeProfileModal() { modal.classList.add('hidden'); }

        $('#edit-profile-btn').addEventListener('click', openProfileModal);
        $('#edit-profile-cancel').addEventListener('click', closeProfileModal);
        modal.addEventListener('click', (e) => { if (e.target === modal) closeProfileModal(); });
        fBio.addEventListener('input', updateBioCount);

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = fName.value.trim().replace(/\s+/g, ' ');
            const username = fUser.value.trim().replace(/^@+/, '').toLowerCase();
            let valid = true;

            if (name.length < 2) { showError(fName, 'Please enter your full name (2 characters minimum).'); valid = false; }
            else showError(fName, '');

            if (!/^[a-z0-9._]{3,20}$/.test(username)) {
                showError(fUser, '3–20 characters: letters, numbers, dot or underscore.'); valid = false;
            } else showError(fUser, '');

            if (!valid) return;

            profile.name = name;
            profile.username = username;
            profile.bio = fBio.value.trim();
            profile.location = fLoc.value.trim();
            renderProfile();
            closeProfileModal();
            toast('Profile updated');
        });

        /* Escape closes whatever is open */
        document.addEventListener('keydown', (e) => {
            if (e.key !== 'Escape') return;
            closeAllPostMenus();
            closeDeleteModal();
            closeProfileModal();
        });

        renderProfile();
    });
})();
