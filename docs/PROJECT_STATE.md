# PROJECT_STATE — `velavant-site` (`velavant.ru`)

Последнее обновление: `2026-12-05`

## Оперативный срез (NOW / NEXT)
- **NOW (05.12.2026):** **ПРОДАКШН ЗАПУЩЕН!** Сайт **`https://velavant.ru/`** успешно развёрнут на GitHub Pages (`velavant-studio/velavant-site`, `Enforce HTTPS`, `301` с `www`) на домене в **SpaceWeb** с работающей входящей/исходящей почтой **`support@velavant.ru`** (**ImprovMX** `MX1/MX2` + **Gmail SMTP** + `SPF` + `_dmarc`). Полная боевая схема и таблица DNS зафиксированы в [docs/DEPLOY_DNS.md](DEPLOY_DNS.md).
  - **Проверка продакшена (`200 OK` по HTTPS):** `/`, `/en/`, `/projects/porubezhye/`, `/projects/subterra/`, `/privacy/`, `/privacy/porubezhye/`, `/privacy/subterra/`, `/terms/`, `/support/`, `/press/`, `/assets/brand/velavant_og_1200x630.jpg`.
  - **OpenGraph / Twitter `1200×630`:** фирменная карточка студии `assets/brand/velavant_og_1200x630.jpg` (`60.4 KB`), проектные `porubezhye/og.jpg` (`124.4 KB`) и `subterra/og.jpg` (`30.5 KB`) в точном `1200×630`; zero-dependency парсер `readImageDimensions` (`scripts/utils.js`) + `resolveOgMeta` (`scripts/build.js`).
  - **Доступность и адаптив `360–1440px`:** `--text-muted: #8693AD` (WCAG AA >= `5.2:1`), focus trap (`Tab`/`Shift+Tab`) + `Home`/`End` в лайтбоксе (`src/scripts/site.js`), `@media (max-width: 420px)` (`src/styles/main.css`).
  - **Финальный Гейт 2:** `build` (`14 routes`), `validate` (`15 HTML pages, 0 errors`), `tests` (`11/11 PASS`), живой обход `42/42` (`0` ошибок, `0 px` overflow), независимое ревью `claude-opus-5-5-high` (`PASS_WITH_NOTES`, все 4 замечания закрыты). Отчёт: [docs/qa_release_2026-12-05.md](qa_release_2026-12-05.md).
- **NEXT (новая задача от владельца — перенесено в свежую сессию):**
  1. **«Порубежье» (`data/projects.json` + шаблоны `src/templates/pages.js`):** убрать неактуальную прямую ссылку на RuStore; вместо неё отображать статус/плашку **«На модерации в RuStore · скоро в сторе»** (RU) / **«In RuStore review · coming soon»** (EN) + главную кнопку прямого скачивания **«Скачать APK (Android, ~173 МБ)»** на GitHub Releases (`https://github.com/velavant-studio/velavant-site/releases/download/builds/Porubezhye.apk`).
  2. **Добавить «Crimson Dossier / Алое досье» на `velavant.ru`:** подготовить оптимизированные WebP-ассеты (`<= 350 KB`) и `og.jpg` (`1200×630`) в `assets/projects/crimson-dossier/` из `K:\DEV\crimson_dossier` (обложка `case_01_cover.webp`, чистые скриншоты из `build/qa_stage10_3` без спойлеров); добавить проект в `data/projects.json` (RU + EN, 9 дел, 77 озвучек, 20 мини-игр, 100% офлайн, кнопка **«Скачать APK (Android, ~62 МБ)»** на `https://github.com/velavant-studio/velavant-site/releases/download/builds/CrimsonDossier.apk`, пакет из `K:\DEV\crimson_dossier\android\app\build.gradle.kts` для автогенерации `/privacy/crimson-dossier/`).
  3. **Приёмка:** прогнать `build + validate + test`, живой обход `scripts/serve.js` (`1440×900`, `360×800`) с просмотром скриншотов через `read_file`, закоммитить (и по желанию владельца обновить посты в `@velavant_studio` ссылками на скачивание с `velavant.ru`).
  - **Стыки:** `data/projects.json`, `src/templates/pages.js` (рендер кнопок сторов/APK и плашки статуса модерации), `src/styles/main.css`, `scripts/validate.js` (проверка `1200×630` и нового `/privacy/crimson-dossier/`), `tests/test_site.js`.

## Реестр временных заглушек (Placeholder Debt)
- ~~`Telegram URL`~~ — **закрыто**: подключён официальный канал `https://t.me/velavant_studio` (и локальный бот-инструмент `K:\DEV\tools\velavant_tg.py` для постинга и выгрузки баг-репортов из чата).
- `Ссылки на дополнительные сторы`: для «Порубежья» активна ссылка на RuStore (`ru.porubezhye.game`); ссылки на Huawei AppGallery / Xiaomi GetApps / Samsung Galaxy Store дописать в `data/projects.json` после публикации сборок. Для «Subterra» (`in_dev`) кнопок сторов нет по контракту.
- Все технические, визуальные, юридические и релизные элементы v1 реализованы без заглушек (`0` lorem ipsum / `TODO`).

## Команды проверки
- `node scripts/build.js` — сборка статики в `dist/`.
- `node scripts/validate.js` — валидация ссылок, SEO/OG (`1200×630`), `CNAME`, веса ассетов и политик конфиденциальности.
- `node tests/test_site.js` — автотесты генератора, безопасности и валидатора (`11/11`).
- `node scripts/serve.js` — локальный просмотр `http://127.0.0.1:4173`.
