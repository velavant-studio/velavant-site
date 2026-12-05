# PROJECT_STATE — `velavant-site` (`velavant.ru`)

Последнее обновление: `2026-12-05`

## Оперативный срез (NOW / NEXT)
- **NOW (05.12.2026):** Завершён **Этап 4** и пройден финальный **Гейт 2** — сайт **`velavant.ru` v1 полностью готов к релизу на GitHub Pages**:
  - **OpenGraph / Twitter `1200×630`:** создана фирменная карточка студии `assets/brand/velavant_og_1200x630.jpg` (`1200×630`, `60.4 KB`), проектные `porubezhye/og.jpg` (`124.4 KB`) и `subterra/og.jpg` (`30.5 KB`) приведены к точным `1200×630`; в `scripts/utils.js` добавлен zero-dependency парсер `readImageDimensions` (PNG с проверкой `IHDR`, JPEG, WebP), в `scripts/build.js` (`resolveOgMeta` с защитой от выхода за `distDir`) и `src/templates/layout.js` добавлены `og:image:width/height/alt`, `twitter:image:alt` и `apple-touch-icon`.
  - **Доступность (a11y) и адаптив `360–1440px`:** `--text-muted` подтянут до `#8693AD` (WCAG AA >= `5.2:1`), добавлены `focus-visible` стили, `animation: none` в `prefers-reduced-motion`, брейкпоинт `@media (max-width: 420px)` и адаптивный лайтбокс на `360px` (`src/styles/main.css`); в `src/scripts/site.js` реализован циклический **focus trap** (`Tab`/`Shift+Tab`) + `Home`/`End` в лайтбоксе, переключение `aria-label` и автозакрытие мобильного меню по клику/фокусу вне шапки и при `resize > 720px`.
  - **CI/CD и DNS:** добавлены `.github/workflows/deploy.yml` (автосборка `build + validate + test + CNAME check` и деплой `dist/` на GitHub Pages) и пошаговая инструкция [docs/DEPLOY_DNS.md](DEPLOY_DNS.md).
  - **Финальный Гейт 2:** `build` (`14 routes`), `validate` (`15 HTML pages, 0 errors`), `tests` (`11/11 PASS`), живой обход `scripts/serve.js` в headless Edge по всем `14` маршрутам на `1440×900`, `390×844` и `360×800` (`42/42` проверки, `0` ошибок консоли, `0` битых картинок, `0 px` overflow, проверен focus trap и меню), просмотр всех скриншотов и OG-карточек через `read_file`, независимое ревью `claude-opus-5-5-high` (`PASS_WITH_NOTES`, все 4 замечания закрыты). Подробный отчёт: [docs/qa_release_2026-12-05.md](qa_release_2026-12-05.md).
- **NEXT:** Релиз v1 готов в репозитории. Дальнейшие действия — на стороне владельца: пуш в GitHub-репозиторий, включение GitHub Pages (`Source: GitHub Actions`) и настройка A/CNAME записей `velavant.ru` по [docs/DEPLOY_DNS.md](DEPLOY_DNS.md). После выхода новых сторов/канала — обновить `data/site.json` / `data/projects.json` и пересобрать.

## Реестр временных заглушек (Placeholder Debt)
- `Telegram URL`: поле `telegramUrl` в `data/site.json` остаётся пустым до запуска публичного канала/чата Velavant (кнопка корректно скрыта без битой ссылки).
- `Ссылки на дополнительные сторы`: для «Порубежья» активна ссылка на RuStore (`ru.porubezhye.game`); ссылки на Huawei AppGallery / Xiaomi GetApps / Samsung Galaxy Store дописать в `data/projects.json` после публикации сборок. Для «Subterra» (`in_dev`) кнопок сторов нет по контракту.
- Все технические, визуальные, юридические и релизные элементы v1 реализованы без заглушек (`0` lorem ipsum / `TODO`).

## Команды проверки
- `node scripts/build.js` — сборка статики в `dist/`.
- `node scripts/validate.js` — валидация ссылок, SEO/OG (`1200×630`), `CNAME`, веса ассетов и политик конфиденциальности.
- `node tests/test_site.js` — автотесты генератора, безопасности и валидатора (`11/11`).
- `node scripts/serve.js` — локальный просмотр `http://127.0.0.1:4173`.
