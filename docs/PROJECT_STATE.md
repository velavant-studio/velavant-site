# PROJECT_STATE — `velavant-site` (`velavant.ru`)

Последнее обновление: `2026-12-05`

## Оперативный срез (NOW / NEXT)
- **NOW (05.12.2026):** Инициализирован и закоммичен каркас проекта `K:\DEV\velavant-site` (`AGENTS.md`, `CLAUDE.md`, `docs/VISION.md`, `docs/MAP.md`, `docs/ROADMAP.md`, `docs/tasks/_template.md`, бренд-ассеты из `K:\DEV\brand\velavant\`); `VISION.md` и `Critical paths` утверждены владельцем.
- **NEXT:** Этап 1 (`[якорь]`) — собрать эталонный визуальный макет главной страницы `velavant.ru` в `dev/` (палитра Velavant 1D, desktop `1440×900` + mobile `390×844`) и показать скриншоты владельцу.

## Реестр временных заглушек (Placeholder Debt)
- `Telegram URL`: пока не задана финальная ссылка на канал/чат студии Velavant в `data/site.json` (закрыть на Этапе 2–3 при наличии ссылки либо скрывать кнопку, если поле пустое).
- `Ссылки на сторы`: по мере выхода «Порубежья» в AppGallery/GetApps/itch.io и др. дописываются в `data/projects.json` (для `RuStore` ссылка задаётся сразу, для «в разработке» отображается статус без битых кнопок).
- `Скриншоты Subterra / Порубежье`: подобрать реальные оптимизированные скриншоты из репозиториев проектов на Этапе 2.

## Команды проверки
- `node scripts/build.js` — сборка статики в `dist/`.
- `node scripts/validate.js` — валидация ссылок, SEO/OG, `CNAME` и политик конфиденциальности.
- `node tests/test_site.js` — автотесты генератора и валидатора.
- `node scripts/serve.js` — локальный просмотр `http://127.0.0.1:4173`.
