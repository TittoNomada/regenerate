/*
 * Günün sözünü ntfy ile tam 19:00'da (İstanbul) gönderir.
 *
 * GitHub'ın zamanlayıcısı saatlerce gecikebildiği için bildirimi o anda göndermiyoruz:
 * iş gün içinde birkaç kez çalışır ve bugünün ve yarının bildirimini ntfy'a
 * "şu saatte teslim et" diye önceden bırakır (ntfy.sh en fazla 3 gün önceden kabul eder).
 * Hangi günlerin bırakıldığı state/scheduled.json'da tutulur, böylece hiçbir gün iki kez gitmez.
 *
 * Gerekli: NTFY_TOPIC (GitHub → Settings → Secrets and variables → Actions)
 * İsteğe bağlı: SITE_URL, DRY_RUN=1 (göndermeden yazdırır), NOW=ISO-tarih (test için)
 */
'use strict';
const fs = require('fs');
const path = require('path');
const Pick = require('../js/pick.js');

const SITE = process.env.SITE_URL || 'https://tittonomada.github.io/regenerate/';
const TOPIC = (process.env.NTFY_TOPIC || '').trim();
const DRY = process.env.DRY_RUN === '1';
const HOUR_UTC = 16;          // 19:00 İstanbul (UTC+3, yaz saati yok)
const MIN_LEAD_MS = 2 * 60e3; // teslim saatine 2 dakikadan az kaldıysa o günü atla
const REMIND_DAYS = 2;        // sözler başa dönmeden kaç gün önce hatırlatsın
const STATE = path.join(__dirname, '..', 'state', 'scheduled.json');

const quotes = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'quotes.json'), 'utf8'));
const now = process.env.NOW ? new Date(process.env.NOW) : new Date();

function deliverAt(key) {
  const [y, m, d] = key.split('-').map(Number);
  return Date.UTC(y, m - 1, d, HOUR_UTC, 0, 0);
}

function messagesFor(key) {
  const { quote } = Pick.pick(quotes, key);
  const out = [{
    title: 'Regenerate',
    body: '“' + quote.soz + '”\n\n' + quote.bildirim,
    click: SITE + '#' + key,
    tags: 'seedling',
  }];
  const left = Pick.daysLeft(key, quotes.length);
  if (left === REMIND_DAYS) {
    out.push({
      title: 'Regenerate: yeni sozler zamani',
      body: 'Sözler ' + left + ' gün sonra başa dönüyor. Notion\'a yeni sözler ekle ve Claude\'a "Regenerate\'i güncelle" de.',
      click: 'https://app.notion.com/p/22b284f09ab9807fa08fdbfc7bdd65ba',
      tags: 'memo',
    });
  }
  return out;
}

async function send(m, at) {
  const when = new Date(at).toISOString();
  if (DRY) { console.log('--- ' + when + ' · ' + m.title + '\n' + m.body + '\n(' + m.click + ')'); return; }
  const res = await fetch('https://ntfy.sh/' + encodeURIComponent(TOPIC), {
    method: 'POST',
    headers: { Title: m.title, Click: m.click, Tags: m.tags, At: String(Math.floor(at / 1000)) },
    body: m.body,
  });
  if (!res.ok) throw new Error('ntfy ' + res.status + ': ' + (await res.text()));
}

(async () => {
  if (!DRY && !TOPIC) { console.error('NTFY_TOPIC secret ayarlı değil.'); process.exit(1); }
  let state = {};
  try { state = JSON.parse(fs.readFileSync(STATE, 'utf8')); } catch (e) {}

  const today = Pick.todayKey(now);
  for (const key of [today, Pick.shift(today, 1)]) {
    const at = deliverAt(key);
    if (state[key]) { console.log(key + ': zaten bırakılmış'); continue; }
    if (at - now.getTime() < MIN_LEAD_MS) { console.log(key + ': saati geçmiş, atlandı'); continue; }
    for (const m of messagesFor(key)) await send(m, at);
    state[key] = now.toISOString();
    console.log(key + ': 19:00 için bırakıldı');
  }

  // Bir haftadan eski kayıtları temizle
  const cutoff = Pick.shift(today, -7);
  for (const k of Object.keys(state)) if (k < cutoff) delete state[k];
  if (!DRY) {
    fs.mkdirSync(path.dirname(STATE), { recursive: true });
    fs.writeFileSync(STATE, JSON.stringify(state, null, 2) + '\n');
  }
})().catch((e) => { console.error(e.message); process.exit(1); });
