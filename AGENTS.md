# AGENTS.md

Центр медийки и официальный сайт студии разработки **Velavant** (`velavant-studio`, `https://velavant.ru`): публичная витрина игр и проектов, лендинги релизов, раздача официальных APK (GitHub Releases `builds`), пресс-кит, поддержка, двуязычные политики конфиденциальности (RU + EN) для всех сторов, а также публичные тексты и посты для официального Telegram-канала `@velavant_studio` (`K:\DEV\tools\velavant_tg.py`).
Owner: Vladislav Kravtsov. Reply in Russian, address owner in male gender.
Stack: Node.js (zero-dependency static site generator) + чистый HTML5/CSS3/Vanilla JS, деплой на GitHub Pages (`velavant-studio/velavant-studio`, `CNAME: velavant.ru`, автоматический HTTPS).

## Commands
- Build: `node scripts/build.js`
- Lint / Validate: `node scripts/validate.js` (проверка ссылок, i18n RU/EN, `CNAME`, метатегов SEO/OG, структуры `data/*.json`, обязательных `privacy`-страниц)
- Test: `node tests/test_site.js`
- Run PC (локальный предпросмотр): `node scripts/serve.js` (поднимает `dist/` на `http://127.0.0.1:4173`)
- Publish APKs (GitHub Releases `builds`): `powershell -ExecutionPolicy Bypass -File scripts/publish_apk.ps1` (опц. `-OnlyPorubezhye` / `-OnlyCrimsonDossier`)
- Перед сдачей любой пользовательской задачи прогонять `Build + Lint/Validate + Test` + живой запуск `scripts/serve.js` и визуальную проверку скриншотов (desktop `1440×900` + mobile `390×844`) через `read_file` без ошибок консоли.

## Hard rules
- Visual & product fidelity: строго следовать `docs/VISION.md` и утверждённой палитре бренда **Velavant (B — Глубокий Индиго + Холодная Сталь)** (`K:\DEV\brand\velavant\`: глубокий чёрный графит `#090B12`/`#0F1014` + лунная платина и холодная сталь `#EEF2F8`/`#A0AABF` + астрономический индиго/сапфир `#5263F5`→`#6E82FF`; **без розового/мадженты и без жёлто-голубых сочетаний**). Никаких серых «шаблонных» заглушек и lorem ipsum (любые временные заглушки фиксировать в `Placeholder Debt` в `docs/PROJECT_STATE.md`).
- Изоляция брендов: проект **«Бальзак ПЛЮС» (`balzak_plus_mvp`)** на сайт `velavant.ru` **НЕ включать** ни в каком виде (идёт строго отдельно от бренда Velavant).
- Безопасность статики: экранировать все поля из `data/*.json` при рендере HTML (`escapeHtml`), разрешать только безопасные схемы URL (`https://`, `mailto:`, относительные пути), никаких сторонних трекеров, счётчиков и рекламных скриптов (честный ноль сбора данных в соответствии с Privacy Policy).
- Secrets: никогда не хранить в файлах, логах или коммитах. Dependencies: без тяжёлых фреймворков и новых npm-зависимостей без явного согласия владельца.

## Critical paths
- `scripts/build.js` (HTML-генератор, экранирование, генерация `CNAME`, `sitemap.xml`, `robots.txt` и всех RU/EN маршрутов)
- `data/site.json` и `data/projects.json` (единый источник правды по проектам, ссылкам на сторы и контактам)
- Страницы `/privacy/` и `/privacy/<slug>/` (RU + EN юридические документы под требования AppGallery, GetApps, Samsung Galaxy Store, RuStore, Google Play и 152-ФЗ — битые URL или пустой текст блокируют модерацию сборок)
- `.github/workflows/deploy.yml` и `CNAME` (`velavant.ru`, сохранение кастомного домена при каждом деплое)

## Orchestration & Session protocol
- Global rules and executor routing: `~/.gemini/config/rules/global.md` and `K:\DEV\ai-setup\docs\executors_ref.md`.
- Session start: read `docs/MAP.md` (`EndLine: 100`) and top of `docs/PROJECT_STATE.md` (`StartLine: 1, EndLine: 70`); read `docs/VISION.md` при изменении визуала/UX/структуры или при первом открытии.
- Session end: verify build + tests + live preview, update `docs/PROJECT_STATE.md` (and `docs/MAP.md` if structure changed), commit completed task files (no `git push`, Russian message `Модуль: описание`, no AI mentions).
