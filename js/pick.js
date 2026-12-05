/*
 * Hangi gün hangi söz: site ve bildirim aynı hesabı kullanır.
 * Tarayıcıda window.Pick, Node'da require('./pick.js').
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Pick = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // İlk sözün geldiği gün. Sözler bu tarihten itibaren sırayla döner.
  const START = '2026-12-05';
  const TZ = 'Europe/Istanbul';

  function utcDays(key) {
    const [y, m, d] = key.split('-').map(Number);
    return Date.UTC(y, m - 1, d) / 864e5;
  }
  function mod(a, n) { return ((a % n) + n) % n; }

  // İstanbul saatine göre bugünün tarihi: YYYY-MM-DD
  function todayKey(now) {
    return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' })
      .format(now || new Date());
  }

  function shift(key, days) {
    const t = new Date((utcDays(key) + days) * 864e5);
    return t.toISOString().slice(0, 10);
  }

  function indexFor(key, count) { return mod(utcDays(key) - utcDays(START), count); }

  function pick(quotes, key) {
    const i = indexFor(key, quotes.length);
    return { index: i, quote: quotes[i] };
  }

  // Sözler başa dönmeden önce kaç gün kaldı (0 = bugün son söz)
  function daysLeft(key, count) { return count - 1 - indexFor(key, count); }

  return { START, TZ, todayKey, shift, indexFor, pick, daysLeft };
});
