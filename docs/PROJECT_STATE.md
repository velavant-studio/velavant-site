# PROJECT_STATE — `velavant-site` (`velavant.ru`)

Последнее обновление: `2026-12-05`

## Оперативный срез (NOW / NEXT)
- **NOW (05.12.2026):** Выполнен Этап 1 (`[якорь]`): собран эталонный макет главной страницы `velavant.ru` в `dev/anchor.html` (палитра 1D `#0A0B0F` / `#0F1014` / `#EEF2F8` / `#9B34F2 -> #EC45B6`, hero с монолитом логотипа Velavant, релизная карточка «Порубежье», карточка «Subterra» в разработке, принципы студии, контакты `support@velavant.ru`, быстрые ссылки `/privacy/*`, живой переключатель `RU / EN`, `0` ошибок консоли и `0 px` горизонтального переполнения на `1440×900` и `390×844`). Сняты рендеры `dev/anchor_desktop.png`, `dev/anchor_desktop_fold.png`, `dev/anchor_mobile.png`, `dev/anchor_mobile_fold.png` — ожидает «ок» владельца.
- **NEXT:** После «ок» владельца (и подтверждения имени бренда) — Этап 2: `data/site.json`, `data/projects.json`, оптимизация ассетов в `assets/projects/`, генератор `scripts/build.js`, валидатор `scripts/validate.js`, локальный сервер `scripts/serve.js`, автотесты `tests/test_site.js`, главная `/`, `/en/` и страницы проектов `/projects/<slug>/`.

## Реестр временных заглушек (Placeholder Debt)
- `Telegram URL`: пока не задана финальная ссылка на канал/чат студии Velavant в `data/site.json` (закрыть на Этапе 2–3 при наличии ссылки либо скрывать кнопку, если поле пустое).
- `Ссылки на сторы`: по мере выхода «Порубежья» в AppGallery/GetApps/itch.io и др. дописываются в `data/projects.json` (для `RuStore` ссылка задаётся сразу, для «в разработке» отображается статус без битых кнопок).
- `Скриншоты Subterra / Порубежье`: подобрать реальные оптимизированные скриншоты из репозиториев проектов на Этапе 2.

## Команды проверки
- `node scripts/build.js` — сборка статики в `dist/`.
- `node scripts/validate.js` — валидация ссылок, SEO/OG, `CNAME` и политик конфиденциальности.
- `node tests/test_site.js` — автотесты генератора и валидатора.
- `node scripts/serve.js` — локальный просмотр `http://127.0.0.1:4173`.
