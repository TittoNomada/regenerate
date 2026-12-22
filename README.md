# Regenerate

Her gün Notion'daki **Özlü Cümleler** sayfasından bir söz ve onu hayata nasıl çevireceğin: tek açıdan açık sözlü bir paragraf, yarın için tek adım ve kendine soracağın bir soru. Her akşam 19:00 civarı telefona ve Mac'e bildirim gelir.

**Site:** https://tittonomada.github.io/regenerate/

## Nasıl çalışıyor

- `data/quotes.json`: Sözler ve yorumları. Yeni söz eklemek için bu dosyaya yeni bir kayıt eklenir.
- `js/pick.js`: Hangi gün hangi sözün geleceğini hesaplar. Site ve bildirim aynı hesabı kullanır. Sözler 5 Aralık 2026'dan itibaren sırayla döner.
- `js/app.js`, `index.html`, `css/`: Site (PWA, Progressive ile aynı yapı). Notlar sadece cihazda saklanır.
- `.github/workflows/notify.yml` ve `scripts/notify.js`: Günün sözünü [ntfy](https://ntfy.sh) ile her akşam tam 19:00'da (İstanbul) gönderir. GitHub'ın zamanlayıcısı saatlerce gecikebildiği için iş gün içinde üç kez çalışır ve bugünün ve yarının bildirimini ntfy'a önceden bırakır. Teslim saatini ntfy tutar. `state/scheduled.json` hangi günlerin bırakıldığını kaydeder, böylece her gün tek bildirim gider. Sözler başa dönmeden 2 gün önce "yeni sözler zamanı" hatırlatması atar.

## Kurulum (bir kez)

1. **ntfy:** Telefona ve istersen Mac'e ntfy uygulamasını kur → **Subscribe to topic** → kanal adını yaz. Kanal adı gizli tutulur, repoda yazmaz.
2. **Secret:** Settings → Secrets and variables → Actions → **New repository secret** → adı `NTFY_TOPIC`, değeri kanal adı.
3. **Pages:** Settings → Pages → Source: **Deploy from a branch**, Branch: `main` / `(root)`.
4. **Test:** Actions → *Günün sözü bildirimi* → **Run workflow**. Birkaç saniye içinde bildirim gelmeli.

## Bilinmesi gerekenler

- Bildirim, bir gün önceden ya da aynı gün 19:00'dan önce ntfy'a bırakılır. GitHub bir günün üç çalışmasını da 19:00'dan sonraya kaydırırsa o günün bildirimi atlanır, ama bu bir gün önceki çalışmalar da kaçmadıkça olmaz.
- Herkese açık repolarda 60 gün commit gelmezse zamanlanmış işler durur. İş her gün kayıt dosyasını güncellediği için bu sorun olmaz.
- Bu repo herkese açık, yani sözler ve yorumlar da herkese açık. Gizli olan tek şey ntfy kanal adı.

## Yeni sözler

Notion'a söz ekle ve Claude'a "Regenerate'i güncelle" de. Yeni sözleri yorumlarıyla birlikte `data/quotes.json`'a ekler. Sürüm numaralarını (`sw.js` VERSION, `app.js` APP_VERSION, `index.html` ve `sw.js` içindeki `?v=`) birlikte artırmayı unutma.
