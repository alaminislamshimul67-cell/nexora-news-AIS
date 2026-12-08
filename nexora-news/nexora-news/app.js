(() => {
  'use strict';
  const CFG = Object.assign({ ONESIGNAL_APP_ID: '', NEWS_URL: 'data/news.json', REFRESH_MINUTES: 30, PAGE_SIZE: 18 }, window.NEXORA_CONFIG || {});
  const CATS = [
    { id: 'all', label: 'Latest' }, { id: 'world', label: 'World' }, { id: 'bangladesh', label: 'Bangladesh' },
    { id: 'technology', label: 'Technology' }, { id: 'science', label: 'Science' }, { id: 'business', label: 'Business' }, { id: 'health', label: 'Health' },
  ];
  const CAT_LABEL = Object.fromEntries(CATS.map((c) => [c.id, c.label]));
  const $ = (s) => document.querySelector(s);
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked */ } },
  };
  const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const S = { items: [], feeds: [], generatedAt: null, cat: 'all', q: '', source: '', range: 'all', savedOnly: false,
    shown: CFG.PAGE_SIZE, saved: store.get('nx.saved', []), lastFetch: 0, loading: true, error: false };
  const push = { OS: null, ready: false };
  let deferredInstall = null;
  let tickerIdx = 0, tickerTimer = null, toastTimer = null;

  // ---------- helpers ----------
  const toast = (msg) => { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.hidden = true), 3600); };
  const ago = (iso) => {
    const m = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
    if (m < 1) return 'Just now'; if (m < 60) return `${m}m ago`;
    const h = Math.round(m / 60); if (h < 24) return `${h}h ago`;
    return `${Math.round(h / 24)}d ago`;
  };
  const fullDate = (iso) => new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
  const isSaved = (id) => S.saved.some((s) => s.id === id);

  // ---------- data ----------
  async function load(manual = false) {
    const btns = [$('#refreshBtn')]; btns.forEach((b) => b.classList.add('spin'));
    try {
      const res = await fetch(`${CFG.NEWS_URL}?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      if (!Array.isArray(data.items)) throw new Error('bad data');
      const seen = new Set(store.get('nx.seen', []));
      const fresh = data.items.filter((i) => i.breaking && !seen.has(i.id));
      S.items = data.items; S.feeds = data.feeds || []; S.generatedAt = data.generatedAt; S.error = false;
      store.set('nx.seen', data.items.map((i) => i.id).slice(0, 400));
      if (seen.size && fresh.length) toast(`⚡ Breaking: ${fresh[0].title.slice(0, 90)}`);
      else if (manual) toast('News is up to date');
    } catch (e) {
      S.error = !S.items.length;
      if (manual) toast(S.items.length ? 'Could not refresh — showing last loaded news' : 'Could not load news');
    }
    S.loading = false; S.lastFetch = Date.now();
    btns.forEach((b) => b.classList.remove('spin'));
    buildSources(); render(); startTicker(); renderSettingsInfo();
  }

  // ---------- filtering & render ----------
  function filtered() {
    const q = S.q.trim().toLowerCase();
    const maxAge = S.range === 'all' ? Infinity : Number(S.range) * 3600e3;
    const pool = S.savedOnly ? S.saved : S.items;
    return pool.filter((i) =>
      (S.cat === 'all' || i.category === S.cat) &&
      (!S.source || i.source === S.source) &&
      (Date.now() - Date.parse(i.publishedAt) <= maxAge || S.savedOnly) &&
      (!q || `${i.title} ${i.summary} ${i.source}`.toLowerCase().includes(q)));
  }

  function card(i, hero) {
    const img = i.image
      ? `<img src="${esc(i.image)}" alt="" loading="${hero ? 'eager' : 'lazy'}" referrerpolicy="no-referrer"><div class="ph" hidden>${esc(i.source)}</div>`
      : `<div class="ph">${esc(i.source)}</div>`;
    return `<article class="card${hero ? ' hero' : ''}" data-id="${esc(i.id)}">
      <div class="media">${img}<span class="cat-tag">${esc(CAT_LABEL[i.category] || i.category)}</span>${i.breaking ? '<span class="badge">BREAKING</span>' : ''}</div>
      <div class="body"><h2><a href="${esc(i.url)}" target="_blank" rel="noopener noreferrer">${esc(i.title)}</a></h2>
        ${i.summary ? `<p>${esc(i.summary)}</p>` : ''}
        <div class="meta"><b>${esc(i.source)}</b><span>•</span><time datetime="${esc(i.publishedAt)}" title="${esc(fullDate(i.publishedAt))}">${ago(i.publishedAt)}</time><span>•</span><span>${esc(fullDate(i.publishedAt))}</span></div></div>
      <div class="card-actions">
        <a class="read" href="${esc(i.url)}" target="_blank" rel="noopener noreferrer">Read</a>
        <button data-act="share">Share</button>
        <button data-act="save" class="${isSaved(i.id) ? 'on' : ''}">${isSaved(i.id) ? '★ Saved' : '☆ Save'}</button>
      </div></article>`;
  }

  function render() {
    const feed = $('#feed');
    $('#savedCount').textContent = S.saved.length;
    $('#savedBtn').setAttribute('aria-pressed', S.savedOnly);
    document.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', c.dataset.cat === S.cat));
    $('#clearSearch').hidden = !S.q;
    const list = filtered();
    updateStatus(list.length);
    if (S.loading) { feed.innerHTML = '<div class="skeleton"></div>'.repeat(6); $('#moreBtn').hidden = true; return; }
    if (S.error) {
      feed.innerHTML = `<div class="empty"><h3>Couldn't load the news</h3><p>Check your connection, or the news feed has not been generated yet.</p><button class="primary" data-act="retry">Try again</button></div>`;
      $('#moreBtn').hidden = true; return;
    }
    if (!list.length) {
      const why = S.savedOnly ? 'You have no saved stories yet. Tap “Save” on any story.' : 'No stories match your search or filters.';
      feed.innerHTML = `<div class="empty"><h3>Nothing here</h3><p>${why}</p><button class="ghost" data-act="reset">Clear filters</button></div>`;
      $('#moreBtn').hidden = true; return;
    }
    const visible = list.slice(0, S.shown);
    const heroIdx = (S.cat === 'all' && !S.q && !S.savedOnly) ? Math.max(0, visible.findIndex((i) => i.image)) : -1;
    const ordered = heroIdx > 0 ? [visible[heroIdx], ...visible.filter((_, k) => k !== heroIdx)] : visible;
    feed.innerHTML = ordered.map((i, k) => card(i, heroIdx >= 0 && k === 0)).join('');
    $('#moreBtn').hidden = list.length <= S.shown;
  }

  function updateStatus(n) {
    const el = $('#status');
    if (!S.generatedAt) { el.textContent = S.loading ? 'Loading latest headlines…' : ''; return; }
    const next = Math.max(0, CFG.REFRESH_MINUTES - Math.floor((Date.now() - S.lastFetch) / 60000));
    el.textContent = `${n} ${n === 1 ? 'story' : 'stories'} · feed updated ${ago(S.generatedAt)} · next check in ~${next} min`;
  }

  function buildSources() {
    const sel = $('#sourceSel'), cur = S.source;
    const names = [...new Set(S.items.map((i) => i.source))].sort((a, b) => a.localeCompare(b));
    sel.innerHTML = '<option value="">All sources</option>' + names.map((n) => `<option ${n === cur ? 'selected' : ''}>${esc(n)}</option>`).join('');
  }

  // ---------- breaking ticker ----------
  function startTicker() {
    clearInterval(tickerTimer);
    const items = S.items.filter((i) => i.breaking).slice(0, 6);
    const bar = $('#breaking');
    if (!items.length) { bar.hidden = true; return; }
    bar.hidden = false;
    const show = () => { const it = items[tickerIdx++ % items.length]; const a = $('#breakingLink'); a.textContent = it.title; a.href = it.url; a.style.animation = 'none'; void a.offsetWidth; a.style.animation = ''; };
    show(); if (items.length > 1) tickerTimer = setInterval(show, 6000);
  }

  // ---------- actions ----------
  async function share(item) {
    const data = { title: item.title, text: `${item.title} — ${item.source}`, url: item.url };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(`${item.title}\n${item.url}`); toast('Link copied'); }
    } catch (e) { if (e && e.name !== 'AbortError') { try { await navigator.clipboard.writeText(item.url); toast('Link copied'); } catch { toast('Could not share'); } } }
  }
  function toggleSave(item) {
    if (isSaved(item.id)) { S.saved = S.saved.filter((s) => s.id !== item.id); toast('Removed from saved'); }
    else { S.saved = [item, ...S.saved].slice(0, 200); toast('Saved to read later'); }
    store.set('nx.saved', S.saved); render();
  }
  function resetFilters() { Object.assign(S, { q: '', source: '', range: 'all', savedOnly: false, cat: 'all', shown: CFG.PAGE_SIZE }); $('#search').value = ''; $('#sourceSel').value = ''; $('#rangeSel').value = 'all'; render(); }

  // ---------- push notifications (OneSignal free plan) ----------
  function initPush() {
    if (!CFG.ONESIGNAL_APP_ID) return;
    window.OneSignalDeferred = window.OneSignalDeferred || [];
    const s = document.createElement('script'); s.src = 'https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js'; s.defer = true; document.head.appendChild(s);
    window.OneSignalDeferred.push(async (OS) => {
      const base = location.pathname.replace(/[^/]*$/, '');
      await OS.init({ appId: CFG.ONESIGNAL_APP_ID, serviceWorkerPath: base.slice(1) + 'sw.js', serviceWorkerParam: { scope: base },
        allowLocalhostAsSecureOrigin: true, notifyButton: { enable: false }, autoResubscribe: true });
      push.OS = OS; push.ready = true;
      OS.User.PushSubscription.addEventListener('change', renderSettingsInfo);
      renderSettingsInfo();
    });
  }
  const pushOn = () => !!(push.ready && push.OS.User.PushSubscription.optedIn);

  async function togglePush() {
    if (!CFG.ONESIGNAL_APP_ID) { toast('Push is not configured yet — add your OneSignal App ID (see SETUP.md)'); return; }
    if (!push.ready) { toast('Notification service is still loading… try again in a moment'); return; }
    const OS = push.OS;
    try {
      if (pushOn()) { await OS.User.PushSubscription.optOut(); toast('Breaking news alerts turned off'); }
      else {
        if (!OS.Notifications.permission) await OS.Notifications.requestPermission();
        if (!OS.Notifications.permission) { toast('Notifications are blocked — allow them in your browser/site settings'); }
        else { await OS.User.PushSubscription.optIn(); toast('Breaking news alerts are ON'); }
      }
    } catch (e) { toast('Could not change alert settings'); }
    renderSettingsInfo();
  }

  async function localTest() {
    if (!('Notification' in window) || !('serviceWorker' in navigator)) { toast('This browser does not support notifications'); return; }
    let perm = Notification.permission;
    if (perm === 'default') perm = await Notification.requestPermission();
    if (perm !== 'granted') { toast('Notifications are blocked for this site'); return; }
    const reg = await navigator.serviceWorker.ready;
    await reg.showNotification('NEXORA NEWS', { body: 'Test alert: notifications work on this device.', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'nexora-test', data: { url: location.href } });
    toast('Test alert sent');
  }

  // ---------- install ----------
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredInstall = e; renderSettingsInfo(); });
  window.addEventListener('appinstalled', () => { deferredInstall = null; toast('NEXORA NEWS installed'); renderSettingsInfo(); });
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  async function install() {
    if (standalone()) { toast('Already installed'); return; }
    if (deferredInstall) { deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; renderSettingsInfo(); return; }
    toast(/iphone|ipad/i.test(navigator.userAgent) ? 'Tap Share → Add to Home Screen' : 'Open the browser menu (⋮) → Install app / Add to Home screen');
  }

  // ---------- settings dialog ----------
  function renderSettingsInfo() {
    const bell = $('#bellDot'); bell.hidden = !pushOn();
    const t = $('#pushToggle'), info = $('#pushInfo');
    if (!CFG.ONESIGNAL_APP_ID) { info.textContent = 'Push alerts are not configured yet. The site owner must add a free OneSignal App ID (see SETUP.md).'; t.textContent = 'Enable alerts'; }
    else if (!push.ready) { info.textContent = 'Loading notification service…'; }
    else if (pushOn()) { info.textContent = 'Alerts are ON. You will get breaking news even when the app is closed.'; t.textContent = 'Turn alerts off'; }
    else { info.textContent = 'Get push alerts for breaking news, even when the app is closed.'; t.textContent = 'Enable alerts'; }
    $('#installBtn').textContent = standalone() ? 'Installed ✓' : 'Install NEXORA NEWS';
    $('#updateInfo').textContent = S.generatedAt ? `Feed generated ${fullDate(S.generatedAt)}. The app re-checks every ${CFG.REFRESH_MINUTES} minutes while open; the server refreshes the feed every 30 minutes.` : 'No feed loaded yet.';
    $('#sourceList').innerHTML = S.feeds.map((f) => `<li><span>${esc(f.source)} · ${esc(CAT_LABEL[f.category] || f.category)}</span><span class="${f.ok ? 'ok' : 'bad'}">${f.ok ? f.count + ' stories' : 'unavailable'}</span></li>`).join('') || '<li>—</li>';
  }

  // ---------- wiring ----------
  function init() {
    $('#chips').innerHTML = CATS.map((c) => `<button class="chip" data-cat="${c.id}" aria-pressed="false">${c.label}</button>`).join('');
    const params = new URLSearchParams(location.search);
    if (CAT_LABEL[params.get('cat')]) S.cat = params.get('cat');
    if (params.get('q')) { S.q = params.get('q'); $('#search').value = S.q; }

    $('#chips').addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (!b) return; S.cat = b.dataset.cat; S.shown = CFG.PAGE_SIZE; render(); });
    let deb; $('#search').addEventListener('input', (e) => { clearTimeout(deb); deb = setTimeout(() => { S.q = e.target.value; S.shown = CFG.PAGE_SIZE; render(); }, 200); });
    $('#clearSearch').addEventListener('click', () => { S.q = ''; $('#search').value = ''; render(); $('#search').focus(); });
    $('#sourceSel').addEventListener('change', (e) => { S.source = e.target.value; S.shown = CFG.PAGE_SIZE; render(); });
    $('#rangeSel').addEventListener('change', (e) => { S.range = e.target.value; S.shown = CFG.PAGE_SIZE; render(); });
    $('#savedBtn').addEventListener('click', () => { S.savedOnly = !S.savedOnly; S.shown = CFG.PAGE_SIZE; render(); });
    $('#moreBtn').addEventListener('click', () => { S.shown += CFG.PAGE_SIZE; render(); });
    $('#refreshBtn').addEventListener('click', () => load(true));
    $('#refreshBtn2').addEventListener('click', () => load(true));
    $('#menuBtn').addEventListener('click', () => { renderSettingsInfo(); $('#settings').showModal(); });
    $('#bellBtn').addEventListener('click', () => { renderSettingsInfo(); $('#settings').showModal(); });
    $('#settings').addEventListener('click', (e) => { if (e.target.id === 'settings') e.target.close(); });
    $('#pushToggle').addEventListener('click', togglePush);
    $('#testBtn').addEventListener('click', localTest);
    $('#installBtn').addEventListener('click', install);
    $('#clearBtn').addEventListener('click', () => { S.saved = []; store.set('nx.saved', []); toast('Saved stories cleared'); render(); });

    $('#feed').addEventListener('click', (e) => {
      const act = e.target.closest('[data-act]'); if (!act) return;
      if (act.dataset.act === 'retry') { S.loading = true; render(); load(true); return; }
      if (act.dataset.act === 'reset') { resetFilters(); return; }
      const id = act.closest('.card')?.dataset.id; const item = [...S.items, ...S.saved].find((i) => i.id === id); if (!item) return;
      if (act.dataset.act === 'share') share(item); if (act.dataset.act === 'save') toggleSave(item);
    });
    // Broken images fall back to a branded placeholder.
    $('#feed').addEventListener('error', (e) => { if (e.target.tagName === 'IMG') { e.target.remove(); const ph = e.target.parentElement?.querySelector('.ph'); if (ph) ph.hidden = false; } }, true);
    document.addEventListener('keydown', (e) => { if (e.key === '/' && document.activeElement.tagName !== 'INPUT') { e.preventDefault(); $('#search').focus(); } });

    // Auto-update every 30 minutes, and when the app is reopened/focused after a while.
    setInterval(() => load(false), CFG.REFRESH_MINUTES * 60e3);
    setInterval(() => updateStatus(filtered().length), 30e3);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - S.lastFetch > 5 * 60e3) load(false); });
    window.addEventListener('online', () => load(false));

    if ('serviceWorker' in navigator) {
      const base = location.pathname.replace(/[^/]*$/, '');
      navigator.serviceWorker.register('sw.js', { scope: base }).catch(() => {});
    }
    render(); load(false); initPush(); renderSettingsInfo();
  }
  init();
})();
