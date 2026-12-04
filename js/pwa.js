/* (11) Installable app (PWA): registers the service worker and shows an install button. */
(function () {
  let deferredPrompt = null;
  const canSW = 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1');
  if (canSW) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  function installBtn() { return document.getElementById('btnInstallApp'); }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    const b = installBtn();
    if (b) b.style.display = '';
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    const b = installBtn();
    if (b) b.style.display = 'none';
    if (typeof showToast === 'function') showToast('تم تثبيت المنصة على جهازك ✓');
  });

  window.installPortalApp = async function () {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      try { await deferredPrompt.userChoice; } catch (_) {}
      deferredPrompt = null;
      const b = installBtn();
      if (b) b.style.display = 'none';
      return;
    }
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (typeof showToast === 'function') {
      showToast(ios ? 'على الآيفون: اضغط زرار المشاركة ثم "Add to Home Screen"' : 'من قائمة المتصفح اختار "تثبيت التطبيق" أو "Add to Home screen"');
    }
  };
})();
