# PROJECT_STATE — `velavant-studio` (`velavant.ru` · медийка и сайт)

Последнее обновление: `2026-12-05`

## Оперативный срез (NOW / NEXT)
- **NOW (05.12.2026):** **Релизы обновлены (`17` маршрутов, `18` HTML-страниц): обновлено «Порубежье» + добавлен «Crimson Dossier / Алое досье».** Боевой сайт **`https://velavant.ru/`** работает на GitHub Pages (`velavant-studio/velavant-studio`, `Enforce HTTPS`, `301` с `www`) на домене в **SpaceWeb** с почтой **`support@velavant.ru`** ([docs/DEPLOY_DNS.md](DEPLOY_DNS.md)).
  - **«Порубежье»:** убрана неактуальная прямая ссылка на RuStore; добавлены плашка **«На модерации в RuStore · скоро в сторе»** (`RU`) / **«In RuStore review · coming soon»** (`EN`) и главная кнопка **«Скачать APK (Android, ~173 МБ)»** на `https://github.com/velavant-studio/velavant-studio/releases/download/builds/Porubezhye.apk`.
  - **«Crimson Dossier / Алое досье»:** подготовлены 10 оптимизированных ассетов в `assets/projects/crimson-dossier/` (`cover_ru.webp`/`cover_en.webp` `1024×500`, `og.jpg` `1200×630` `245.8 KB`, `icon.webp` `256×256`, 6 чистых портретных скриншотов `648×1356` без спойлеров и статус-бара, все `<= 246 KB`); добавлены страницы `/projects/crimson-dossier/`, `/en/projects/crimson-dossier/` и двуязычная политика `/privacy/crimson-dossier/` (`ru.kravtsov.crimson_dossier`, `0` разрешений, `152-ФЗ` + `GDPR`), кнопка **«Скачать APK (Android, ~62 МБ)»** на `https://github.com/velavant-studio/velavant-studio/releases/download/builds/CrimsonDossier.apk`.
  - **Шаблоны, стили и валидатор:** `renderStoreBadges` + иконка загрузки для `type: "apk"` и дедуп заголовка `/privacy/<slug>/` (`src/templates/pages.js`, `scripts/build.js`); стили `.store-status-badge`/`.store-status-review` в палитре B + `object-position: center top` в портретной галерее (`src/styles/main.css`); строгая проверка `1200×630` у всех `og:image` (`scripts/validate.js`); обновлены `data/site.json` (FAQ, пресс-кит, описания RU/EN) и `tests/test_site.js`.
  - **Позиционирование монетизации (06.12.2026):** со всех витринных страниц, FAQ, пресс-кита и общих политик (`data/site.json`, `data/projects.json`, `src/templates/pages.js`) убраны абсолютные обещания «нет и не будет рекламы / 0 рекламы»; формулировки приведены к «честный геймплей без pay-to-win и таймеров энергии; реклама возможна в разумных и ненавязчивых пределах» (при сохранении честного описания текущих офлайн-сборок на `/privacy/<slug>/`).
  - **Гейт 2 и публикация APK:** `build` (`17 routes`), `validate` (`18 HTML pages, 0 errors`), `tests` (`11/11 PASS`), живой обход `scripts/serve.js` в headless Chrome `24/24` (`1440×900`, `390×844`, `360×800`, `0` ошибок консоли, `0` битых картинок, `0 px` overflow), независимое ревью `claude-opus-5-5-high` (`PASS_WITH_NOTES`, фикс `ogRel` применён). Через `scripts/publish_apk.ps1` (`gh` CLI) опубликован релиз `builds`: `Porubezhye.apk` (`173.3 MB`, `200 OK`) и `CrimsonDossier.apk` (`62.2 MB`, `200 OK`). Отчёт: [docs/qa_crimson_dossier_apk_2026-12-05.md](qa_crimson_dossier_apk_2026-12-05.md).
- **NEXT:**
  1. После прохождения модерации «Порубежья» в RuStore (и/или публикации в AppGallery / GetApps) — добавить прямые ссылки сторов в `data/projects.json` и снять плашку модерации.
  2. Для обновлений APK в будущем — запускать `powershell -ExecutionPolicy Bypass -File scripts/publish_apk.ps1` (перезаписывает ассеты `--clobber` без изменения URL на сайте; можно с `-OnlyPorubezhye` / `-OnlyCrimsonDossier`).

## Реестр временных заглушек (Placeholder Debt)
- ~~`Telegram URL`~~ — **закрыто**: подключён официальный канал `https://t.me/velavant_studio` (и локальный бот-инструмент `K:\DEV\tools\velavant_tg.py` для постинга и выгрузки баг-репортов из чата).
- `Ссылки на магазины приложений`: для «Порубежья» активна прямая загрузка APK (GitHub Releases) + плашка модерации RuStore; для «Crimson Dossier» активна прямая загрузка APK (GitHub Releases). Прямые ссылки на RuStore / Huawei AppGallery / Xiaomi GetApps / Samsung Galaxy Store дописать в `data/projects.json` после публикации карточек. Для «Subterra» (`in_dev`) кнопок сторов нет по контракту.
- Все технические, визуальные, юридические и релизные элементы v1 реализованы без заглушек (`0` lorem ipsum / `TODO`).

## Команды проверки
- `node scripts/build.js` — сборка статики в `dist/`.
- `node scripts/validate.js` — валидация ссылок, SEO/OG (`1200×630`), `CNAME`, веса ассетов и политик конфиденциальности.
- `node tests/test_site.js` — автотесты генератора, безопасности и валидатора (`11/11`).
- `node scripts/serve.js` — локальный просмотр `http://127.0.0.1:4173`.
