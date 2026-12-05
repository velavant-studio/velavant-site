# PROJECT_STATE — `velavant-site` (`velavant.ru`)

Последнее обновление: `2026-12-05`

## Оперативный срез (NOW / NEXT)
- **NOW (05.12.2026):** Завершён **Этап 2** — ядро генератора статики, data-driven конфиги и витрина проектов:
  - Созданы `data/site.json` и `data/projects.json` («Порубежье» + «Subterra», строго без «Бальзак ПЛЮС»), оптимизированы 18 WebP/JPG ассетов в `assets/projects/porubezhye/` и `assets/projects/subterra/` (все `11–183 КБ`, `< 350 КБ`).
  - Реализованы `scripts/utils.js` (`escapeHtml`, `sanitizeUrl`, защита изоляции брендов), `src/styles/main.css` (палитра B 1:1 + стили страниц проектов, мобильного меню и лайтбокса), `src/scripts/site.js`, `src/templates/layout.js`, `src/templates/pages.js`, `scripts/build.js` (13 маршрутов + `404.html`, `CNAME`, `.nojekyll`, `robots.txt`, `sitemap.xml`), `scripts/validate.js`, `scripts/serve.js` и `tests/test_site.js`.
  - Приёмка: `build` (`13 routes`), `validate` (`14 HTML pages, 0 errors`), `tests` (`8/8 PASS`), живой обход `scripts/serve.js` в headless Edge (`1440×900` и `390×844` — `0` ошибок консоли, `0` битых картинок, `0 px` overflow, проверены мобильное меню и лайтбокс, скрины просмотрены через `read_file`).
- **NEXT:** **Этап 3** — полная юридическая редакция двуязычных страниц `/privacy/`, `/privacy/porubezhye/`, `/privacy/subterra/` (под AppGallery, GetApps, Samsung Galaxy Store, RuStore, Google Play и 152-ФЗ) + `/terms/`, расширение `/support/` (FAQ, инструкции по багрепортам) и `/press/` (фактология студии, готовые цитаты/скрины проектов, пакет логотипов) + проверка в `validate.js` и `test_site.js`.
- **Стыки Этапа 2 → Этапа 3:**
  - `data/projects.json` (секции `privacy` и `stores`) — расширять структурированными полями для автогенерации полных политик (дата редакции, список разрешений, передача данных, возрастной рейтинг, контакты оператора) и шаблона для будущих проектов.
  - `src/templates/pages.js`: функции `renderPrivacyIndexPage` (`L442–486`), `renderProjectPrivacyPage` (`L488–520`), `renderSupportPage` (`L522–566`), `renderPressPage` (`L568–634`) — сейчас содержат минимальную рабочую базу без 404; на Этапе 3 наполнить их полным юридическим текстом (RU+EN), добавить `renderTermsPage` (`/terms/`) и FAQ/пресс-кит.
  - `scripts/build.js` (`L128–162`) и `scripts/validate.js` (`L97–112`) — подключить маршрут `/terms/` в генерацию, `sitemap.xml` и обязательные проверки `validateDist`.
  - `src/styles/main.css` (`L756–834`) — базовые классы `.doc-card`, `.bilingual-grid`, `.brand-kit-grid` уже готовы; при необходимости дополнить стилями для `<details>` FAQ и структурированных юридических списков.

## Реестр временных заглушек (Placeholder Debt)
- `Telegram URL`: поле `telegramUrl` в `data/site.json` пока пустое (кнопка корректно скрыта без битой ссылки; заполнить при появлении публичного канала/чата Velavant).
- `Ссылки на сторы`: для «Порубежья» задана ссылка на RuStore (`ru.porubezhye.game`); ссылки на AppGallery/GetApps дописать в `data/projects.json` после публикации. Для «Subterra» (`in_dev`) кнопок сторов нет по контракту.
- `Базовые редакции /privacy/, /support/, /press/` и отсутствие `/terms/`: минимально рабочие страницы без 404; полное юридическое и пресс-наполнение закрывается на Этапе 3.

## Команды проверки
- `node scripts/build.js` — сборка статики в `dist/`.
- `node scripts/validate.js` — валидация ссылок, SEO/OG, `CNAME`, веса ассетов и политик конфиденциальности.
- `node tests/test_site.js` — автотесты генератора, безопасности и валидатора.
- `node scripts/serve.js` — локальный просмотр `http://127.0.0.1:4173`.
