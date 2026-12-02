(() => {
  const endpoint = 'https://ajqoqwtfjoryfyszyapq.supabase.co/functions/v1/portfolio-events';
  const send = payload => fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const start = Date.now();
  const form = document.getElementById('request-form');
  const feedback = document.getElementById('request-feedback');
  const button = form.querySelector('button[type="submit"]');
  const text = (ar, en) => document.documentElement.lang === 'ar' ? ar : en;
  document.addEventListener('submit', async event => {
    if (event.target !== form) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (button.disabled) return;
    if (Date.now() - start < 2500) {
      feedback.textContent = text('انتظر لحظة وأعد المحاولة.', 'Wait a moment and try again.');
      return;
    }
    const data = Object.fromEntries(new FormData(form));
    if (data.name.trim().length < 2 || data.details.trim().length < 20) {
      feedback.textContent = text('اكتب اسمك و٢٠ حرفًا على الأقل عن المشروع.', 'Enter your name and at least 20 characters about the project.');
      return;
    }
    button.disabled = true;
    try {
      const response = await send({
        action: 'request', startedAt: start,
        name: data.name, email: data.email, projectType: data.type,
        message: data.details, budget: data.budget, timeline: data.timeline,
        website: data.website, sourcePage: location.pathname
      });
      if (response.status === 429) {
        feedback.textContent = text('حاول مرة ثانية بعد شوي.', 'Too many requests. Try again later.');
        return;
      }
      if (!response.ok) throw new Error('Submission failed');
      form.reset();
      feedback.textContent = text('وصل طلبك. شكراً!', 'Your project request was received.');
    } catch {
      feedback.textContent = text('تعذّر إرسال الطلب. جرّب مرة تانية أو تواصل عبر LinkedIn.', 'Could not send your request. Try again or contact me on LinkedIn.');
    } finally {
      button.disabled = false;
    }
  }, true);

  if (!crypto.randomUUID || navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return;
  try {
    const key = 'portfolio-analytics-session';
    const id = sessionStorage.getItem(key) || crypto.randomUUID();
    sessionStorage.setItem(key, id);
    const referrer = document.referrer ? new URL(document.referrer).hostname : null;
    send({
      action: 'track', visitorId: id, sessionId: id, pagePath: location.pathname,
      referrer, language: navigator.language,
      deviceType: matchMedia('(max-width: 700px)').matches ? 'mobile' : 'desktop'
    }).catch(() => {});
  } catch {
    // The site and contact form remain available when storage is disabled.
  }
})();
