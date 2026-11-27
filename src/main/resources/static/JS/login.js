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

