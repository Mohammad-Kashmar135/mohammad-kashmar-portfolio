const base = 'https://ajqoqwtfjoryfyszyapq.supabase.co';
const key = 'sb_publishable_4wNSyyiwKzIVTm3iLqbEBQ_JmKdGV6q';
const select = id => document.getElementById(id);
const owner = 'mohammad.b.kashmar@gmail.com';
const labels = {new:'جديد', reviewing:'قيد المراجعة', contacted:'تم التواصل', accepted:'مقبول', closed:'مغلق', spam:'مزعج'};
const day = new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Damascus', dateStyle:'short'});
let token = '';
let offset = 0;

async function api(path, options = {}) {
  const response = await fetch(base + path, {
    ...options,
    headers: {
      apikey: key,
      'Content-Type': 'application/json',
      ...(token ? {Authorization: 'Bearer ' + token} : {}),
      ...options.headers
    }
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
  const since = new Date(Date.now() - 31 * 86400000).toISOString();
  const rows = [];
  for (let offset = 0; ; offset += 500) {
    const batch = await api('/rest/v1/visitor_events?select=created_at,session_id,referrer,country_code,device_type,language,page_path&created_at=gte.' + since + '&order=id&limit=500&offset=' + offset);
    rows.push(...batch);
    if (batch.length < 500) break;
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
  const rows = await api('/rest/v1/project_requests?select=id,created_at,name,email,project_type,budget,timeline,message,status&order=created_at.desc,id.desc&limit=25&offset=' + offset);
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
        await api('/rest/v1/project_requests?id=eq.' + encodeURIComponent(row.id), {
          method:'PATCH', body:JSON.stringify({status:control.value, updated_at:new Date().toISOString()})
        });
        row.status = control.value;
      } catch {
        control.value = row.status;
        select('status').textContent = 'تعذّر حفظ حالة الطلب.';
      } finally { control.disabled = false; }
    };
  }
}

select('login').onsubmit = async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const fields = new FormData(form);
  const button = form.querySelector('button');
  button.disabled = true;
  try {
    const email = fields.get('email').trim().toLowerCase();
    if (email !== owner) throw new Error('Access denied');
    const session = await api('/auth/v1/token?grant_type=password', {
      method:'POST', body:JSON.stringify({email, password:fields.get('password')})
    });
    if (session.user.email.toLowerCase() !== owner || !session.user.email_confirmed_at) throw new Error('Access denied');
    token = session.access_token;
    offset = 0;
    select('requests').replaceChildren();
    await Promise.all([stats(), requests()]);
    form.reset();
    form.hidden = true;
    select('dashboard').hidden = false;
    select('status').textContent = '';
  } catch {
    token = '';
    select('status').textContent = 'تعذّر الدخول أو تحميل البيانات. تحقق من حساب الإدارة وحاول مرة أخرى.';
  } finally { button.disabled = false; }
};

select('more').onclick = async () => {
  select('more').disabled = true;
  try { await requests(); }
  catch { select('status').textContent = 'تعذّر تحميل الطلبات. حاول مجددًا.'; }
  finally { select('more').disabled = false; }
};
select('logout').onclick = () => {
  const logout = api('/auth/v1/logout', {method:'POST'});
  token = '';
  logout.catch(() => {}).finally(() => location.reload());
};
