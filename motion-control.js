(() => {
  const root = document.documentElement;
  const modal = document.getElementById('project-modal');
  let scrolling = false;
  let timer = 0;

  function syncMotion() {
    const editing = Boolean(document.activeElement?.closest('#request-form'));
    const modalOpen = Boolean(modal && !modal.classList.contains('hidden'));
    const paused = String(document.hidden || scrolling || editing || modalOpen);
    if (root.dataset.motionPaused === paused) return;
    root.dataset.motionPaused = paused;
    document.dispatchEvent(new Event('portfolio:motionchange'));
  }

  addEventListener('scroll', () => {
    scrolling = true;
    syncMotion();
    clearTimeout(timer);
    timer = setTimeout(() => {
      scrolling = false;
      syncMotion();
    }, 180);
  }, { passive: true });
  document.addEventListener('visibilitychange', syncMotion);
  document.addEventListener('focusin', syncMotion);
  document.addEventListener('focusout', () => queueMicrotask(syncMotion));
  if (modal) new MutationObserver(syncMotion).observe(modal, {
    attributes: true, attributeFilter: ['class'],
  });
  syncMotion();
})();
