// Google Tag Manager + Google Analytics 4.
// Nothing loads until the visitor accepts cookies in the notice.
(function () {
  var GTM_ID = 'GTM-K5KDGZS9';
  var GA_ID = 'G-VZJW5RXZ3C';

  var loaded = false;

  function load() {
    if (loaded) return;
    loaded = true;

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());

    var gtm = document.createElement('script');
    gtm.async = true;
    gtm.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM_ID;
    document.head.appendChild(gtm);

    var ga = document.createElement('script');
    ga.async = true;
    ga.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(ga);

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
