# MAP — `velavant-studio` (`velavant.ru` · медийка и сайт)

## Структура репозитория
- `assets/brand/` — фирменные логотипы, знак и OG-карточка Velavant (`velavant_logo_{1024,512,216}.png`, `velavant_mark_512.png`, `velavant_og_1200x630.jpg`).
- `assets/projects/` — оптимизированные WebP/JPG обложки и скриншоты проектов (`porubezhye/` — 10 файлов `<= 183 КБ`, `crimson-dossier/` — 10 файлов `<= 246 КБ`, `subterra/` — 8 файлов `<= 118 КБ`).
- `data/site.json` — глобальный конфиг студии (домен `velavant.ru`, `support@velavant.ru`, Telegram, меню, SEO/OG, метаданные RU/EN).
- `data/projects.json` — реестр проектов Velavant (`porubezhye`, `crimson-dossier`, `subterra`; статус `released | in_dev`, описания RU/EN, фичи, скрины, ссылки на APK/сторы, `storeBadges`, параметры для `/privacy/<slug>/`).
- `src/` — шаблоны HTML (`templates/layout.js`, `templates/pages.js`), стили (`styles/main.css` — палитра B), клиентский JS (`scripts/site.js`: лайтбокс, мобильное меню, копирование почты).
- `scripts/utils.js` — `escapeHtml`, `sanitizeUrl`, проверка изоляции брендов и файловые утилиты.
- `scripts/build.js` — генератор статики из `data/` + `src/` + `assets/` в `dist/` (17 маршрутов, включая `/terms/` и `/privacy/crimson-dossier/`, + `404.html`, `CNAME`, `.nojekyll`, `robots.txt`, `sitemap.xml`).
- `scripts/validate.js` — валидатор собранного `dist/` (внутренние ссылки, обязательные файлы, HTML-экранирование, RU+EN политики и `/terms/` под 152-ФЗ/GDPR, отсутствие заглушек и упоминаний `balzak`).
- `scripts/serve.js` — локальный HTTP-сервер статики `dist/` (`http://127.0.0.1:4173`).
- `scripts/publish_apk.ps1` — автоматическая загрузка/обновление `Porubezhye.apk` и `CrimsonDossier.apk` в GitHub Releases (`builds`, `--clobber`) через `gh` CLI.
- `tests/test_site.js` — автотесты генератора, экранирования, маршрутов и валидатора.
- `.github/workflows/deploy.yml` — автодеплой `dist/` на GitHub Pages при пуше в `main`.
- `dev/` — эталонный визуальный макет/якорь этапа 1 (`anchor.html` / `anchor_desktop.png` / `anchor_mobile.png`).
- `docs/` — `VISION.md`, `MAP.md`, `PROJECT_STATE.md`, `ROADMAP.md`, `DEPLOY_DNS.md`, `qa_release_2026-12-05.md`, `qa_crimson_dossier_apk_2026-12-05.md`, `decisions/`, `tasks/`.

## Команды
- Сборка: `node scripts/build.js`
- Валидация: `node scripts/validate.js`
- Тесты: `node tests/test_site.js`
- Локальный сервер: `node scripts/serve.js` (`http://127.0.0.1:4173`)
