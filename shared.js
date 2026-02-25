
/* ── Google Sheets Webhook URL ── */
/* ضع الـ URL بتاعك هنا بعد ما تعمل الـ Apps Script */
const SHEETS_URL = 'https://script.google.com/macros/s/AKfycbwklzZWY6bV9L6-QXof3JxZSgHo1ke85CTX97v6hXUdsOSeJJzbF9Kz-crqRHXxuuFgRw/exec'; 

/* ── localStorage helpers ── */
const SS = {
  get:    k      => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set:    (k, v) => localStorage.setItem(k, JSON.stringify(v)),
  remove: k      => localStorage.removeItem(k),
};

/* ── Auth State ── */
const Auth = {
  isLoggedIn: () => !!SS.get('ss_user'),
  getUser:    () => SS.get('ss_user'),
  login:  user  => { SS.set('ss_user', user); Auth.updateNav(); },
  logout: ()    => { SS.remove('ss_user'); Auth.updateNav(); location.href = 'index.html'; },
  updateUser: updated => { SS.set('ss_user', updated); Auth.updateNav(); },
  updateNav: () => {
    const user = Auth.getUser();
    document.querySelectorAll('[data-auth-show]').forEach(el => el.style.display = user ? '' : 'none');
    document.querySelectorAll('[data-auth-hide]').forEach(el => el.style.display = user ? 'none' : '');
    document.querySelectorAll('[data-auth-name]').forEach(el => el.textContent = user ? user.firstname + ' ' + (user.lastname||'') : '');
    document.querySelectorAll('[data-auth-initial]').forEach(el => el.textContent = user ? user.firstname[0].toUpperCase() : '');
  }
};

/* ── Default seed skills (shown when no user skills exist) ── */
const SEED_SKILLS = [
  { id:'s1', userId:'seed', title:'UI/UX Design with Figma', category:'design', description:'Learn to design professional interfaces from scratch. Covers components, auto-layout, prototyping and design systems.', hours:'4', location:'Online', wants:'Python or any dev skill', date:'Jan 2026' },
  { id:'s2', userId:'seed', title:'Python for Beginners', category:'dev', description:'Complete Python course from zero to building real projects. Data types, loops, functions, and basic OOP.', hours:'5', location:'Online', wants:'Any language or design skill', date:'Jan 2026' },
  { id:'s3', userId:'seed', title:'English Conversation', category:'lang', description:'Daily English conversation sessions with error correction and vocabulary expansion. From beginner to intermediate.', hours:'3', location:'Online or in-person', wants:'Excel or Photoshop', date:'Jan 2026' },
  { id:'s4', userId:'seed', title:'Guitar for Beginners', category:'music', description:'Learn to play guitar from scratch. Music scales, basic chords, and popular songs step by step.', hours:'2', location:'Cairo (in-person)', wants:'Any tech skill', date:'Jan 2026' },
  { id:'s5', userId:'seed', title:'Digital Marketing', category:'business', description:'Social media management, Meta Ads and Google Ads from the ground up. Real campaigns and analytics.', hours:'4', location:'Online', wants:'Design or development', date:'Jan 2026' },
  { id:'s6', userId:'seed', title:'Photography Basics', category:'photo', description:'Camera settings, lighting techniques, and photo editing with Lightroom. From auto mode to full manual.', hours:'3', location:'Online or in-person', wants:'Any skill', date:'Jan 2026' },
  { id:'s7', userId:'seed', title:'React & JavaScript', category:'dev', description:'Build real web apps with React. Components, Hooks, State management and connecting to APIs.', hours:'6', location:'Online', wants:'Design or languages', date:'Feb 2026' },
  { id:'s8', userId:'seed', title:'French from Scratch', category:'lang', description:'Daily French lessons covering grammar, conversation and French culture. Zero to intermediate level.', hours:'2', location:'Online', wants:'Photoshop or web dev', date:'Feb 2026' },
  { id:'s9', userId:'seed', title:'Graphic Design Fundamentals', category:'design', description:'Color theory, typography, layout and branding. Using Adobe Illustrator and Photoshop from day one.', hours:'4', location:'Online', wants:'Python or video editing', date:'Feb 2026' },
];

