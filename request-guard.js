(() => {
  const key = 'portfolio-project-drafts-v1';
  const cooldown = 45_000;
  const retention = 86_400_000;
  let memory = [];

  function recent(now) {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || '[]');
      if (Array.isArray(saved)) memory = saved;
    } catch {
      // Keep the in-page guard when storage is disabled.
    }
    return memory.filter(entry => entry && Number.isFinite(entry.at) && now >= entry.at && now - entry.at < retention);
  }

  async function fingerprint(fields) {
    if (!globalThis.crypto?.subtle) return null;
    const normalize = value => value.normalize('NFKC').trim().replace(/\s+/gu, ' ').toLowerCase();
    const payload = JSON.stringify(fields.map(normalize));
    try {
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(payload));
      return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
    } catch {
      return null;
    }
  }

  window.checkProjectDraft = async fields => {
    const hash = await fingerprint(fields);
    const now = Date.now();
    const entries = recent(now);
    const last = entries[entries.length - 1];
    if (last && now - last.at < cooldown) return 'request_cooldown';
    if (hash && entries.some(entry => entry.hash === hash)) return 'request_duplicate';
    memory = [...entries, { at: now, hash }].slice(-60);
    try {
      localStorage.setItem(key, JSON.stringify(memory));
    } catch {
      // Cooldown and duplicate detection still work while the page is open.
    }
    return null;
  };
})();
