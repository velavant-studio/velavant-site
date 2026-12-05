# Деплой `velavant.ru` на GitHub Pages и настройка DNS

Сайт собирается в статическую папку `dist/` одной командой `node scripts/build.js` без внешних зависимостей и автоматически публикуется на **GitHub Pages** через [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml) при каждом пуше в ветку `main`.

## 1. Первичная публикация репозитория и включение GitHub Pages
1. Создайте репозиторий на GitHub (например, `velavant-site`) и отправьте ветку `main`:
   ```powershell
   git remote add origin https://github.com/<USERNAME>/velavant-site.git
   git push -u origin main
   ```
2. Откройте в GitHub: **Settings → Pages**.
3. В блоке **Build and deployment → Source** выберите **GitHub Actions**.
4. Откройте вкладку **Actions** и дождитесь зелёного прогона workflow **Deploy velavant.ru to GitHub Pages** (он сам выполнит `build.js`, `validate.js`, `test_site.js`, проверит `dist/CNAME` и выложит `dist/`).

## 2. Настройка DNS у регистратора домена `velavant.ru`
В панели управления DNS регистратора (REG.RU / Timeweb / Beget / Cloudflare и т.д.) пропишите следующие записи для корневого домена (`@`) и `www`:

| Тип | Хост (Имя) | Значение | TTL |
|-----|------------|----------|-----|
| `A` | `@` | `185.199.108.153` | `3600` (или Auto) |
| `A` | `@` | `185.199.109.153` | `3600` |
| `A` | `@` | `185.199.110.153` | `3600` |
| `A` | `@` | `185.199.111.153` | `3600` |
| `CNAME` | `www` | `<USERNAME>.github.io.` | `3600` |

*(Опционально — IPv6)*:
- `AAAA` `@` → `2606:50c0:8000::153`
- `AAAA` `@` → `2606:50c0:8001::153`
- `AAAA` `@` → `2606:50c0:8002::153`
- `AAAA` `@` → `2606:50c0:8003::153`

> **Важно:** удалите старые «парковочные» A/AAAA записи регистратора для `@`, иначе выпуск SSL-сертификата Let's Encrypt на GitHub Pages не пройдёт.
> Если используете Cloudflare DNS — ставьте режим **DNS only (серое облако)** на время выпуска сертификата.

## 3. Привязка домена и HTTPS в GitHub Pages
1. Файл `dist/CNAME` со значением `velavant.ru` генерируется автоматически при каждой сборке (`scripts/build.js`).
2. В **Settings → Pages → Custom domain** убедитесь, что указано `velavant.ru`, и дождитесь статуса **DNS check successful** (обновление DNS обычно занимает `5–60` минут).
3. Включите галочку **Enforce HTTPS** (как только GitHub автоматически выпустит сертификат Let's Encrypt).

## 4. Проверка после деплоя
```powershell
nslookup velavant.ru
curl.exe -I https://velavant.ru/
curl.exe -I https://velavant.ru/privacy/porubezhye/
curl.exe -I https://velavant.ru/terms/
```
Ожидаемый ответ: `HTTP/2 200` на всех маршрутах, валидный HTTPS-сертификат и корректное превью OpenGraph (`1200×630`) при отправке ссылки `https://velavant.ru/` в Telegram или VK.

## 5. Почта `support@velavant.ru`
Если почтовый ящик `support@velavant.ru` привязан к этому же домену, **не удаляйте** существующие `MX`, `TXT` (`SPF`, `DKIM`, `DMARC`) записи в зоне DNS — они полностью независимы от `A`-записей GitHub Pages.