/* ── Skills Store ── */
const Skills = {
  getAll: ()    => { const u = SS.get('ss_skills') || []; return u.length ? u : SEED_SKILLS; },
  add:    skill => {
    const all = Skills.getAll();
    skill.id   = Date.now();
    skill.date = new Date().toLocaleDateString('en-US');
    all.unshift(skill);
    SS.set('ss_skills', all);
    // Send to Google Sheets if URL set
    if (SHEETS_URL) sendToSheets({ type: 'skill', ...skill });
    return skill;
  },
  delete: id    => SS.set('ss_skills', Skills.getAll().filter(s => s.id !== id)),
  getOwn: ()    => { const u = Auth.getUser(); return u ? (SS.get('ss_skills') || []).filter(s => s.userId === u.email) : []; },
};

/* ── Send to Google Sheets ── */
async function sendToSheets(data) {
  if (!SHEETS_URL) return;
  try {
    await fetch(SHEETS_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  } catch (e) { console.warn('Sheets error:', e); }
}

/* ── Build Card HTML ── */
const CAT_STYLE = {
  design:   ['rgba(139,92,246,0.15)', 'var(--violet-300)', 'rgba(139,92,246,0.25)', 'Design'],
  dev:      ['rgba(59,130,246,0.15)',  'var(--blue-300)',   'rgba(59,130,246,0.25)',  'Development'],
  lang:     ['rgba(236,72,153,0.15)',  '#F9A8D4',           'rgba(236,72,153,0.25)',  'Languages'],
  music:    ['rgba(251,191,36,0.15)',  '#FBF3BC',           'rgba(251,191,36,0.25)',  'Music'],
  business: ['rgba(16,185,129,0.15)', '#6EE7B7',           'rgba(16,185,129,0.25)', 'Business'],
  photo:    ['rgba(244,114,182,0.15)','#F9A8D4',            'rgba(244,114,182,0.25)','Photography'],
  other:    ['rgba(148,163,184,0.15)','#CBD5E1',            'rgba(148,163,184,0.25)','Other'],
};

function esc(s) { const d = document.createElement('div'); d.textContent = s||''; return d.innerHTML; }

function buildCard(skill, isOwn) {
  const [bg, color, border, label] = CAT_STYLE[skill.category] || CAT_STYLE.other;
  const action = isOwn
    ? `<button class="btn btn-sm" onclick="deleteSkill(${skill.id})" style="background:rgba(239,68,68,0.12);color:#FCA5A5;border:1px solid rgba(239,68,68,0.2)"><i class="fa-solid fa-trash"></i> مسح</button>`
    : `<button class="btn btn-primary btn-sm" data-swap>طلب تبادل</button>`;
  return `
  <div class="skill-listing" data-cat="${skill.category}">
    <div class="skill-listing-header">
      <div><span class="tag" style="background:${bg};color:${color};border:1px solid ${border}">${label}</span><h3>${esc(skill.title)}</h3></div>
    </div>
    <p>${esc(skill.description)}</p>
    <div class="skill-meta">
      <span><i class="fa-regular fa-clock"></i> ${esc(skill.hours)} hrs/week</span>
      <span><i class="fa-solid fa-location-dot"></i> ${esc(skill.location||'Not specified')}</span>
    </div>
    ${skill.wants ? `<div style="margin-top:.75rem;padding:.6rem .85rem;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.06);border-radius:10px;font-size:.8rem;color:rgba(255,255,255,.45)">🔁 Wants in return: <span style="color:${color};font-weight:600">${esc(skill.wants)}</span></div>` : ''}
    <div class="skill-footer">
      <span style="font-size:.75rem;color:rgba(255,255,255,.3)">${skill.date}</span>
      ${action}
    </div>
  </div>`;
}

/* ── Render Grid ── */
function renderGrid(gridId, filterCat, query) {
  const container = document.getElementById(gridId);
  if (!container) return;
  const noRes = document.getElementById(gridId === 'mySkillsGrid' ? 'myNoSkills' : 'noResults');
  let list = gridId === 'mySkillsGrid' ? Skills.getOwn() : Skills.getAll();
  const user = Auth.getUser();
  if (filterCat && filterCat !== 'all') list = list.filter(s => s.category === filterCat);
  if (query) list = list.filter(s => (s.title+s.description+(s.wants||'')).toLowerCase().includes(query.toLowerCase()));
  if (!list.length) {
    container.innerHTML = '';
    if (noRes) noRes.style.display = 'block';
    return;
  }
  if (noRes) noRes.style.display = 'none';
  container.innerHTML = list.map(s => buildCard(s, !!(user && s.userId === user.email))).join('');
  container.querySelectorAll('[data-swap]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!Auth.isLoggedIn()) { showToast('⚠️ Please log in first'); setTimeout(() => location.href = 'login.html', 1400); return; }
      showToast('✅ Swap request sent!');
    });
  });
}

