(() => {
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
  const base = new URL('./', document.currentScript.src);
  let reloadForUpdate = false;
  let notice;

  function offerUpdate(registration) {
    if (!registration.waiting || notice) return;
    // This read-only page has no request draft to interrupt. Other open pages
    // keep their DOM and form values; controllerchange reloads only this client.
    if (location.pathname === new URL('publications.html', base).pathname &&
        !document.getElementById('request-form')) {
      if (reloadForUpdate) return;
      reloadForUpdate = true;
      registration.waiting.postMessage({ type: 'ACTIVATE_UPDATE' });
      return;
    }
    const arabic = () => document.documentElement.lang === 'ar';
    notice = document.createElement('aside');
    notice.className = 'glass-card cache-update';
    // The update action must stay usable even on an older page without rail CSS.
    Object.assign(notice.style, {
      position:'fixed', zIndex:'80', insetInline:'1rem', bottom:'max(1rem, env(safe-area-inset-bottom))',
      maxWidth:'32rem', marginInline:'auto', display:'flex', alignItems:'center',
      justifyContent:'space-between', gap:'1rem', padding:'1rem', borderRadius:'1rem',
      background:'var(--glass-bg-strong, #fff)', color:'var(--text-primary, #0f172a)',
      border:'1px solid var(--glass-outline, #ddd)',
    });
    notice.setAttribute('role', 'status');
    const label = document.createElement('span');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'profile-link';
    function translate() {
      label.textContent = arabic() ? 'في نسخة جديدة من الموقع.' : 'A new version is available.';
      button.textContent = arabic() ? 'تحديث' : 'Update';
    }
    translate();
    const languageObserver = new MutationObserver(translate);
    languageObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    button.addEventListener('click', () => {
      const form = document.getElementById('request-form');
      const hasDraft = form && [...new FormData(form).values()].some(value => String(value).trim());
      if (hasDraft && !confirm(arabic()
        ? 'تحديث الصفحة رح يمسح البيانات غير المرسلة بالنموذج. تتابع؟'
        : 'Updating will clear your unsent project request. Continue?')) return;
      if (!registration.waiting) return;
      reloadForUpdate = true;
      button.disabled = true;
      registration.waiting.postMessage({ type: 'ACTIVATE_UPDATE' });
    });
    notice.append(label, button);
    document.body.append(notice);
  }

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloadForUpdate) location.reload();
  });

  async function register() {
    try {
      const registration = await navigator.serviceWorker.register(new URL('sw.js', base), {
        scope: base.href,
        updateViaCache: 'none',
      });
      offerUpdate(registration);
      registration.addEventListener('updatefound', () => {
        const worker = registration.installing;
        worker?.addEventListener('statechange', () => {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) offerUpdate(registration);
        });
      });
      // Check on each visit while keeping the current cached page interactive.
      if (registration.active) registration.update().catch(() => {});
    } catch {
      // Browsing remains available when private mode or storage settings block caching.
    }
  }

  function schedule() {
    if ('requestIdleCallback' in window) requestIdleCallback(register, { timeout: 5000 });
    else setTimeout(register, 1500);
  }
  if (document.readyState === 'complete') schedule();
  else addEventListener('load', schedule, { once: true });
})();
