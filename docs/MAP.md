# MAP — `velavant-site` (`velavant.ru`)

## Структура репозитория
- `assets/brand/` — фирменные логотипы и знак Velavant (`velavant_logo_{1024,512,216}.png`, `velavant_mark_512.png`, скопированы из `K:\DEV\brand\velavant\`).
- `assets/projects/` — обложки и оптимизированные скриншоты проектов (`porubezhye/`, `subterra/`).
- `data/site.json` — глобальный конфиг студии (домен `velavant.ru`, `support@velavant.ru`, Telegram, меню, SEO/OG, метаданные RU/EN).
- `data/projects.json` — реестр проектов Velavant (статус `released | in_dev`, описания RU/EN, фичи, скрины, ссылки на сторы, параметры для `/privacy/<slug>/`).
- `src/` — шаблоны HTML (`templates/`), стили (`styles/main.css`), минимальный клиентский JS (`scripts/site.js`: лайтбокс, фильтр/переключатель языка, копирование почты).
- `scripts/build.js` — генератор статики из `data/` + `src/` + `assets/` в `dist/` (включая `CNAME`, `robots.txt`, `sitemap.xml`, `404.html`, `/en/`, `/projects/<slug>/`, `/privacy/<slug>/`, `/support/`, `/press/`).
- `scripts/validate.js` — валидатор собранного `dist/` (внутренние ссылки, обязательные файлы, HTML-экранирование, RU+EN политики, отсутствие упоминаний `balzak`).
- `scripts/serve.js` — локальный HTTP-сервер статики `dist/` (`http://127.0.0.1:4173`).
- `tests/test_site.js` — автотесты генератора, экранирования, маршрутов и валидатора.
- `.github/workflows/deploy.yml` — автодеплой `dist/` на GitHub Pages при пуше в `main`.
- `dev/` — эталонный визуальный макет/якорь этапа 1 (`anchor.html` / `anchor_desktop.png` / `anchor_mobile.png`).
- `docs/` — `VISION.md`, `MAP.md`, `PROJECT_STATE.md`, `ROADMAP.md`, `decisions/`, `tasks/`.

## Команды
- Сборка: `node scripts/build.js`
- Валидация: `node scripts/validate.js`
- Тесты: `node tests/test_site.js`
- Локальный сервер: `node scripts/serve.js` (`http://127.0.0.1:4173`)