window.deleteSkill = id => {
  if (String(id).startsWith('s') && isNaN(id)) { showToast('⚠️ Default skills cannot be deleted'); return; }
  if (!confirm('Delete this skill?')) return;
  Skills.delete(id);
  renderGrid('skillsGrid', currentFilter, '');
  renderGrid('mySkillsGrid', 'all', '');
  // refresh profile count
  const cnt = document.getElementById('mySkillsCount');
  if (cnt) cnt.textContent = Skills.getOwn().length;
  showToast('🗑️ Skill deleted');
};

/* ── Modal ── */
window.openAddModal = () => {
  if (!Auth.isLoggedIn()) { showToast('⚠️ Please log in first'); setTimeout(() => location.href = 'login.html', 1400); return; }
  const m = document.getElementById('addModal');
  if (m) { m.style.display = 'flex'; document.body.style.overflow = 'hidden'; }
};
window.closeAddModal = () => {
  const m = document.getElementById('addModal');
  if (m) { m.style.display = 'none'; document.body.style.overflow = ''; }
};
window.openEditModal = () => {
  const m = document.getElementById('editModal');
  if (!m) return;
  const user = Auth.getUser();
  if (!user) return;
  m.querySelector('[name=edit_firstname]').value  = user.firstname  || '';
  m.querySelector('[name=edit_lastname]').value   = user.lastname   || '';
  m.querySelector('[name=edit_bio]').value        = user.bio        || '';
  m.querySelector('[name=edit_location]').value   = user.location   || '';
  m.querySelector('[name=edit_skillOffer]').value = user.skillOffer || '';
  m.querySelector('[name=edit_skillWant]').value  = user.skillWant  || '';
  m.style.display = 'flex'; document.body.style.overflow = 'hidden';
};
window.closeEditModal = () => {
  const m = document.getElementById('editModal');
  if (m) { m.style.display = 'none'; document.body.style.overflow = ''; }
};

/* ── Add Skill Form ── */
function initAddSkillForm() {
  const form = document.getElementById('addSkillForm');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const user = Auth.getUser();
    if (!user) { showToast('⚠️ Please log in first'); return; }
    const skill = {
      userId:      user.email,
      title:       form.title.value.trim(),
      category:    form.category.value,
      description: form.description.value.trim(),
      hours:       form.hours.value.trim(),
      location:    form.location.value.trim(),
      wants:       form.wants.value.trim(),
    };
    if (!skill.title || !skill.category || !skill.description) { showToast('⚠️ Please fill in all required fields'); return; }
    Skills.add(skill);
    form.reset();
    closeAddModal();
    renderGrid('skillsGrid', 'all', '');
    renderGrid('mySkillsGrid', 'all', '');
    const cnt = document.getElementById('mySkillsCount');
    if (cnt) { cnt.textContent = Skills.getOwn().length; document.getElementById('myNoSkills') && (document.getElementById('myNoSkills').style.display = 'none'); }
    showToast('🎉 Skill posted successfully!');
  });
}

/* ── Edit Profile Form ── */
function initEditProfileForm() {
  const form = document.getElementById('editProfileForm');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const user = Auth.getUser();
    if (!user) return;
    const updated = {
      ...user,
      firstname:  form.querySelector('[name=edit_firstname]').value.trim()  || user.firstname,
      lastname:   form.querySelector('[name=edit_lastname]').value.trim()   || user.lastname,
      bio:        form.querySelector('[name=edit_bio]').value.trim(),
      location:   form.querySelector('[name=edit_location]').value.trim(),
      skillOffer: form.querySelector('[name=edit_skillOffer]').value.trim() || user.skillOffer,
      skillWant:  form.querySelector('[name=edit_skillWant]').value.trim()  || user.skillWant,
    };
    // Update in users list
    const users = SS.get('ss_users') || [];
    const idx = users.findIndex(u => u.email === user.email);
    if (idx > -1) { users[idx] = updated; SS.set('ss_users', users); }
    Auth.updateUser(updated);
    closeEditModal();
    // Refresh profile page if on it
    if (typeof refreshProfilePage === 'function') refreshProfilePage();
    showToast('✅ Profile updated!');
    // Send to sheets
    if (SHEETS_URL) sendToSheets({ type: 'profile_update', email: updated.email, firstname: updated.firstname, skillOffer: updated.skillOffer, skillWant: updated.skillWant });
  });
}

/* ── Nav Toggle ── */
const navToggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('.nav');
if (navToggle && nav) {
  navToggle.addEventListener('click', () => nav.classList.toggle('open'));
  document.addEventListener('click', e => { if (!navToggle.contains(e.target) && !nav.contains(e.target)) nav.classList.remove('open'); });
}

