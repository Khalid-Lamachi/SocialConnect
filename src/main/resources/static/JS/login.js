var forms = { signin: document.getElementById('signin'), signup: document.getElementById('signup') };

function show() {
    var view = location.hash === '#signup' ? 'signup' : 'signin';
    forms.signin.hidden = view !== 'signin';
    forms.signup.hidden = view !== 'signup';
    document.title = view === 'signup' ? 'Sign up' : 'Sign in';
    var first = forms[view].querySelector('input');
    if (first && document.readyState === 'complete') first.focus();
}
window.addEventListener('hashchange', show);
window.addEventListener('load', show);
show();

function setMsg(form, text, ok) {
    var el = form.querySelector('.uiv-auth-msg');
    el.textContent = text;
    el.className = 'uiv-auth-msg' + (ok ? ' ok' : '');
}

forms.signup.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target;
    if (!f.name.value || !f.email.value || !f.password.value) return setMsg(f, 'Fill in every field.');
    if (f.password.value.length < 8) return setMsg(f, 'Use at least 8 characters for the password.');
    if (f.password.value !== f.confirm.value) return setMsg(f, 'The passwords don’t match.');
    setMsg(f, 'Account created (demo, nothing was sent).', true);
});
