(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let loading = false;
  const scriptUrl = document.currentScript.src;
  const rail = document.querySelector('.glass-rail');

  if (rail && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      rail.dataset.motionPaused = String(!entry.isIntersecting);
    }, { rootMargin: '100px' });
    observer.observe(rail);
  }

  function loadEnergy() {
    if (loading || document.hidden || reducedMotion.matches) return;
    loading = true;
    import(new URL('./assets/energy-field.bundle.mjs', scriptUrl).href).catch(() => {
      // The glass background remains visible if WebGL is unavailable.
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
