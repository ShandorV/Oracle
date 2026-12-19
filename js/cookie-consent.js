/**
 * Astro Insight - Cookie Consent & Google Consent Mode v2 Engine
 * Domain: astroinsight.space
 * Standards: CCPA 2026 (GPC Supported) & GDPR Compliant
 *
 * ВАЖЛИВО: ініціалізація dataLayer/gtag, встановлення consent-default
 * та підключення Google tag (gtag.js) виконуються в <head> кожної сторінки
 * (Google Consent Mode v2 — Advanced Mode: без згоди cookie не створюються).
 * Цей файл керує UI банера, надсилає gtag('consent', 'update', ...) та
 * слугує резервним завантажувачем GA4, якщо на сторінці тег у <head> відсутній.
 */

const GA_ID = 'G-3JWNX7110N';

const astroConsent = window.__astroConsent || {
  COOKIE_KEY: 'astro_cookie_consent',
  isGPCActivated: !!(navigator.globalPrivacyControl || window.globalPrivacyControl),
  savedConsent: (() => { try { return localStorage.getItem('astro_cookie_consent'); } catch (e) { return null; } })(),
  getConsentPayload: function (state) {
    const isGranted = state === 'granted';
    const isNecessary = state === 'necessary';
    return {
      'analytics_storage': isGranted ? 'granted' : 'denied',
      'ad_storage': isGranted ? 'granted' : 'denied',
      'ad_user_data': isGranted ? 'granted' : 'denied',
      'ad_personalization': isGranted ? 'granted' : 'denied',
      'functionality_storage': (isGranted || isNecessary) ? 'granted' : 'denied',
      'personalization_storage': (isGranted || isNecessary) ? 'granted' : 'denied',
      'security_storage': 'granted',
      'restricted_data_processing': !isGranted
    };
  }
};

const {
  COOKIE_KEY,
  isGPCActivated,
  savedConsent,
  getConsentPayload
} = astroConsent;

function safeSetConsentStorage(value) {
  try {
    localStorage.setItem(COOKIE_KEY, value);
  } catch (e) {}
}

function sendConsentUpdate(state) {
  if (typeof window.gtag === 'function') {
    window.gtag('consent', 'update', getConsentPayload(state));
  }
}

// --- 1. ЗАВАНТАЖЕННЯ СКРИПТА GOOGLE ANALYTICS 4 ---
function loadGA4() {
  // Захист: поки не вставлено реальний Measurement ID, не смітимо мережевими
  // запитами на неіснуючий стрім.
  if (!GA_ID || GA_ID.indexOf('XXXXXXXXXX') !== -1) {
    console.warn('[cookie-consent] GA_ID ще не заданий — GA4 не завантажується.');
    return;
  }

  // Запобігаємо повторному завантаженню
  if (document.querySelector('script[src*="googletagmanager.com/gtm.js"], script[src*="googletagmanager.com/gtag/js"]')) {
    return;
  }

  const gaScript = document.createElement('script');
  gaScript.async = true;
  gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(gaScript);

  gtag('js', new Date());
  gtag('config', GA_ID);
}



// --- 3. ДИНАМІЧНА ІН'ЄКЦІЯ HTML-БАНЕРА ---
function injectBannerHTML() {
  if (document.getElementById('cookie-banner')) return;
  const bannerHTML = `
    <div id="cookie-banner" class="cookie-banner hidden" role="dialog" aria-modal="true" aria-labelledby="cookie-banner-text" tabindex="-1">
      <div class="cookie-content">
        <p id="cookie-banner-text" class="cookie-text">
          We use cookies to enhance your experience and analyze traffic. "Necessary Only" keeps the site working (e.g. remembering your preferences) without analytics or ads. Read our <a href="/pages/privacy.html" class="cookie-link">Privacy Policy</a>.
        </p>
        <div class="cookie-actions">
          <button id="cookie-reject-all-btn" class="cookie-btn btn-reject">Reject All</button>
          <button id="cookie-reject-btn" class="cookie-btn btn-secondary">Necessary Only</button>
          <button id="cookie-accept-btn" class="cookie-btn btn-primary">Accept All</button>
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', bannerHTML);
}

// --- 4. ОБРОБКА ПОДІЙ ВЗАЄМОДІЇ ---
window.showCookieBanner = function () {
  injectBannerHTML();
  const banner = document.getElementById('cookie-banner');
  if (banner) {
    banner.style.display = '';
    banner.removeAttribute('aria-hidden');
    banner.classList.remove('hidden');
    banner.focus();
  }
};

function hideCookieBanner(banner) {
  if (!banner) return;
  if (document.activeElement && banner.contains(document.activeElement)) {
    document.activeElement.blur();
  }
  banner.classList.add('hidden');
  banner.setAttribute('aria-hidden', 'true');
  setTimeout(() => {
    if (banner.classList.contains('hidden')) banner.style.display = 'none';
  }, 350);
}

document.addEventListener('DOMContentLoaded', () => {
  // Резервне завантаження GA4 (якщо тег у <head> відсутній — Consent Mode v2
  // гарантує, що без згоди аналітичні cookie не створюються).
  loadGA4();

  if (savedConsent === null && !isGPCActivated) {
    injectBannerHTML();

    const banner = document.getElementById('cookie-banner');
    setTimeout(() => {
      if (banner) {
        banner.style.display = '';
        banner.removeAttribute('aria-hidden');
        banner.classList.remove('hidden');
        banner.focus(); // Доступність: переносимо фокус у модальний банер при появі
      }
    }, 400);
  }

  document.body.addEventListener('click', (e) => {
    const banner = document.getElementById('cookie-banner');
    if (e.target.id === 'cookie-accept-btn') {
      safeSetConsentStorage('granted');
      sendConsentUpdate('granted');
      loadGA4();
      hideCookieBanner(banner);
    } else if (e.target.id === 'cookie-reject-btn') {
      safeSetConsentStorage('necessary');
      sendConsentUpdate('necessary');
      hideCookieBanner(banner);
    } else if (e.target.id === 'cookie-reject-all-btn') {
      safeSetConsentStorage('denied');
      sendConsentUpdate('denied');
      hideCookieBanner(banner);
    }
  });
});
