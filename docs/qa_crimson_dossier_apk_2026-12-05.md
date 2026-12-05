# QA-отчёт: прямое скачивание APK, статус модерации RuStore и Crimson Dossier (`2026-12-05`)

## Область изменений
- **«Порубежье» (`data/projects.json`):** удалена неактуальная прямая ссылка на RuStore; добавлена плашка статуса **«На модерации в RuStore · скоро в сторе»** (`RU`) / **«In RuStore review · coming soon»** (`EN`) и главная кнопка **«Скачать APK (Android, ~173 МБ)»** (`https://github.com/velavant-studio/velavant-site/releases/download/builds/Porubezhye.apk`).
- **«Crimson Dossier / Алое досье»:** подготовлены 10 оптимизированных ассетов (`assets/projects/crimson-dossier/`: `cover_ru.webp`/`cover_en.webp` `1024×500`, `og.jpg` `1200×630` `245.8 KB`, `icon.webp` `256×256`, 6 чистых портретных скриншотов `648×1356` без статус-бара Android и спойлеров, все `<= 246 KB`); добавлены маршруты `/projects/crimson-dossier/`, `/en/projects/crimson-dossier/` и `/privacy/crimson-dossier/` (`ru.kravtsov.crimson_dossier`, `0` разрешений, `152-ФЗ` + `GDPR`), кнопка **«Скачать APK (Android, ~62 МБ)»** (`https://github.com/velavant-studio/velavant-site/releases/download/builds/CrimsonDossier.apk`).
- **Шаблоны, стили, валидатор и тесты:** `renderStoreBadges` + иконка скачивания APK и дедуп заголовка `/privacy/<slug>/` (`src/templates/pages.js`, `scripts/build.js`); стили `.store-status-badge`/`.store-status-review` в палитре Velavant B и `object-position: center top` в портретной галерее (`src/styles/main.css`); проверка фактических `1200×630` у `og:image` (`scripts/validate.js`); расширены `data/site.json` и `tests/test_site.js`.

## Пройденные проверки
1. **Сборка:** `node scripts/build.js` — `17 routes -> dist/`.
2. **Валидация:** `node scripts/validate.js` — `18 HTML pages verified, 0 errors` (включая `1200×630` OG, `<= 350 KB` ассетов, RU+EN `152-ФЗ`/`GDPR`, 0 трекеров, 0 упоминаний `balzak`).
3. **Автотесты:** `node tests/test_site.js` — `11/11 PASS` (включая XSS-экранирование `storeBadges`, удаление старой RuStore-ссылки, наличие APK-ссылок, `crimson-dossier/og.jpg` `1200×630`, `/projects/crimson-dossier/` и `/privacy/crimson-dossier/`).
4. **Живой обход (`scripts/serve.js` + headless Chrome CDP):** `24/24 PASS` по маршрутам `/`, `/en/`, `/projects/porubezhye/`, `/projects/crimson-dossier/`, `/en/projects/crimson-dossier/`, `/privacy/crimson-dossier/`, `/support/`, `/press/` на `1440×900`, `390×844`, `360×800` (`0` ошибок консоли, `0` битых картинок, `0 px` горизонтального переполнения).
5. **Визуальная приёмка скриншотов (`read_file`):** проверены витрина релизов, страницы «Порубежья» и «Crimson Dossier», портретная галерея, `/privacy/crimson-dossier/` и мобильные экраны `390×844` / `360×800`. Обнаружен и устранён дубль заголовка `Crimson Dossier / Crimson Dossier — Privacy Policy`.
6. **Независимое ревью `git diff`:** `claude-opus-5-5-high` (`swarm` via `claude-review`) — `VERDICT: PASS_WITH_NOTES`:
   - `[минор]` `scripts/validate.js:169` — отрезание `?query`/`#hash` из `ogImgMatch[1]` перед `readImageDimensions` — **исправлено**.
   - `[важно]` (предусловие деплоя) — релиз `builds` на GitHub Releases (`Porubezhye.apk`, `CrimsonDossier.apk`) сейчас отдаёт `404` и должен быть опубликован владельцем **до** `git push origin main`.