/* ── Scroll ── */
const bar = document.getElementById('progressBar');
const scrollBtn = document.getElementById('scrollTopBtn');
window.addEventListener('scroll', () => {
  const st = window.scrollY, dh = document.body.scrollHeight - window.innerHeight;
  if (bar) bar.style.width = (dh > 0 ? (st/dh)*100 : 0) + '%';
  if (scrollBtn) scrollBtn.classList.toggle('show', st > 400);
});
if (scrollBtn) scrollBtn.addEventListener('click', () => window.scrollTo({ top:0, behavior:'smooth' }));

/* ── Fade ── */
const obs = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('show'); }), { threshold: 0.1 });
document.querySelectorAll('.fade-up').forEach(el => obs.observe(el));

/* ── Filter & Search ── */
let currentFilter = 'all';
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.cat;
    renderGrid('skillsGrid', currentFilter, document.getElementById('searchInput')?.value || '');
  });
});
const searchInput = document.getElementById('searchInput');
if (searchInput) {
  searchInput.addEventListener('input', () => renderGrid('skillsGrid', currentFilter, searchInput.value));
  searchInput.addEventListener('focus', () => Object.assign(searchInput.style, { borderColor:'var(--violet-500)', background:'rgba(139,92,246,0.08)', boxShadow:'0 0 0 3px rgba(139,92,246,0.15)' }));
  searchInput.addEventListener('blur',  () => Object.assign(searchInput.style, { borderColor:'rgba(255,255,255,0.12)', background:'rgba(255,255,255,0.07)', boxShadow:'none' }));
}

/* ── Toast ── */
window.showToast = msg => {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
};

/* ── Login Form ── */
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', e => {
    e.preventDefault();
    const email = loginForm.querySelector('[name=email]').value.trim();
    const pass  = loginForm.querySelector('[name=password]').value;
    if (!email || !pass) { showToast('⚠️ Please enter your details'); return; }
    const users = SS.get('ss_users') || [];
    const user  = users.find(u => u.email === email && u.password === pass);
    if (!user) { showToast('❌ Incorrect email or password'); return; }
    Auth.login(user);
    showToast('✅ Welcome back, ' + user.firstname + '!');
    setTimeout(() => location.href = 'profile.html', 1200);
  });
}

/* ── Register Form ── */
const registerForm = document.getElementById('registerForm');
if (registerForm) {
  registerForm.addEventListener('submit', e => {
    e.preventDefault();
    const firstname  = registerForm.querySelector('[name=firstname]').value.trim();
    const lastname   = registerForm.querySelector('[name=lastname]').value.trim();
    const email      = registerForm.querySelector('[name=email]').value.trim();
    const pass       = registerForm.querySelector('[name=password]').value;
    const pass2      = registerForm.querySelector('[name=password2]').value;
    const skillOffer = registerForm.querySelector('[name=skill_offer]').value;
    const skillWant  = registerForm.querySelector('[name=skill_want]').value;
    if (!firstname || !email || !pass) { showToast('⚠️ Please fill in all fields'); return; }
    if (pass !== pass2) { showToast('⚠️ Passwords do not match'); return; }
    if (pass.length < 6) { showToast('⚠️ Password is too short'); return; }
    const users = SS.get('ss_users') || [];
    if (users.find(u => u.email === email)) { showToast('⚠️ This email is already registered'); return; }
    const user = { firstname, lastname, email, password: pass, skillOffer, skillWant, joined: new Date().toLocaleDateString('en-US') };
    users.push(user);
    SS.set('ss_users', users);
    Auth.login(user);
    if (SHEETS_URL) sendToSheets({ type: 'register', firstname, lastname, email, skillOffer, skillWant });
    showToast('🎉 Welcome, ' + firstname + '!');
    setTimeout(() => location.href = 'profile.html', 1200);
  });
}

/* ── Logout ── */
document.querySelectorAll('[data-logout]').forEach(btn => btn.addEventListener('click', Auth.logout));

/* ── Active nav ── */
(function() {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(l => { if (l.getAttribute('href') === page) l.classList.add('active'); });
})();

/* ── INIT ── */
document.addEventListener('DOMContentLoaded', () => {
  Auth.updateNav();
  initAddSkillForm();
  initEditProfileForm();
  // Don't overwrite static cards on skills.html
  const isSkillsPage = location.pathname.endsWith('skills.html');
  if (!isSkillsPage) renderGrid('skillsGrid', 'all', '');
  renderGrid('mySkillsGrid', 'all', '');
});