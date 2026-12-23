/* Cookie banner and Google Consent Mode v2.
   The defaults (everything denied) and any saved choice are applied by the inline script
   at the top of each page's <head>, before the Tag Manager code. This file shows the banner,
   records the visitor's choice in localStorage ('cd-consent', same format as the main site)
   and sends the consent update. A [data-cookie-open] button reopens the banner. */
(function () {
  'use strict';
  var KEY = 'cd-consent';
  var POLICY = 'https://www.costantinodavide.com/privacy-policy/';

  function saved() {
    try {
      var c = JSON.parse(localStorage.getItem(KEY) || 'null');
      return c && c.v === 1 && Date.now() - c.t < 31536000000 ? c : null; // asked again after 12 months
    } catch (e) { return null; }
  }

  var banner = document.createElement('div');
  banner.className = 'cookie-banner';
  banner.hidden = true;
  banner.setAttribute('role', 'dialog');
  banner.setAttribute('aria-labelledby', 'cookie-title');
  banner.setAttribute('aria-describedby', 'cookie-text');
  banner.innerHTML =
    '<div class="cookie-card">' +
      '<p class="cookie-title" id="cookie-title">Your privacy</p>' +
      '<p class="cookie-text" id="cookie-text">We use cookies to see how the website is used and to measure our advertising, but only if you agree. Necessary cookies are always on. ' +
        '<a href="' + POLICY + '">Privacy policy</a> <a href="' + POLICY + '#cookies">Cookie details</a></p>' +
      '<div class="cookie-actions">' +
        '<button type="button" class="cookie-btn" data-cookie="reject">Reject all</button>' +
        '<button type="button" class="cookie-btn cookie-btn--accept" data-cookie="accept">Accept all</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(banner);

  function open() {
    banner.hidden = false;
    requestAnimationFrame(function () { banner.classList.add('is-open'); });
  }
  function close() {
    banner.classList.remove('is-open');
    setTimeout(function () { if (!banner.classList.contains('is-open')) banner.hidden = true; }, 300);
  }
  // Removes analytics and advertising cookies already set on this site when consent is withdrawn
  function clearCookies(re) {
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (!re.test(name)) return;
      var host = location.hostname.split('.');
      for (var i = 0; i < host.length - 1; i++) {
        document.cookie = name + '=; Max-Age=0; path=/; domain=.' + host.slice(i).join('.');
      }
      document.cookie = name + '=; Max-Age=0; path=/';
    });
  }
  // Keeps the ad_consent URL parameter of LeadConnector forms on the page in step with the choice
  // (it fills the form's hidden "ad_consent" field). The form reloads only if the value changes.
  function syncForms(value) {
    Array.prototype.forEach.call(document.querySelectorAll('iframe[src*="/widget/form/"]'), function (f) {
      try {
        var u = new URL(f.src);
        if (u.searchParams.get('ad_consent') === value) return;
        u.searchParams.set('ad_consent', value);
        f.src = u.toString();
      } catch (e) {}
    });
  }

  function choose(ok) {
    var before = saved();
    try { localStorage.setItem(KEY, JSON.stringify({ v: 1, a: ok ? 1 : 0, m: ok ? 1 : 0, t: Date.now() })); } catch (e) {}
    var v = ok ? 'granted' : 'denied';
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', { analytics_storage: v, ad_storage: v, ad_user_data: v, ad_personalization: v });
    }
    if (!ok) { clearCookies(/^_ga/); clearCookies(/^(_gcl|_fbp|_fbc)/); }
    syncForms(v);
    close();
    // Tags that already ran keep running until the page changes, so reload once when consent is withdrawn
    if (before && (before.a || before.m) && !ok) location.reload();
  }

  banner.querySelector('[data-cookie="accept"]').addEventListener('click', function () { choose(true); });
  banner.querySelector('[data-cookie="reject"]').addEventListener('click', function () { choose(false); });
  Array.prototype.forEach.call(document.querySelectorAll('[data-cookie-open]'), function (el) {
    el.addEventListener('click', open);
  });
  if (!saved()) open();
})();
