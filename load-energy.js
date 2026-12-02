(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let loading = false;
  const scriptUrl = document.currentScript.src;

  function loadEnergy() {
    if (loading || document.hidden || reducedMotion.matches) return;
    loading = true;
    import(new URL('./energy-field.mjs', scriptUrl).href).catch(() => {
      // The glass background remains visible if WebGL or the CDN is unavailable.
      loading = false;
    });
  }

  function scheduleEnergy() {
    if (loading || document.hidden || reducedMotion.matches) return;
    if ('requestIdleCallback' in window) {
      requestIdleCallback(loadEnergy, { timeout: 1500 });
    } else {
      setTimeout(loadEnergy, 100);
    }
  }

  if (document.readyState === 'complete') scheduleEnergy();
  else addEventListener('load', scheduleEnergy, { once: true });
  reducedMotion.addEventListener('change', scheduleEnergy);
  document.addEventListener('visibilitychange', scheduleEnergy);
})();
