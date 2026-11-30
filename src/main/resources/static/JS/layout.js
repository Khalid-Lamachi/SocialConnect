(function () {
    'use strict';

    document.addEventListener('DOMContentLoaded', function () {
        const $  = (sel, ctx = document) => ctx.querySelector(sel);
        const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

        /* =========================================================
           1. PROFILE DROPDOWN (navbar)
           ========================================================= */
        const menuBtn      = $('#profile-menu-btn');
        const dropdown     = $('#profile-dropdown');
        const chevron      = $('#menu-chevron');

        function toggleDropdown(force) {
            const willOpen = force !== undefined ? force : dropdown.classList.contains('hidden');
            dropdown.classList.toggle('hidden', !willOpen);
            if (chevron) chevron.style.transform = willOpen ? 'rotate(180deg)' : '';
        }

        if (menuBtn) {
            menuBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                toggleDropdown();
            });
        }

        /* close on outside click / Escape */
        document.addEventListener('click', (e) => {
            if (!dropdown.classList.contains('hidden') && !e.target.closest('#profile-menu')) {
                toggleDropdown(false);
            }
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') toggleDropdown(false);
        });

        /* =========================================================
           4. DEAD-LINK PREVENTION (mockup only)
           Keep anchors from jumping to top while browsing the mockup.
           ========================================================= */
        $$('a[href="#"]').forEach(a => a.addEventListener('click', e => e.preventDefault()));

        /* =========================================================
           DRAWER (mobile menu) — copy of the left sidebar.
           The active link comes from Thymeleaf (activePage), so each
           menu link loads its own page.
           ========================================================= */
        const drawerEl  = $('#drawer');
        const leftAside = $('.left-aside');
        if (drawerEl && leftAside) $('#drawer-content').innerHTML = leftAside.innerHTML;

        function openDrawer() {
            drawerEl.classList.add('open');
            drawerEl.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
        }
        function closeDrawer() {
            drawerEl.classList.remove('open');
            drawerEl.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        }
        $('#drawer-open').addEventListener('click', openDrawer);
        $('#drawer-close').addEventListener('click', closeDrawer);
        $('#drawer-backdrop').addEventListener('click', closeDrawer);
        window.addEventListener('resize', () => { if (window.innerWidth >= 1024) closeDrawer(); });

        /* =========================================================
           10. NOTIFICATIONS PANEL (5 notifications, visual only)
           ========================================================= */
        const notifBtn   = $('#notif-btn');
        const notifPanel = $('#notif-panel');
        const notifDot   = $('#notif-dot');
        const notifCount = $('#notif-count');

        function toggleNotif(force) {
            const willOpen = force !== undefined ? force : notifPanel.classList.contains('hidden');
            notifPanel.classList.toggle('hidden', !willOpen);
            notifBtn.setAttribute('aria-expanded', String(willOpen));
            if (willOpen) {
                toggleDropdown(false);
                /* let the current page close its own popups (e.g. post menus) */
                document.dispatchEvent(new CustomEvent('layout:popup-open'));
            }
        }
        function updateNotifState() {
            const n = $$('.notif-item--unread', notifPanel).length;
            notifCount.textContent = n + ' new';
            notifCount.classList.toggle('hidden', n === 0);
            notifDot.classList.toggle('hidden', n === 0);
        }

        notifBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleNotif(); });
        menuBtn.addEventListener('click', () => toggleNotif(false));   // opening the profile menu closes notifications
        document.addEventListener('click', (e) => {
            if (!e.target.closest('#notif-menu')) toggleNotif(false);
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') { toggleNotif(false); closeDrawer(); }
        });

        $('#notif-mark-all').addEventListener('click', () => {
            $$('.notif-item--unread', notifPanel).forEach(i => i.classList.remove('notif-item--unread'));
            updateNotifState();
        });
        $$('.notif-item', notifPanel).forEach(item => {
            item.addEventListener('click', () => {
                item.classList.remove('notif-item--unread');
                updateNotifState();
            });
        });
        $$('[data-notif-action]', notifPanel).forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const accepted = btn.dataset.notifAction === 'accept';
                const box = btn.closest('.notif-actions');
                const res = document.createElement('p');
                res.className = 'notif-result';
                res.textContent = accepted ? 'Friend request accepted' : 'Friend request declined';
                const item = btn.closest('.notif-item');
                box.replaceWith(res);
                item.classList.remove('notif-item--unread');
                updateNotifState();
            });
        });
        $$('.notif-footer', notifPanel).forEach(a => a.addEventListener('click', e => e.preventDefault()));
        updateNotifState();
    });
})();
