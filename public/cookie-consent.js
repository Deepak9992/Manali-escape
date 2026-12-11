(function () {
  var KEY = 'me_cookie_consent';

  function read() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function save(value) {
    try { localStorage.setItem(KEY, value); } catch (e) {}
    document.dispatchEvent(new CustomEvent('cookie-consent', { detail: value }));
  }

  if (read()) return;

  var style = document.createElement('style');
  style.textContent =
    '#cc-banner{position:fixed;left:0;right:0;bottom:0;z-index:9999;background:#07131f;color:#fff;' +
    'padding:18px 24px;display:flex;align-items:center;gap:20px;flex-wrap:wrap;justify-content:space-between;' +
    'font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;font-size:.88rem;line-height:1.6;' +
    'box-shadow:0 -6px 30px rgba(0,0,0,.35);}' +
    '#cc-banner p{margin:0;max-width:640px;color:rgba(255,255,255,.85);}' +
    '#cc-banner a{color:#f0b27a;}' +
    '#cc-actions{display:flex;gap:10px;flex-wrap:wrap;}' +
    '#cc-banner button{font:inherit;font-weight:600;font-size:.84rem;padding:10px 20px;border-radius:7px;cursor:pointer;border:1.5px solid transparent;}' +
    '#cc-accept{background:#bf4a18;color:#fff;}' +
    '#cc-accept:hover{background:#a33e13;}' +
    '#cc-essential{background:transparent;color:#fff;border-color:rgba(255,255,255,.35);}' +
    '#cc-essential:hover{border-color:#fff;}' +
    '@media(max-width:600px){#cc-banner{padding:16px;gap:14px;}#cc-actions{width:100%;}#cc-banner button{flex:1;}}';
  document.head.appendChild(style);

  var banner = document.createElement('div');
  banner.id = 'cc-banner';
  banner.setAttribute('role', 'dialog');
  banner.setAttribute('aria-label', 'Cookie notice');
  banner.innerHTML =
    '<p>We use cookies to measure visits with Google Analytics and to show ads through Google AdSense. ' +
    'Read our <a href="/privacy-policy">Privacy Policy</a>.</p>' +
    '<div id="cc-actions">' +
    '<button type="button" id="cc-accept">Accept all</button>' +
    '<button type="button" id="cc-essential">Essential only</button>' +
    '</div>';
  document.body.appendChild(banner);

  function close() {
    if (banner.parentNode) banner.parentNode.removeChild(banner);
  }

  document.getElementById('cc-accept').addEventListener('click', function () { save('all'); close(); });
  document.getElementById('cc-essential').addEventListener('click', function () { save('essential'); close(); });
})();
