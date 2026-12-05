# Regenerate

Her gün Notion'daki **Özlü Cümleler** sayfasından bir söz ve onu hayata nasıl çevireceğin: tek açıdan açık sözlü bir paragraf, yarın için tek adım ve kendine soracağın bir soru. Her akşam 19:00 civarı telefona ve Mac'e bildirim gelir.

**Site:** https://tittonomada.github.io/regenerate/

## Nasıl çalışıyor

- `data/quotes.json`: Sözler ve yorumları. Yeni söz eklemek için bu dosyaya yeni bir kayıt eklenir.
- `js/pick.js`: Hangi gün hangi sözün geleceğini hesaplar. Site ve bildirim aynı hesabı kullanır. Sözler 5 Aralık 2026'dan itibaren sırayla döner.
- `js/app.js`, `index.html`, `css/`: Site (PWA, Progressive ile aynı yapı). Notlar sadece cihazda saklanır.
- `.github/workflows/notify.yml` ve `scripts/notify.js`: Her gün 19:07'de (İstanbul) günün sözünü [ntfy](https://ntfy.sh) ile gönderir. Sözler başa dönmeden 2 gün önce "yeni sözler zamanı" hatırlatması atar.

## Kurulum (bir kez)

1. **ntfy:** Telefona ve istersen Mac'e ntfy uygulamasını kur → **Subscribe to topic** → kanal adını yaz. Kanal adı gizli tutulur, repoda yazmaz.
2. **Secret:** Settings → Secrets and variables → Actions → **New repository secret** → adı `NTFY_TOPIC`, değeri kanal adı.
3. **Pages:** Settings → Pages → Source: **Deploy from a branch**, Branch: `main` / `(root)`.
4. **Test:** Actions → *Günün sözü bildirimi* → **Run workflow**. Birkaç saniye içinde bildirim gelmeli.

## Bilinmesi gerekenler

- GitHub zamanlanmış işleri yoğun saatlerde birkaç dakika ile bir saate kadar geciktirebilir.
- Herkese açık repolarda 60 gün commit gelmezse zamanlanmış işler durur. İş bunu önlemek için 50 günde bir boş bir commit atar.
- Bu repo herkese açık, yani sözler ve yorumlar da herkese açık. Gizli olan tek şey ntfy kanal adı.

## Yeni sözler

Notion'a söz ekle ve Claude'a "Regenerate'i güncelle" de. Yeni sözleri yorumlarıyla birlikte `data/quotes.json`'a ekler. Sürüm numaralarını (`sw.js` VERSION, `app.js` APP_VERSION, `index.html` ve `sw.js` içindeki `?v=`) birlikte artırmayı unutma.
