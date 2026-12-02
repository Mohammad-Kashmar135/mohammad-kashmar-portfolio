const select = id => document.getElementById(id);
const labels = {new:'جديد', reviewing:'قيد المراجعة', contacted:'تم التواصل', accepted:'مقبول', closed:'مغلق', spam:'مزعج'};
const day = new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Damascus', dateStyle:'short'});
let offset = 0;
const hostedAdmin = 'https://mohammad-kashmar-portfolio.racingsloth24.chatgpt.site/admin.html';

async function api(path, options = {}) {
  const response = await fetch('/api/admin/' + path, {
    ...options,
    credentials: 'same-origin',
    cache: 'no-store',
    headers: options.body ? {'Content-Type': 'application/json'} : {}
  });
  if (!response.ok) throw new Error('HTTP ' + response.status);
  return response.status === 204 ? null : response.json();
}

function append(parent, tag, content) {
  const node = document.createElement(tag);
  node.textContent = content;
  parent.append(node);
  return node;
}

async function stats() {
  const rows = [];
  let cursor = 0;
  for (;;) {
    const batch = await api('visits?cursor=' + cursor);
    rows.push(...batch);
    if (batch.length < 500) break;
    cursor = batch.at(-1).id;
  }
  const today = day.format(new Date());
  const month = new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Damascus', year:'numeric', month:'2-digit'});
  const thisMonth = month.format(new Date());
  select('summary').textContent = 'زيارات اليوم ' + rows.filter(row => day.format(new Date(row.created_at)) === today).length +
    ' · زيارات هذا الشهر ' + rows.filter(row => month.format(new Date(row.created_at)) === thisMonth).length +
    ' · جلسات آخر ٣١ يومًا ' + new Set(rows.map(row => row.session_id)).size;
  select('stats').replaceChildren();
  for (const [field, title] of Object.entries({country_code:'البلد', device_type:'الجهاز',language:'اللغة',referrer:'المصدر',page_path:'الصفحة'})) {
    const counts = new Map();
    for (const row of rows) {
      const value = row[field] || 'غير معروف';
      counts.set(value, (counts.get(value) || 0) + 1);
    }
    if (counts.size) append(select('stats'), 'li', title + ' — ' + [...counts].sort((a,b) => b[1]-a[1]).slice(0,8).map(([name,n]) => name + ' (' + n + ')').join(' · '));
  }
}

async function requests() {
  const rows = await api('requests?cursor=' + offset);
  if (!rows.length && offset === 0) append(select('requests'), 'p', 'لا توجد طلبات بعد.');
  offset += rows.length;
  select('more').hidden = rows.length < 25;
  for (const row of rows) {
    const card = append(select('requests'), 'article', '');
    append(card, 'h3', row.name + ' · ' + row.project_type);
    append(card, 'p', [row.email, day.format(new Date(row.created_at)), row.budget, row.timeline].filter(Boolean).join(' · '));
    append(card, 'p', row.message);
    const control = append(card, 'select', '');
    control.setAttribute('aria-label', 'حالة الطلب');
    for (const [value, label] of Object.entries(labels)) {
      const option = append(control, 'option', label);
      option.value = value;
    }
    control.value = row.status;
    control.onchange = async () => {
      control.disabled = true;
      try {
        await api('requests', {
          method:'PATCH', body:JSON.stringify({id:row.id,status:control.value})
        });
        row.status = control.value;
      } catch {
        control.value = row.status;
        select('status').textContent = 'تعذّر حفظ حالة الطلب.';
      } finally { control.disabled = false; }
    };
  }
}

async function showDashboard() {
  offset = 0;
  select('requests').replaceChildren();
  await Promise.all([stats(), requests()]);
  select('login').hidden = true;
  select('dashboard').hidden = false;
  select('status').textContent = '';
}

select('login').onsubmit = async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const fields = new FormData(form);
  const button = form.querySelector('button');
  button.disabled = true;
  try {
    await api('login', {
      method:'POST', body:JSON.stringify({password:fields.get('password')})
    });
    form.reset();
    await showDashboard();
  } catch (error) {
    select('status').textContent = error.message === 'HTTP 429'
      ? 'محاولات كثيرة. جرّب بعد قليل.'
      : 'تعذّر الدخول أو تحميل البيانات. تحقق من حساب الإدارة وحاول مرة أخرى.';
  } finally { button.disabled = false; }
};

select('more').onclick = async () => {
  select('more').disabled = true;
  try { await requests(); }
  catch { select('status').textContent = 'تعذّر تحميل الطلبات. حاول مجددًا.'; }
  finally { select('more').disabled = false; }
};
select('logout').onclick = async () => {
  select('logout').disabled = true;
  try {
    await api('logout', {method:'POST'});
    location.reload();
  } catch {
    select('status').textContent = 'تعذّر تسجيل الخروج. حاول مجددًا.';
    select('logout').disabled = false;
  }
};

function setTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  select('theme').textContent = dark ? 'الوضع النهاري' : 'الوضع الليلي';
  select('theme').setAttribute('aria-pressed', String(dark));
}

setTheme(matchMedia('(prefers-color-scheme: dark)').matches);
select('theme').onclick = () => setTheme(document.documentElement.dataset.theme !== 'dark');

async function initialize() {
  if (location.hostname.endsWith('.github.io')) {
    const link = append(select('status'), 'a', 'متابعة إلى لوحة الإدارة');
    link.href = hostedAdmin;
    location.replace(hostedAdmin);
    return;
  }
  try {
    await api('session');
    await showDashboard();
  } catch (error) {
    select('login').hidden = false;
    select('status').textContent = error.message === 'HTTP 401' ? '' : 'تعذّر التحقق من الجلسة. حاول مرة أخرى.';
  }
}

initialize();
