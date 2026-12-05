/* Regenerate: günün sözünü gösterir. Veri: data/quotes.json, gün hesabı: js/pick.js */
(function () {
  'use strict';
  const APP_VERSION = 1;
  const WD = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  const MO = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const $ = (id) => document.getElementById(id);
  const store = {
    get(k, d) { try { const v = localStorage.getItem('regenerate.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('regenerate.' + k, JSON.stringify(v)); } catch (e) {} },
  };

  let quotes = [];
  let current = Pick.todayKey();

  const isKey = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s);
  function fromHash() {
    const h = decodeURIComponent(location.hash.slice(1));
    return isKey(h) && h <= Pick.todayKey() ? h : Pick.todayKey();
  }

  function paint() {
    const [y, m, d] = current.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    const { index, quote } = Pick.pick(quotes, current);
    const today = Pick.todayKey();
    $('wd').textContent = WD[date.getDay()];
    $('my').textContent = MO[m - 1] + ' ' + y;
    $('day').textContent = d;
    $('day').classList.toggle('sun', date.getDay() === 0);
    $('sub').textContent = (current === today ? 'Bugünün sözü' : 'O günün sözü') + ' · ' + (index + 1) + ' / ' + quotes.length;
    $('quote').textContent = '“' + quote.soz + '”';
    $('angle').textContent = quote.aci + ' açısından';
    $('para').textContent = quote.paragraf;
    $('step').textContent = quote.adim;
    $('ask').textContent = quote.soru;
    $('next').disabled = current >= today;
    $('today').disabled = current === today;
    $('note').value = store.get('notes', {})[current] || '';
    document.title = 'Regenerate · ' + d + ' ' + MO[m - 1];
  }

  function show(key, animate) {
    current = key;
    if (location.hash.slice(1) !== key) history.replaceState(null, '', key === Pick.todayKey() ? location.pathname : '#' + key);
    const leaf = $('leaf');
    if (!animate) return paint();
    leaf.classList.add('tear');
    setTimeout(() => { paint(); leaf.classList.remove('tear'); }, 260);
  }

  function go(delta) {
    const k = Pick.shift(current, delta);
    if (k > Pick.todayKey()) return;
    show(k, true);
  }

  function renderAll() {
    const today = Pick.todayKey();
    const ti = Pick.indexFor(today, quotes.length);
    $('all').innerHTML = '';
    quotes.forEach((q, i) => {
      const li = document.createElement('li');
      const label = i === ti ? 'bugün' : i < ti ? (ti - i) + ' gün önce' : (i - ti) + ' gün sonra';
      if (i <= ti) {
        const a = document.createElement('a');
        a.href = '#' + Pick.shift(today, i - ti);
        a.textContent = q.soz;
        li.append(a);
      } else {
        li.append(document.createTextNode(q.soz));
      }
      const s = document.createElement('small');
      s.textContent = ' · ' + q.aci + ' · ' + label;
      li.append(s);
      $('all').append(li);
    });
  }

  $('prev').onclick = () => go(-1);
  $('next').onclick = () => go(1);
  $('today').onclick = () => show(Pick.todayKey(), true);
  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'TEXTAREA') return;
    if (e.key === 'ArrowLeft') go(-1);
    if (e.key === 'ArrowRight') go(1);
  });
  window.addEventListener('hashchange', () => { const k = fromHash(); if (k !== current) show(k, true); });
  $('note').addEventListener('input', () => {
    const n = store.get('notes', {}); n[current] = $('note').value; store.set('notes', n);
  });
  // Uygulama arka planda açık kalıp gün değiştiyse bugüne dön
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && !location.hash && current !== Pick.todayKey()) { show(Pick.todayKey(), false); renderAll(); }
  });

  fetch('data/quotes.json?v=' + APP_VERSION, { cache: 'no-cache' })
    .then((r) => r.json())
    .then((data) => { quotes = data; show(fromHash(), false); renderAll(); })
    .catch(() => { $('quote').textContent = 'Sözler yüklenemedi. İnternet bağlantını kontrol edip tekrar aç.'; });

  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
})();
