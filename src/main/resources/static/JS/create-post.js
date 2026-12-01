/* =========================================================
   SocialConnect — create-post.js
   Frontend-only behaviour of the "Create Post" page:
   character counter, image selection / preview / removal,
   live post preview.
   Nothing is sent or saved (no API, no storage).
   ========================================================= */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const $ = (sel, ctx = document) => ctx.querySelector(sel);

    /* ---------- Settings ---------- */
    const MAX_CHARS = 280;                       // visual limit of the text
    const WARN_AT   = Math.floor(MAX_CHARS * 0.9);
    const MAX_BYTES = 5 * 1024 * 1024;           // 5 MB

    /* ---------- Elements ---------- */
    const form        = $('#create-post-form');
    const textArea    = $('#post-text');
    const counterRow  = $('.cp-counter-row');
    const charCount   = $('#char-count');
    const charBar     = $('#char-bar');

    const fileInput   = $('#image-input');
    const dropzone    = $('#dropzone');
    const chooseBtn   = $('#choose-image');
    const imageBox    = $('#image-preview');
    const imageImg    = $('#image-preview-img');
    const imageName   = $('#image-name');
    const imageSize   = $('#image-size');
    const removeBtn   = $('#remove-image');
    const imageError  = $('#image-error');

    const postBtn     = $('#post-btn');
    const postLabel   = $('#post-btn-label');
    const cancelBtn   = $('#cancel-btn');

    const previewText = $('#preview-text');
    const previewImgBox = $('#preview-image');
    const previewImg  = $('#preview-image-img');
    const toastEl     = $('#toast');

    const PLACEHOLDER = 'Your post will appear here…';

    let imageUrl = null;                         // current object URL (to revoke later)

    /* ---------- Toast ---------- */
    let toastTimer;
    function toast(msg) {
      toastEl.textContent = msg;
      toastEl.classList.remove('hidden');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2600);
    }

    /* =========================================================
       1. TEXT + CHARACTER COUNTER
       ========================================================= */
    function updateCounter() {
      const len = textArea.value.length;
      charCount.textContent = len + ' / ' + MAX_CHARS;
      charBar.style.width = Math.min(100, (len / MAX_CHARS) * 100) + '%';
      counterRow.classList.toggle('is-warn', len >= WARN_AT && len < MAX_CHARS);
      counterRow.classList.toggle('is-limit', len >= MAX_CHARS);
    }

    /* =========================================================
       2. IMAGE: select / drag & drop / preview / remove
       ========================================================= */
    const showError = (msg) => { imageError.textContent = msg || ''; };

    function formatSize(bytes) {
      if (bytes < 1024 * 1024) return Math.max(1, Math.round(bytes / 1024)) + ' KB';
      return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    }

    function setImage(file) {
      showError('');
      if (!file) return;
      if (!file.type.startsWith('image/')) { showError('Please choose an image file (PNG, JPG, GIF or WebP).'); return; }
      if (file.size > MAX_BYTES)           { showError('This image is too large. The maximum size is 5 MB.'); return; }

      if (imageUrl) URL.revokeObjectURL(imageUrl);
      imageUrl = URL.createObjectURL(file);

      imageImg.src = imageUrl;
      imageName.textContent = file.name;
      imageSize.textContent = formatSize(file.size);
      dropzone.classList.add('hidden');
      imageBox.classList.remove('hidden');
      updatePreview();
    }

    function removeImage() {
      if (imageUrl) { URL.revokeObjectURL(imageUrl); imageUrl = null; }
      fileInput.value = '';                       // allows choosing the same file again
      imageImg.removeAttribute('src');
      imageBox.classList.add('hidden');
      dropzone.classList.remove('hidden');
      showError('');
      updatePreview();
    }

    chooseBtn.addEventListener('click', (e) => { e.stopPropagation(); fileInput.click(); });
    dropzone.addEventListener('click', () => fileInput.click());
    dropzone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); }
    });
    fileInput.addEventListener('change', () => setImage(fileInput.files[0]));
    removeBtn.addEventListener('click', removeImage);

    ['dragenter', 'dragover'].forEach(evt =>
      dropzone.addEventListener(evt, (e) => { e.preventDefault(); dropzone.classList.add('is-dragover'); }));
    ['dragleave', 'drop'].forEach(evt =>
      dropzone.addEventListener(evt, (e) => { e.preventDefault(); dropzone.classList.remove('is-dragover'); }));
    dropzone.addEventListener('drop', (e) => {
      const file = e.dataTransfer && e.dataTransfer.files[0];
      if (!file) return;
      try { fileInput.files = e.dataTransfer.files; } catch (_) { /* not supported: preview still works */ }
      setImage(file);
    });

    /* =========================================================
       3. LIVE POST PREVIEW + POST BUTTON STATE
       ========================================================= */
    function updatePreview() {
      const text = textArea.value.trim();

      previewText.textContent = text || PLACEHOLDER;     // textContent => no HTML injection
      previewText.classList.toggle('cp-preview-text--empty', !text);

      const hasImage = !!imageUrl;
      previewImgBox.classList.toggle('hidden', !hasImage);
      if (hasImage) previewImg.src = imageUrl; else previewImg.removeAttribute('src');

      postBtn.disabled = !(text || hasImage);
    }

    textArea.addEventListener('input', () => { updateCounter(); updatePreview(); });

    /* =========================================================
       4. ACTIONS (Cancel / Post) — simulated, nothing is saved
       ========================================================= */
    function resetForm() {
      form.reset();                                // clears the text
      removeImage();
      updateCounter();
      updatePreview();
    }

    cancelBtn.addEventListener('click', () => {
      const hadContent = textArea.value.trim() || imageUrl;
      resetForm();
      if (hadContent) toast('Draft discarded');
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();                          // no real submission
      if (postBtn.disabled) return;

      postBtn.disabled = true;
      postBtn.classList.add('is-loading');
      postLabel.textContent = 'Posting…';

      setTimeout(() => {                           // fake network delay
        postBtn.classList.remove('is-loading');
        postLabel.textContent = 'Post';
        resetForm();
        toast('Post published (demo — nothing was saved)');
      }, 800);
    });

    /* ---------- Initial state ---------- */
    updateCounter();
    updatePreview();
  });
})();
