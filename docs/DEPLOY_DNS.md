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

## 6. Текущая боевая схема реализации (`velavant.ru`, запущено 2026-12-05)

| Компонент | Текущая реализация | Примечания |
|-----------|--------------------|------------|
| **Репозиторий и CI/CD** | GitHub Organization `velavant-studio` → `velavant-studio/velavant-studio` (`Public`, ветка `main`) | Автодеплой через `.github/workflows/deploy.yml` (`build → validate → test → Pages`) за ~30 сек после `git push`. Локальный `git config` коммитов: `Velavant <support@velavant.ru>`. |
| **Хостинг и SSL** | **GitHub Pages** (`Source: GitHub Actions`), Custom domain `velavant.ru`, **Enforce HTTPS** включён | `0 ₽/мес`, автоматический Let's Encrypt, редирект `www.velavant.ru → velavant.ru` (`301`). |
| **Регистратор и DNS** | **SpaceWeb** (`ns1/ns2.spaceweb.ru`, `ns3/ns4.spaceweb.pro`) | Ежегодное продление `.ru`. Все DNS-записи управляются в панели SpaceWeb → «Мои домены» → `DNS`. |
| **Входящая почта** | **ImprovMX** (бесплатный тариф) | Алиасы `support@velavant.ru` и `*@velavant.ru` пересылаются на рабочий Gmail владельца (в Gmail настроен фильтр `Кому: @velavant.ru → Никогда не отправлять в спам`). |
| **Исходящая почта** | **Gmail «Отправлять письма как»** (`smtp.gmail.com:587`, TLS + Google App Password) | В Gmail включён режим ответа с адреса получения (`support@velavant.ru`). При необходимости собственного DKIM в будущем можно переключить `MX` на Zoho Free / Timeweb / SpaceWeb. |

### Актуальная таблица DNS-записей `velavant.ru` (в SpaceWeb)

| Поддомен | Тип | Значение | Назначение |
|----------|-----|----------|------------|
| *(пусто / `@`)* | `A` | `185.199.108.153` | GitHub Pages |
| *(пусто / `@`)* | `A` | `185.199.109.153` | GitHub Pages |
| *(пусто / `@`)* | `A` | `185.199.110.153` | GitHub Pages |
| *(пусто / `@`)* | `A` | `185.199.111.153` | GitHub Pages |
| `www` | `CNAME` | `velavant-studio.github.io.` | Редирект `www → velavant.ru` |
| *(пусто / `@`)* | `MX` (10) | `mx1.improvmx.com.` | Входящая почта (ImprovMX) |
| *(пусто / `@`)* | `MX` (20) | `mx2.improvmx.com.` | Резервный MX (ImprovMX) |
| `@` | `TXT` | `v=spf1 include:spf.improvmx.com include:_spf.google.com ~all` | SPF для ImprovMX + исходящей почты через Gmail |
| `_dmarc` | `TXT` | `v=DMARC1; p=none;` | Мягкая политика DMARC |

### Регламент обновления сайта
1. Внести правки (например, в `data/site.json` или `data/projects.json`).
2. Проверить локально: `node scripts/build.js`, `node scripts/validate.js`, `node tests/test_site.js`.
3. Сделать `git commit` и `git push origin main` — GitHub Actions автоматически обновит `https://velavant.ru/`.

