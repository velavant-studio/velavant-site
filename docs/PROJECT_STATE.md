# PROJECT_STATE — `velavant-site` (`velavant.ru`)

Последнее обновление: `2026-12-05`

## Оперативный срез (NOW / NEXT)
- **NOW (05.12.2026):** Завершён и утверждён владельцем **Этап 1 (`[якорь]`)**: утверждена палитра **B — Глубокий Индиго + Холодная Сталь** (`#090B12` / `#0F1014` + `#EEF2F8` / `#A0AABF` + `#5263F5` → `#6E82FF`, `0%` розового и жёлто-голубого), перекрашены все 4 файла бренд-пака Velavant (`velavant_logo_{1024,512,216}.png`, `velavant_mark_512.png`) в `K:\DEV\brand\velavant\` (архив 1D в `_archive_1d/`) и `assets/brand/`, синхронизированы `SecondBrain/20_projects/velavant-brand.md`, `AGENTS.md` и `docs/VISION.md`, обновлены `dev/anchor.html` и рендеры `1440×900` / `390×844` (`0` ошибок консоли, `0 px` переполнения).
- **NEXT:** **Этап 2** — data-driven конфиги `data/site.json` и `data/projects.json` («Порубежье» + «Subterra», строго без «Бальзак ПЛЮС»), оптимизированные ассеты в `assets/projects/`, генератор `scripts/build.js` (`escapeHtml`, `CNAME`, `robots.txt`, `sitemap.xml`, `404.html`), локальный сервер `scripts/serve.js`, валидатор `scripts/validate.js`, автотесты `tests/test_site.js`, главная `/`, `/en/` и страницы проектов `/projects/<slug>/` + живая проверка `1440×900` / `390×844`.
- **Стыки Этапа 1 → Этапа 2:**
  - Токены палитры B зафиксированы в `dev/anchor.html` (`:root`) — перенести 1:1 в `src/styles/main.css`.
  - В `assets/brand/` лежат финальные перекрашенные PNG (`velavant_logo_{1024,512,216}.png`, `velavant_mark_512.png`, фон `#0F1014` пиксель-в-пиксель).
  - Картинки проектов брать из `K:\DEV\porubezhye\build\appgallery_upload\`, `K:\DEV\porubezhye\build\rustore_screenshots\`, `K:\DEV\subterra\scratch_renders\` и `K:\DEV\subterra\client\Builds\VisualAnchors\` с оптимизацией (WebP/PNG `< 350 КБ`).

## Реестр временных заглушек (Placeholder Debt)
- `Telegram URL`: пока не задана финальная ссылка на канал/чат студии Velavant в `data/site.json` (закрыть на Этапе 2–3 при наличии ссылки либо скрывать кнопку, если поле пустое).
- `Ссылки на сторы`: по мере выхода «Порубежья» в AppGallery/GetApps/itch.io и др. дописываются в `data/projects.json` (для `RuStore` ссылка задаётся сразу, для «в разработке» отображается статус без битых кнопок).
- `Скриншоты Subterra / Порубежье`: подобрать реальные оптимизированные скриншоты из репозиториев проектов на Этапе 2.

## Команды проверки
- `node scripts/build.js` — сборка статики в `dist/`.
- `node scripts/validate.js` — валидация ссылок, SEO/OG, `CNAME` и политик конфиденциальности.
- `node tests/test_site.js` — автотесты генератора и валидатора.
- `node scripts/serve.js` — локальный просмотр `http://127.0.0.1:4173`.
