/* Staff sign-in for the Rahat portal.
   This is a browser-side gate for a static website (GitHub Pages has no server). The password is never stored in the code;
   only a salted PBKDF2 hash of "id:password" is. It keeps casual visitors out, but it is not a replacement for server security. */
(function () {
  'use strict';
  var CFG = { salt: '890eb5146f294d16d831f327313f0af9', iterations: 100000, hash: '81b1aa62fbb34e99463695dd4badb89f83e96c2cd3e985276485ee1d15427bc7' };
  var SKEY = 'rahatAuthV1', LKEY = 'rahatLockV1', MAX_TRIES = 5, LOCK_SECONDS = 60, SESSION_MINUTES = 60;
  function $(s) { return document.querySelector(s); }
  var loaded = false;

  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function derive(id, pw) {
    var enc = new TextEncoder();
    return crypto.subtle.importKey('raw', enc.encode(id.toLowerCase() + ':' + pw), 'PBKDF2', false, ['deriveBits'])
      .then(function (k) { return crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(CFG.salt), iterations: CFG.iterations, hash: 'SHA-256' }, k, 256); })
      .then(hex);
  }
  function sessionOk() {
    try { var s = JSON.parse(sessionStorage.getItem(SKEY) || 'null'); return !!(s && s.exp > Date.now()); } catch (e) { return false; }
  }
  function startSession() { try { sessionStorage.setItem(SKEY, JSON.stringify({ exp: Date.now() + SESSION_MINUTES * 60000 })); } catch (e) { /* ignore */ } }
  function lockState() { try { return JSON.parse(localStorage.getItem(LKEY) || '{"n":0,"until":0}'); } catch (e) { return { n: 0, until: 0 }; } }
  function setLock(s) { try { localStorage.setItem(LKEY, JSON.stringify(s)); } catch (e) { /* ignore */ } }

  function openPortal() {
    $('#loginGate').hidden = true; $('#portalApp').hidden = false;
    if (!loaded) { loaded = true; var s = document.createElement('script'); s.src = 'portal.js'; document.body.appendChild(s); }
  }

  var form = $('#loginForm'), msg = $('#loginMsg'), btn = $('#loginBtn'), timer = null;
  function say(text, ok) { msg.className = 'msg ' + (ok ? 'ok' : 'bad'); msg.textContent = text; }
  function tick() {
    var left = Math.ceil((lockState().until - Date.now()) / 1000);
    if (left > 0) { btn.disabled = true; say('Too many attempts. Try again in ' + left + ' seconds.', false); }
    else { btn.disabled = false; clearInterval(timer); timer = null; if (/Too many/.test(msg.textContent)) say('', true); }
  }
  function checkLock() { if (lockState().until > Date.now() && !timer) { tick(); timer = setInterval(tick, 500); } }

  if (sessionOk()) { openPortal(); }
  checkLock();

  var pw = $('#loginPw'), show = $('#showPw');
  show.addEventListener('click', function () { var t = pw.type === 'password'; pw.type = t ? 'text' : 'password'; show.textContent = t ? 'Hide' : 'Show'; });
  $('#signOut').addEventListener('click', function () { try { sessionStorage.removeItem(SKEY); } catch (e) { /* ignore */ } location.reload(); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (lockState().until > Date.now()) { checkLock(); return; }
    var id = $('#loginId').value.trim(), p = pw.value;
    if (!id || !p) { say('Enter your ID and password.', false); return; }
    if (!(window.crypto && crypto.subtle)) { say('Sign-in needs a secure page (https). Open the published site, not a local file.', false); return; }
    btn.disabled = true; say('Checking...', true);
    derive(id, p).then(function (h) {
      if (h === CFG.hash) {
        setLock({ n: 0, until: 0 }); startSession(); pw.value = ''; openPortal();
      } else {
        var s = lockState(); s.n = (s.n || 0) + 1;
        if (s.n >= MAX_TRIES) { s = { n: 0, until: Date.now() + LOCK_SECONDS * 1000 }; setLock(s); btn.disabled = false; checkLock(); }
        else { setLock(s); btn.disabled = false; say('Incorrect ID or password. ' + (MAX_TRIES - s.n) + ' attempt(s) left.', false); }
        pw.value = ''; pw.focus();
      }
    }).catch(function () { btn.disabled = false; say('Could not check the password in this browser.', false); });
  });
})();
