/* =========================================================
   Orbit Auth — script.js
   Form switching, validation, password toggle, simulated
   submission. Vanilla JS only.
   ========================================================= */

'use strict';

/* ---------------- Config ---------------- */
const EMAIL_RE  = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_PASSWORD = 8;
const FAKE_LATENCY = 1400; // ms, simulated network delay

/* ---------------- Element helpers ---------------- */
const $  = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* =========================================================
   1. LOGIN / REGISTER PANEL SWITCHING
   ========================================================= */
const panels = {
  login:    $('#login-panel'),
  register: $('#register-panel')
};

let currentPanel = 'login';
let switching = false;

function switchPanel(target) {
  if (switching || target === currentPanel) return;
  switching = true;

  const out = panels[currentPanel];
  const inn = panels[target];
  const reverse = target === 'login'; // slide direction depends on direction

  out.classList.remove('anim-in', 'reverse');
  out.classList.add('anim-out');

  const swap = () => {
    out.classList.add('hidden-panel');
    out.classList.remove('anim-out');
    inn.classList.remove('hidden-panel');
    inn.classList.add('anim-in');
    if (reverse) inn.classList.add('reverse');
    currentPanel = target;
    switching = false;
    // focus first input for keyboard users
    const first = inn.querySelector('input');
    if (first) first.focus({ preventScroll: true });
  };

  out.addEventListener('animationend', swap, { once: true });
  // fallback if animationend never fires (reduced motion etc.)
  setTimeout(() => { if (switching) swap(); }, 350);
}

$$('.switch-btn').forEach(btn => {
  btn.addEventListener('click', () => switchPanel(btn.dataset.switch));
});

/* =========================================================
   2. SHOW / HIDE PASSWORD
   ========================================================= */
$$('.toggle-password').forEach(btn => {
  btn.addEventListener('click', () => {
    const input = document.getElementById(btn.dataset.target);
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.querySelector('.eye-open').classList.toggle('hidden', show);
    btn.querySelector('.eye-closed').classList.toggle('hidden', !show);
    btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    input.focus({ preventScroll: true });
  });
});

/* =========================================================
   3. FIELD VALIDATION HELPERS
   ========================================================= */
function setError(input, message) {
  const msg = document.querySelector(`[data-error-for="${input.id}"]`);
  if (message) {
    input.classList.add('is-invalid');
    input.classList.remove('is-valid');
    input.setAttribute('aria-invalid', 'true');
    if (msg) { msg.textContent = message; msg.classList.add('visible'); }
  } else {
    input.classList.remove('is-invalid');
    input.removeAttribute('aria-invalid');
    if (msg) { msg.classList.remove('visible'); msg.textContent = ''; }
  }
}

function markValid(input) {
  input.classList.remove('is-invalid');
  input.classList.add('is-valid');
  const msg = document.querySelector(`[data-error-for="${input.id}"]`);
  if (msg) { msg.classList.remove('visible'); msg.textContent = ''; }
}

const validators = {
  required:  (v) => v.trim().length > 0 || 'This field is required.',
  email:     (v) => EMAIL_RE.test(v.trim()) || 'Please enter a valid email address.',
  minLength: (v) => v.length >= MIN_PASSWORD || `Password must be at least ${MIN_PASSWORD} characters.`,
  username:  (v) => /^[a-zA-Z0-9_.-]{3,20}$/.test(v.trim()) || '3–20 characters: letters, numbers, _ . - only.'
};

function validateField(input, rules) {
  const value = input.type === 'checkbox' ? input.checked : input.value;
  for (const rule of rules) {
    const result = rule(value);
    if (result !== true) { setError(input, result); return false; }
  }
  if (input.type === 'checkbox') setError(input, '');
  else markValid(input);
  return true;
}

/* live re-validation once a field has been marked */
function attachLiveValidation(input, rules) {
  const evt = input.type === 'checkbox' || input.type === 'select-one' ? 'change' : 'input';
  input.addEventListener(evt, () => {
    if (input.classList.contains('is-invalid') || input.classList.contains('is-valid')) {
      validateField(input, rules);
    }
  });
}

/* =========================================================
   4. LOGIN FORM
   ========================================================= */
const loginForm     = $('#login-form');
const loginEmail    = $('#login-email');
const loginPassword = $('#login-password');
const loginSubmit   = $('#login-submit');

const loginRules = {
  [loginEmail.id]:    [validators.required, validators.email],
  [loginPassword.id]: [validators.required]
};

attachLiveValidation(loginEmail, loginRules[loginEmail.id]);
attachLiveValidation(loginPassword, loginRules[loginPassword.id]);

loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const ok = [
    validateField(loginEmail, loginRules[loginEmail.id]),
    validateField(loginPassword, loginRules[loginPassword.id])
  ].every(Boolean);

  if (!ok) {
    const firstInvalid = loginForm.querySelector('.is-invalid');
    if (firstInvalid) firstInvalid.focus();
    return;
  }
  simulateSubmit(loginSubmit, () => {
    showSuccess('Welcome back!', `Signed in as ${loginEmail.value.trim()}. (Simulated — no backend connected.)`);
  });
});

/* =========================================================
   5. REGISTER FORM
   ========================================================= */
const registerForm  = $('#register-form');
const regName       = $('#reg-name');
const regUsername   = $('#reg-username');
const regEmail      = $('#reg-email');
const regPassword   = $('#reg-password');
const regConfirm    = $('#reg-confirm');
const regTerms      = $('#reg-terms');
const registerSubmit = $('#register-submit');

const registerRules = {
  [regName.id]:     [validators.required],
  [regUsername.id]: [validators.required, validators.username],
  [regEmail.id]:    [validators.required, validators.email],
  [regPassword.id]: [validators.required, validators.minLength],
  [regConfirm.id]:  [validators.required, (v) => v === regPassword.value || 'Passwords do not match.'],
  [regTerms.id]:    [(checked) => checked || 'You must accept the Terms of Service.']
};

attachLiveValidation(regName, registerRules[regName.id]);
attachLiveValidation(regUsername, registerRules[regUsername.id]);
attachLiveValidation(regEmail, registerRules[regEmail.id]);
attachLiveValidation(regPassword, registerRules[regPassword.id]);
attachLiveValidation(regConfirm, registerRules[regConfirm.id]);
attachLiveValidation(regTerms, registerRules[regTerms.id]);

registerForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const ok = [
    validateField(regName, registerRules[regName.id]),
    validateField(regUsername, registerRules[regUsername.id]),
    validateField(regEmail, registerRules[regEmail.id]),
    validateField(regPassword, registerRules[regPassword.id]),
    validateField(regConfirm, registerRules[regConfirm.id]),
    validateField(regTerms, registerRules[regTerms.id])
  ].every(Boolean);

  if (!ok) {
    const firstInvalid = registerForm.querySelector('.is-invalid');
    if (firstInvalid) firstInvalid.focus();
    return;
  }
  simulateSubmit(registerSubmit, () => {
    showSuccess('Account created!', `Welcome to Orbit, ${regName.value.trim().split(' ')[0]}. (Simulated — no backend connected.)`);
  });
});

/* =========================================================
   6. PASSWORD STRENGTH METER
   ========================================================= */
const strengthMeter = $('#strength-meter');
const strengthBars  = $$('.strength-bar');
const strengthText  = $('#strength-text');

function scorePassword(pw) {
  let score = 0;
  if (pw.length >= MIN_PASSWORD) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score++;
  return pw.length ? score : 0;
}

regPassword.addEventListener('input', () => {
  const score = scorePassword(regPassword.value);
  strengthMeter.classList.toggle('hidden', regPassword.value.length === 0);
  strengthBars.forEach((bar, i) => {
    bar.className = 'strength-bar' + (i < score ? ` s${score}` : '');
  });
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  strengthText.textContent = labels[score] ? `Password strength: ${labels[score]}` : '';
  strengthText.style.color = score <= 1 ? '#d97706' : score === 2 ? '#b45309' : '#059669';
});

/* =========================================================
   7. SIMULATED SUBMISSION + SUCCESS OVERLAY
   ========================================================= */
function simulateSubmit(button, onDone) {
  const spinner = button.querySelector('.btn-spinner');
  const label   = button.querySelector('.btn-label');

  button.disabled = true;
  spinner.classList.remove('hidden');
  label.textContent = label.textContent.replace(/\.\.\.$/, '') + '…';

  setTimeout(() => {
    button.disabled = false;
    spinner.classList.add('hidden');
    label.textContent = label.textContent.replace(/…$/, '');
    onDone();
  }, FAKE_LATENCY);
}

const successOverlay = $('#success-overlay');
const successTitle   = $('#success-title');
const successText    = $('#success-text');

function showSuccess(title, text) {
  successTitle.textContent = title;
  successText.textContent = text;
  successOverlay.classList.add('visible');

  setTimeout(() => {
    successOverlay.classList.remove('visible');
    // reset forms after the overlay hides
    if (currentPanel === 'login') loginForm.reset();
    else registerForm.reset();
    $$('.is-valid').forEach(el => el.classList.remove('is-valid'));
    strengthMeter.classList.add('hidden');
  }, 3200);
}

/* =========================================================
   8. ACCESSIBILITY EXTRAS
   ========================================================= */

/* Escape key closes the success overlay early */
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && successOverlay.classList.contains('visible')) {
    successOverlay.classList.remove('visible');
  }
});

/* prevent fake anchor links from jumping to top */
$$('a[href="#"]').forEach(a => a.addEventListener('click', e => e.preventDefault()));