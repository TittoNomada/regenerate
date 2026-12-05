/*
 * Günün sözünü ntfy ile gönderir. GitHub Actions her akşam çalıştırır.
 * Gerekli: NTFY_TOPIC (GitHub → Settings → Secrets and variables → Actions)
 * İsteğe bağlı: SITE_URL, DRY_RUN=1 (göndermeden yazdırır), DATE=YYYY-MM-DD (test için)
 */
'use strict';
const fs = require('fs');
const path = require('path');
const Pick = require('../js/pick.js');

const SITE = process.env.SITE_URL || 'https://tittonomada.github.io/regenerate/';
const TOPIC = (process.env.NTFY_TOPIC || '').trim();
const DRY = process.env.DRY_RUN === '1';
const REMIND_DAYS = 2; // sözler başa dönmeden kaç gün önce hatırlatsın

const quotes = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'quotes.json'), 'utf8'));
const key = process.env.DATE || Pick.todayKey();
const { index, quote } = Pick.pick(quotes, key);
const left = Pick.daysLeft(key, quotes.length);

const messages = [{
  title: 'Regenerate',
  body: '“' + quote.soz + '”\n\n' + quote.bildirim,
  click: SITE + '#' + key,
  tags: 'seedling',
}];
if (left === REMIND_DAYS) {
  messages.push({
    title: 'Regenerate: yeni sozler zamani',
    body: 'Sözler ' + left + ' gün sonra başa dönüyor. Notion\'a yeni sözler ekle ve Claude\'a "Regenerate\'i güncelle" de.',
    click: 'https://app.notion.com/p/22b284f09ab9807fa08fdbfc7bdd65ba',
    tags: 'memo',
  });
}

async function send(m) {
  if (DRY) { console.log('--- ' + m.title + '\n' + m.body + '\n(' + m.click + ')'); return; }
  const res = await fetch('https://ntfy.sh/' + encodeURIComponent(TOPIC), {
    method: 'POST',
    headers: { Title: m.title, Click: m.click, Tags: m.tags },
    body: m.body,
  });
  if (!res.ok) throw new Error('ntfy ' + res.status + ': ' + (await res.text()));
}

(async () => {
  console.log(key + ' · söz ' + (index + 1) + '/' + quotes.length + ' · başa dönmeye ' + left + ' gün');
  if (!DRY && !TOPIC) { console.error('NTFY_TOPIC secret ayarlı değil.'); process.exit(1); }
  for (const m of messages) await send(m);
  console.log(DRY ? 'Deneme bitti, bir şey gönderilmedi.' : messages.length + ' bildirim gönderildi.');
})().catch((e) => { console.error(e.message); process.exit(1); });
