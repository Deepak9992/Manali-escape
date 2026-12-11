// Google Analytics 4 — replace the placeholder with your Measurement ID (e.g. G-ABC123XYZ9).
// Nothing loads until the visitor accepts cookies.
(function () {
  var GA_ID = 'G-XXXXXXXXXX';
  if (GA_ID.indexOf('XXXX') !== -1) return;

  var loaded = false;

  function load() {
    if (loaded) return;
    loaded = true;

    var tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(tag);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);
  }

  var consent = null;
  try { consent = localStorage.getItem('me_cookie_consent'); } catch (e) {}

  if (consent === 'all') {
    load();
  } else {
    document.addEventListener('cookie-consent', function (event) {
      if (event.detail === 'all') load();
    });
  }
})();
