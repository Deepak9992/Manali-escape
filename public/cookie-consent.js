(function () {
  var KEY = 'me_cookie_notice';

  try {
    if (localStorage.getItem(KEY)) return;
  } catch (e) {}

  var style = document.createElement('style');
  style.textContent =
    '#cc-banner{position:fixed;left:0;right:0;bottom:0;z-index:9999;background:#07131f;color:#fff;' +
    'padding:16px 24px;display:flex;align-items:center;gap:20px;flex-wrap:wrap;justify-content:space-between;' +
    'font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;font-size:.86rem;line-height:1.6;' +
    'box-shadow:0 -6px 30px rgba(0,0,0,.35);}' +
    '#cc-banner p{margin:0;max-width:680px;color:rgba(255,255,255,.85);}' +
    '#cc-banner a{color:#f0b27a;}' +
    '#cc-banner button{font:inherit;font-weight:600;font-size:.84rem;padding:9px 22px;border-radius:7px;' +
    'cursor:pointer;border:1.5px solid rgba(255,255,255,.4);background:transparent;color:#fff;flex-shrink:0;}' +
    '#cc-banner button:hover{border-color:#fff;background:rgba(255,255,255,.08);}' +
    '@media(max-width:600px){#cc-banner{padding:14px 16px;gap:12px;}#cc-banner button{width:100%;}}';
  document.head.appendChild(style);

  var banner = document.createElement('div');
  banner.id = 'cc-banner';
  banner.setAttribute('role', 'status');
  banner.innerHTML =
    '<p>This site uses cookies to show ads through Google AdSense and to keep the site working. ' +
    'Read our <a href="/privacy-policy">Privacy Policy</a>.</p>' +
    '<button type="button" id="cc-close">Got it</button>';
  document.body.appendChild(banner);

  document.getElementById('cc-close').addEventListener('click', function () {
    try { localStorage.setItem(KEY, '1'); } catch (e) {}
    if (banner.parentNode) banner.parentNode.removeChild(banner);
  });
})();
