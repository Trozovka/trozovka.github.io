/* captainmunar.com: light/dark switch, mail note, cookie notice. No outside files unless the visitor says yes. */
(function () {
  var d = document, root = d.documentElement;
  function store(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  // light or dark: light for every first visit; the switch changes it and the choice is kept
  var tb = d.getElementById('themebtn');
  if (tb) tb.addEventListener('click', function () {
    var dark = root.dataset.theme === 'dark';   // light unless the visitor chose dark
    var next = dark ? 'light' : 'dark';
    root.dataset.theme = next; store('cm-theme', next);
  });

  // note shown after the email address is tapped
  var n = d.getElementById('mailnote'), t;
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="mailto:"]');
    if (!a || !n) return;
    n.hidden = false; clearTimeout(t); t = setTimeout(function () { n.hidden = true; }, 9000);
  });

  // cookie notice: only when Analytics or the message box is switched on in site-settings.json
  var cfg = window.SITE_CFG;
  if (!cfg || (!cfg.ga && !cfg.tawk)) return;
  var box = d.getElementById('consent'), loaded = false, answer = read('consent');
  function load() {
    if (loaded) return; loaded = true;
    if (cfg.ga) {
      var s = d.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(cfg.ga);
      d.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date()); window.gtag('config', cfg.ga);
    }
    if (cfg.tawk) {
      window.Tawk_API = window.Tawk_API || {}; window.Tawk_LoadStart = new Date();
      window.Tawk_API.customStyle = { zIndex: 40, visibility: { desktop: { position: 'br', xOffset: 18, yOffset: 18 }, mobile: { position: 'br', xOffset: 10, yOffset: 14 } } };
      var w = d.createElement('script'); w.async = true; w.charset = 'UTF-8'; w.setAttribute('crossorigin', '*');
      w.src = 'https://embed.tawk.to/' + cfg.tawk; d.body.appendChild(w);
    }
  }
  function ask() { if (box) box.hidden = false; }
  function forget() {   // a "No" after an earlier "Yes": remove the cookies Analytics and tawk.to left
    d.cookie.split(';').forEach(function (c) {
      var k = c.split('=')[0].trim();
      if (!/^(_ga|_gid|_gat|__tawk|Tawk|TawkConnectionTime|twk_)/.test(k)) return;
      [location.hostname, '.' + location.hostname.replace(/^www\./, '')].forEach(function (h) {
        d.cookie = k + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=' + h;
      });
      d.cookie = k + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
    });
  }
  if (answer === 'yes') load(); else if (answer !== 'no') ask();
  if (box) box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-consent]'); if (!b) return;
    var yes = b.getAttribute('data-consent') === 'yes';
    store('consent', yes ? 'yes' : 'no'); box.hidden = true;
    if (yes) load(); else forget();
  });
  var cs = d.getElementById('cookie-settings');
  if (cs) cs.addEventListener('click', function () {
    var was = read('consent'); store('consent', null);
    if (was === 'yes' || loaded) { location.reload(); return; }   // scripts already running: a fresh page asks again
    ask();
  });
})();
