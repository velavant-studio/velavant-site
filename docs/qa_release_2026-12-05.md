# QA-отчёт финального Гейта 2 — `velavant-site` (`velavant.ru`)

Дата: `2026-12-05`
Область: Этап 4 — релизная готовность v1 (адаптив `360–1440px`, доступность WCAG AA / клавиатура, OG/Twitter `1200×630`, GitHub Pages CI `.github/workflows/deploy.yml`, `docs/DEPLOY_DNS.md`).

## 1. Автоматические проверки
- `node scripts/build.js`: **PASS** — собрано `14` маршрутов RU/EN + `404.html`, `CNAME` (`velavant.ru`), `.nojekyll`, `robots.txt`, `sitemap.xml`.
- `node scripts/validate.js`: **PASS** — `15 HTML pages verified, 0 errors` (включая проверку `og:image`, `og:image:width/height/alt`, `twitter:card/image`, существование всех ассетов, RU+EN юридических страниц `152-ФЗ/GDPR`, отсутствие трекеров, заглушек и упоминаний `balzak`).
- `node tests/test_site.js`: **PASS** — `11/11` автотестов (включая `readImageDimensions` для PNG/JPEG/WebP, `1200×630` для всех OG-карточек, XSS-экранирование, изоляцию брендов, автогенерацию политики нового проекта и `serve.js`).

## 2. Живой обход в браузере (headless Microsoft Edge CDP + `scripts/serve.js`)
- Проверены **все 14 маршрутов** (`/`, `/en/`, `/projects/porubezhye/`, `/en/projects/porubezhye/`, `/projects/subterra/`, `/en/projects/subterra/`, `/support/`, `/en/support/`, `/press/`, `/en/press/`, `/privacy/`, `/privacy/porubezhye/`, `/privacy/subterra/`, `/terms/`) + `/nonexistent-404/` на 3 разрешениях (`1440×900`, `390×844`, `360×800`) — **42 проверки**:
  - Ошибки консоли / JS exceptions / сетевые ошибки: **`0`**.
  - Битые изображения (с принудительной прогрузкой `lazy`): **`0`**.
  - Горизонтальное переполнение (`scrollWidth > innerWidth`): **`0 px`** на всех 42 проверках.
- Интерактив и доступность на `360×800`:
  - Мобильное меню `#mobileMenuBtn`: открытие, переключение `aria-expanded` и `aria-label` («Открыть меню» / «Закрыть меню»), закрытие по `Escape` с возвратом фокуса на кнопку, автозакрытие по клику/фокусу вне шапки и при `resize > 720px` — **PASS**.
  - Лайтбокс `#lightbox`: `role="dialog" aria-modal="true"`, автофокус на `#lightboxClose`, клавиши `ArrowRight`, `End` (`6 / 6`), `Home` (`1 / 6`), циклический **focus trap** (`Tab`: `lightboxPrev → lightboxNext → lightboxClose`, `Shift+Tab`: `lightboxNext`), `Escape` с возвратом фокуса на триггер, укладывается в `360px` без обрезки кнопок — **PASS**.
  - Контраст `--text-muted` поднят с `#6C778E` до `#8693AD` (`>= 5.2:1` WCAG AA на тёмных поверхностях).
  - Копирование HEX/почты с toast-уведомлением и нативный `<details>` FAQ — **PASS**.
- Просмотрены скриншоты через `read_file` против `docs/VISION.md`:
  - `assets/brand/velavant_og_1200x630.jpg` (`1200×630`, `60.4 KB`), `assets/projects/porubezhye/og.jpg` (`1200×630`, `124.4 KB`), `assets/projects/subterra/og.jpg` (`1200×630`, `30.5 KB`).
  - Живые скрины `1440×900` (`/`, `/en/`, `/privacy/porubezhye/`) и `360×800` (`/`, `/projects/porubezhye/`, открытый лайтбокс, `/press/`) — строгое соответствие палитре B (Deep Indigo & Cold Steel), без заглушек.

## 3. Независимое ревью `git diff`
- **Ревьюер:** `claude-opus-5-5-high` (однопроходный read-only `swarm` по скиллу `claude-review`).
- **Вердикт:** `PASS_WITH_NOTES` (`0` критичных, `1` важное, `3` минорных).
- **Закрытые замечания:**
  1. `[важно]` `porubezhye/og.jpg` (`1024×500`) и `subterra/og.jpg` (`1200×540`) перерендерены в точные **`1200×630`** (`1.905:1`), проверены через `read_file` и тест `test_site.js`.
  2. `[минор]` `scripts/validate.js`: добавлена явная ошибка при `og:image` без пути ассета (`!ogImgMatch`).
  3. `[минор]` `scripts/build.js`: добавлена проверка `absImg.startsWith(normalizedDistDir + path.sep)` в `resolveOgMeta`.
  4. `[минор]` `scripts/utils.js`: добавлена проверка чанка `IHDR` (`buf.toString("ascii", 12, 16) === "IHDR"`) в PNG-ветке `readImageDimensions`.
- После фиксов повторно прогнаны `build` + `validate` + `test` (`11/11 PASS`, `0` ошибок).

## 4. Итог
Проект **`velavant-site` (`velavant.ru`) v1** готов к публикации на GitHub Pages и привязке домена по инструкции [DEPLOY_DNS.md](DEPLOY_DNS.md).
