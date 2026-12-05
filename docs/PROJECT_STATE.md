# PROJECT_STATE — `velavant-site` (`velavant.ru`)

Последнее обновление: `2026-12-05`

## Оперативный срез (NOW / NEXT)
- **NOW (05.12.2026):** Завершён **Этап 3** — полная юридическая редакция под все сторы и 152-ФЗ, `/terms/`, центр поддержки с FAQ и пресс-кит:
  - Расширены `data/site.json` (секции `legal`, `brandPalette`, `supportPage`, `pressPage` для RU/EN) и `data/projects.json` (полные поля `privacy` для автогенерации политик любых будущих проектов).
  - Реализованы в `src/templates/pages.js`: полные двуязычные (RU+EN) `/privacy/` (`L526–683`), data-driven `/privacy/<slug>/` (`L685–884`, 8 разделов + паспорт пакета под RuStore, AppGallery, GetApps, Samsung Galaxy Store, Google Play, 152-ФЗ и GDPR), `/terms/` (`L886–1040`), расширенный `/support/` и `/en/support/` (`L1042–1157`: багрепорт-гайд, нативный `<details>` FAQ, блок для модераторов сторов) и `/press/` / `/en/press/` (`L1159–1447`: фактология, копируемые описания, логотипы `1024/512/216/mark`, палитра Deep Indigo & Cold Steel с копированием HEX, скриншоты с лайтбоксом).
  - Обновлены `src/templates/layout.js` (ссылка `/terms/` в футере), `src/scripts/site.js` (`data-copy-text`), `src/styles/main.css` (`L1355–1760` + responsive), `scripts/build.js` (`14 routes` + `404.html`), `scripts/validate.js` (проверки RU+EN, `support@velavant.ru`, `152-ФЗ`/`GDPR`, `packageId`, отсутствие `lorem ipsum`/`TODO:`) и `tests/test_site.js`.
  - Приёмка: `build` (`14 routes`), `validate` (`15 HTML pages, 0 errors`), `tests` (`10/10 PASS`, включая тест автогенерации политики нового проекта), живой обход `scripts/serve.js` в headless Edge (`1440×900` и `390×844` по всем новым маршрутам — `0` ошибок консоли, `0` битых картинок, `0 px` overflow, проверены FAQ, копирование HEX и лайтбокс, скрины просмотрены через `read_file`).
- **NEXT:** **Этап 4** — релизная готовность, адаптив (`360–1440px`), доступность (контраст, `focus-visible`, клавиатурный лайтбокс), OG/Twitter-карточки, `.github/workflows/deploy.yml`, инструкция `docs/DEPLOY_DNS.md` и финальный **Гейт 2** (живой обход всех 14 маршрутов RU/EN + 1 независимое ревью `git diff` через `claude-review` или `role-qa-critic`).
- **Стыки Этапа 3 → Этапа 4:**
  - `src/templates/layout.js` (`L62–147`) — проверить `og:image` (сейчас на общих страницах `logo512.png`, на Этапе 4 можно подготовить/проверить OG-карточку `1200×630` для превью в Telegram/VK) и доступность (`focus-visible`, `aria-label`).
  - `src/styles/main.css` (`L1750–2100`) — аудит адаптива на `360px` (узкие смартфоны), контраста и `focus-visible` по всем компонентам.
  - `src/scripts/site.js` (`L77–168`) — проверка фокус-трапа/клавиатуры в лайтбоксе и мобильном меню.
  - `.github/workflows/deploy.yml` и `docs/DEPLOY_DNS.md` — создать workflow автодеплоя `dist/` на GitHub Pages (с сохранением `CNAME: velavant.ru`) и короткую инструкцию привязки A/CNAME записей у регистратора.

## Реестр временных заглушек (Placeholder Debt)
- `Telegram URL`: поле `telegramUrl` в `data/site.json` пока пустое (кнопка корректно скрыта без битой ссылки; заполнить при появлении публичного канала/чата Velavant).
- `Ссылки на сторы`: для «Порубежья» задана ссылка на RuStore (`ru.porubezhye.game`); ссылки на AppGallery/GetApps дописать в `data/projects.json` после публикации. Для «Subterra» (`in_dev`) кнопок сторов нет по контракту.
- ~~`Базовые редакции /privacy/, /support/, /press/` и отсутствие `/terms/`~~ — **закрыто на Этапе 3** (`0` заглушек в юридическом блоке, поддержке и пресс-ките).

## Команды проверки
- `node scripts/build.js` — сборка статики в `dist/`.
- `node scripts/validate.js` — валидация ссылок, SEO/OG, `CNAME`, веса ассетов и политик конфиденциальности.
- `node tests/test_site.js` — автотесты генератора, безопасности и валидатора.
- `node scripts/serve.js` — локальный просмотр `http://127.0.0.1:4173`.
