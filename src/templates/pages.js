"use strict";

const { escapeHtml, sanitizeUrl, prefixPath } = require("../../scripts/utils");

function renderPillarIcon(iconName) {
  if (iconName === "shield") {
    return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
      <path d="M9 12l2 2 4-4"/>
    </svg>`;
  }
  if (iconName === "device") {
    return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="6" y="2" width="12" height="20" rx="2"/>
      <line x1="12" y1="18" x2="12.01" y2="18"/>
    </svg>`;
  }
  return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z"/>
  </svg>`;
}

function getProjectCover(project, lang) {
  if (lang === "en" && project.assets.coverEn) {
    return sanitizeUrl(project.assets.coverEn);
  }
  return sanitizeUrl(project.assets.coverRu);
}

function renderStoreButtons(project, lang, compact) {
  const stores = (project.stores || []).filter((st) => st.available && sanitizeUrl(st.url));
  return stores
    .map((st) => {
      const url = sanitizeUrl(st.url);
      const label = (st.label && (st.label[lang] || st.label.ru)) || st.id;
      const cls = st.primary ? "btn btn-primary" : "btn btn-secondary";
      const sizeCls = compact ? " btn-sm" : "";
      return `<a class="${cls}${sizeCls}" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>`;
    })
    .join("\n              ");
}

function renderHomePage(site, projects, lang) {
  const t = site.i18n[lang];
  const released = projects.filter((p) => p.status === "released");
  const inDev = projects.filter((p) => p.status !== "released");
  const safeTelegram = sanitizeUrl(site.telegramUrl);

  const releaseCardsHtml = released
    .map((project) => {
      const loc = project[lang];
      const projectUrl = prefixPath(lang, `/projects/${project.slug}/`);
      const privacyUrl = `/privacy/${project.slug}/`;
      const cover = getProjectCover(project, lang);
      const tagsHtml = (loc.tags || [])
        .map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
        .join("\n              ");
      const storeButtons = renderStoreButtons(project, lang, true);

      return `<article class="release-card">
          <div class="release-media">
            <a href="${escapeHtml(projectUrl)}" aria-label="${escapeHtml(loc.title)}">
              <img src="${escapeHtml(cover)}" alt="${escapeHtml(loc.coverAlt || loc.title)}" width="1024" height="500">
            </a>
          </div>

          <div class="release-body">
            <div class="status-row">
              <span class="status-pill status-released">${escapeHtml(loc.statusLabel)}</span>
              <span class="project-genre">${escapeHtml(loc.genre)}</span>
            </div>
            <h3 class="project-title"><a href="${escapeHtml(projectUrl)}">${escapeHtml(loc.title)}</a></h3>
            <p class="project-desc">${escapeHtml(loc.shortDesc)}</p>

            <div class="tag-list">
              ${tagsHtml}
            </div>

            <div class="store-actions">
              ${storeButtons}
              <a class="btn btn-secondary btn-sm" href="${escapeHtml(projectUrl)}">${escapeHtml(t.buttons.details)}</a>
              <a class="btn btn-ghost btn-sm" href="${escapeHtml(privacyUrl)}">${escapeHtml(t.buttons.privacyShort)}</a>
            </div>
            ${loc.storesNote ? `<p class="store-footnote">${escapeHtml(loc.storesNote)}</p>` : ""}
          </div>
        </article>`;
    })
    .join("\n");

  const inDevCardsHtml = inDev
    .map((project) => {
      const loc = project[lang];
      const projectUrl = prefixPath(lang, `/projects/${project.slug}/`);
      const privacyUrl = `/privacy/${project.slug}/`;
      const cover = getProjectCover(project, lang);
      const inset = project.assets.inset ? sanitizeUrl(project.assets.inset) : "";
      const tagsHtml = (loc.tags || [])
        .map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
        .join("\n              ");

      return `<article class="dev-card">
          <div class="dev-media">
            <img class="dev-media-main" src="${escapeHtml(cover)}" alt="${escapeHtml(loc.coverAlt || loc.title)}" loading="lazy">
            ${
              inset
                ? `<div class="dev-media-inset">
              <img src="${escapeHtml(inset)}" alt="${escapeHtml(loc.insetAlt || loc.title)}" loading="lazy">
              <span class="dev-media-inset-label">${escapeHtml(t.projectPage.wipLabel)}</span>
            </div>`
                : ""
            }
          </div>

          <div class="dev-body">
            <div class="status-row">
              <span class="status-pill status-indev">${escapeHtml(loc.statusLabel)}</span>
              <span class="project-genre">${escapeHtml(loc.genre)}</span>
            </div>
            <h3 class="project-title"><a href="${escapeHtml(projectUrl)}">${escapeHtml(loc.title)}</a></h3>
            <p class="project-desc">${escapeHtml(loc.shortDesc)}</p>

            <div class="tag-list">
              ${tagsHtml}
            </div>

            <div class="store-actions">
              <a class="btn btn-secondary btn-sm" href="${escapeHtml(projectUrl)}">${escapeHtml(t.buttons.projectPage)}</a>
              <a class="btn btn-ghost btn-sm" href="${escapeHtml(privacyUrl)}">${escapeHtml(t.buttons.privacyShort)}</a>
            </div>
            ${loc.storesNote ? `<p class="store-footnote">${escapeHtml(loc.storesNote)}</p>` : ""}
          </div>
        </article>`;
    })
    .join("\n");

  const pillarsHtml = t.pillars
    .map(
      (pillar) => `<div class="pillar-card">
            <div class="pillar-icon" aria-hidden="true">
              ${renderPillarIcon(pillar.icon)}
            </div>
            <h3 class="pillar-title">${escapeHtml(pillar.title)}</h3>
            <p class="pillar-text">${escapeHtml(pillar.text)}</p>
          </div>`
    )
    .join("\n");

  const legalLinksHtml = projects
    .map((project) => {
      const loc = project[lang];
      const pathStr = `/privacy/${project.slug}/`;
      return `<a class="legal-link" href="${escapeHtml(pathStr)}">
                <span>${escapeHtml(loc.title)} — Privacy Policy</span>
                <code>${escapeHtml(pathStr)}</code>
              </a>`;
    })
    .join("\n");

  const trustHtml = t.hero.trust
    .map(
      (item) =>
        `<span class="trust-item"><span class="trust-dot"></span><span>${escapeHtml(item)}</span></span>`
    )
    .join("\n            ");

  const telegramBtn = safeTelegram
    ? `<a class="btn btn-ghost btn-sm" href="${escapeHtml(safeTelegram)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t.buttons.telegram)}</a>`
    : "";

  return `    <section class="hero">
      <div class="container hero-grid">
        <div class="hero-copy">
          <div class="eyebrow">
            <svg class="eyebrow-star" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M8 0L9.9 6.1L16 8L9.9 9.9L8 16L6.1 9.9L0 8L6.1 6.1L8 0Z"/>
            </svg>
            <span>${escapeHtml(t.hero.eyebrow)}</span>
          </div>

          <h1 class="hero-title">
            ${escapeHtml(t.hero.titleMain)}<br><span class="accent-text">${escapeHtml(t.hero.titleAccent)}</span>
          </h1>

          <p class="hero-lead">${escapeHtml(t.hero.lead)}</p>

          <div class="hero-cta-row">
            <a class="btn btn-primary" href="#releases">${escapeHtml(t.hero.ctaPrimary)}</a>
            <a class="btn btn-secondary" href="#contacts">${escapeHtml(t.hero.ctaSecondary)}</a>
          </div>

          <div class="hero-trust-row">
            ${trustHtml}
          </div>
        </div>

        <div class="hero-emblem-card">
          <div class="hero-emblem-frame">
            <img src="${escapeHtml(sanitizeUrl(site.brandAssets.logo512))}" alt="${escapeHtml(t.hero.emblemAlt)}" width="512" height="512">
          </div>
          <div class="hero-emblem-caption">
            <span>${escapeHtml(t.hero.emblemLeft)}</span>
            <span>${escapeHtml(t.hero.emblemRight)}</span>
          </div>
        </div>
      </div>
    </section>

    <section class="section" id="releases">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="section-eyebrow">${escapeHtml(t.sections.releasesEyebrow)}</div>
            <h2 class="section-title">${escapeHtml(t.sections.releasesTitle)}</h2>
          </div>
          <p class="section-note">${escapeHtml(t.sections.releasesNote)}</p>
        </div>

        ${releaseCardsHtml}
      </div>
    </section>

    <section class="section" id="in-dev">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="section-eyebrow">${escapeHtml(t.sections.inDevEyebrow)}</div>
            <h2 class="section-title">${escapeHtml(t.sections.inDevTitle)}</h2>
          </div>
          <p class="section-note">${escapeHtml(t.sections.inDevNote)}</p>
        </div>

        ${inDevCardsHtml}
      </div>
    </section>

    <section class="section" id="studio">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="section-eyebrow">${escapeHtml(t.sections.studioEyebrow)}</div>
            <h2 class="section-title">${escapeHtml(t.sections.studioTitle)}</h2>
          </div>
        </div>

        <div class="pillars-grid">
          ${pillarsHtml}
        </div>
      </div>
    </section>

    <section class="section" id="contacts">
      <div class="container">
        <div class="contact-strip" id="legal">
          <div>
            <div class="section-eyebrow">${escapeHtml(t.sections.contactsEyebrow)}</div>
            <h2 class="contact-title">${escapeHtml(t.sections.contactsTitle)}</h2>
            <p class="contact-sub">${escapeHtml(t.sections.contactsSub)}</p>
            <div class="email-pill-group">
              <a class="email-box" href="mailto:${escapeHtml(site.email)}">${escapeHtml(site.email)}</a>
              <button type="button" class="btn btn-secondary btn-sm" data-copy-email="${escapeHtml(site.email)}" data-copied-text="${escapeHtml(t.footer.copiedToast)}">${escapeHtml(t.buttons.copyEmail)}</button>
              <a class="btn btn-ghost btn-sm" href="${escapeHtml(prefixPath(lang, "/press/"))}">${escapeHtml(t.buttons.pressKit)}</a>
              ${telegramBtn}
            </div>
          </div>

          <div class="legal-quick-box">
            <div class="legal-quick-title">${escapeHtml(t.sections.legalTitle)}</div>
            <div class="legal-links">
              <a class="legal-link" href="/privacy/">
                <span>${escapeHtml(t.sections.legalStudio)}</span>
                <code>/privacy/</code>
              </a>
              ${legalLinksHtml}
            </div>
          </div>
        </div>
      </div>
    </section>`;
}

function renderProjectPage(site, project, lang) {
  const t = site.i18n[lang];
  const pp = t.projectPage;
  const loc = project[lang];
  const homeUrl = prefixPath(lang, "/");
  const privacyUrl = `/privacy/${project.slug}/`;
  const cover = getProjectCover(project, lang);
  const statusClass = project.status === "released" ? "status-released" : "status-indev";

  const tagsHtml = (loc.tags || [])
    .map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
    .join("\n            ");

  const storeButtons = renderStoreButtons(project, lang, false);

  const longDescHtml = (loc.longDesc || [])
    .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)
    .join("\n          ");

  const featuresHtml = (loc.features || [])
    .map(
      (feat) => `<article class="feature-card">
            <h3 class="feature-title">${escapeHtml(feat.title)}</h3>
            <p class="feature-text">${escapeHtml(feat.text)}</p>
          </article>`
    )
    .join("\n");

  const screenshots = project.assets.screenshots || [];
  const isPortrait = screenshots.length > 0 && screenshots[0].aspect === "portrait";
  const galleryGridClass = isPortrait ? "gallery-grid gallery-grid-portrait" : "gallery-grid gallery-grid-landscape";

  const galleryItemsHtml = screenshots
    .map((shot, idx) => {
      const src = sanitizeUrl(shot.src);
      const alt = (shot.alt && (shot.alt[lang] || shot.alt.ru)) || loc.title;
      const caption = (shot.caption && (shot.caption[lang] || shot.caption.ru)) || "";
      return `<button type="button" class="gallery-card" data-lightbox-index="${idx}" data-src="${escapeHtml(src)}" data-alt="${escapeHtml(alt)}" data-caption="${escapeHtml(caption)}" aria-label="${escapeHtml(`${t.buttons.openFull}: ${caption || alt}`)}">
            <span class="gallery-thumb">
              <img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" loading="lazy">
            </span>
            ${caption ? `<span class="gallery-caption">${escapeHtml(caption)}</span>` : ""}
          </button>`;
    })
    .join("\n");

  const specsHtml = (loc.systemRequirements || [])
    .map(
      (spec) => `<li class="spec-row">
              <span class="spec-label">${escapeHtml(spec.label)}</span>
              <span class="spec-value">${escapeHtml(spec.value)}</span>
            </li>`
    )
    .join("\n");

  const privacySummary =
    (project.privacy && project.privacy.summary && (project.privacy.summary[lang] || project.privacy.summary.ru)) ||
    "";
  const versionText =
    project.version && typeof project.version === "object"
      ? project.version[lang] || project.version.ru || ""
      : project.version || "";

  return `    <div class="container">
      <nav class="breadcrumbs" aria-label="${escapeHtml(t.aria.breadcrumb)}">
        <a href="${escapeHtml(homeUrl)}">${escapeHtml(pp.home)}</a>
        <span aria-hidden="true">/</span>
        <a href="${escapeHtml(homeUrl)}#releases">${escapeHtml(pp.projects)}</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">${escapeHtml(loc.title)}</span>
      </nav>
    </div>

    <section class="project-hero">
      <div class="container">
        <div class="project-hero-card">
          <div class="project-cover-frame">
            <img src="${escapeHtml(cover)}" alt="${escapeHtml(loc.coverAlt || loc.title)}">
          </div>

          <div>
            <div class="status-row">
              <span class="status-pill ${statusClass}">${escapeHtml(loc.statusLabel)}</span>
              <span class="project-genre">${escapeHtml(loc.genre)}</span>
            </div>
            <h1 class="project-hero-title">${escapeHtml(loc.fullTitle || loc.title)}</h1>
            <p class="project-desc">${escapeHtml(loc.shortDesc)}</p>

            <div class="tag-list">
              ${tagsHtml}
            </div>

            <div class="store-actions">
              ${storeButtons}
              <a class="btn btn-secondary" href="${escapeHtml(privacyUrl)}">${escapeHtml(t.buttons.privacyShort)}</a>
            </div>
            ${loc.storesNote ? `<p class="store-footnote">${escapeHtml(loc.storesNote)}</p>` : ""}
          </div>
        </div>

        <div class="project-meta-strip">
          <div class="meta-tile">
            <div class="meta-tile-label">${escapeHtml(pp.versionLabel)}</div>
            <div class="meta-tile-value">${escapeHtml(versionText)}</div>
          </div>
          <div class="meta-tile">
            <div class="meta-tile-label">${escapeHtml(pp.platformsLabel)}</div>
            <div class="meta-tile-value">${escapeHtml((project.platforms || []).join(" · "))}</div>
          </div>
          <div class="meta-tile">
            <div class="meta-tile-label">${escapeHtml(pp.ageLabel)}</div>
            <div class="meta-tile-value">${escapeHtml(project.ageRating)}</div>
          </div>
          <div class="meta-tile">
            <div class="meta-tile-label">${escapeHtml(pp.packageLabel)}</div>
            <div class="meta-tile-value">${escapeHtml(project.packageId || "—")}</div>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="section-eyebrow">${escapeHtml(loc.title)}</div>
            <h2 class="section-title">${escapeHtml(pp.aboutTitle)}</h2>
          </div>
        </div>
        <div class="prose-panel">
          ${longDescHtml}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="section-eyebrow">${escapeHtml(pp.featuresEyebrow)}</div>
            <h2 class="section-title">${escapeHtml(pp.featuresTitle)}</h2>
          </div>
        </div>
        <div class="features-grid">
          ${featuresHtml}
        </div>
      </div>
    </section>

    <section class="section" id="gallery">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="section-eyebrow">${escapeHtml(pp.galleryEyebrow)}</div>
            <h2 class="section-title">${escapeHtml(pp.galleryTitle)}</h2>
          </div>
          <p class="section-note">${escapeHtml(pp.galleryNote)}</p>
        </div>

        <div class="${galleryGridClass}">
          ${galleryItemsHtml}
        </div>
      </div>
    </section>

    <section class="section" id="specs">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="section-eyebrow">${escapeHtml(pp.specsEyebrow)}</div>
            <h2 class="section-title">${escapeHtml(pp.specsTitle)}</h2>
          </div>
        </div>

        <div class="specs-grid">
          <div class="spec-card">
            <ul class="spec-list">
              ${specsHtml}
            </ul>
          </div>

          <div class="privacy-callout">
            <div>
              <h3>${escapeHtml(pp.privacyBoxTitle)}</h3>
              <p>${escapeHtml(privacySummary)}</p>
            </div>
            <div class="store-actions" style="margin-bottom:0">
              <a class="btn btn-primary btn-sm" href="${escapeHtml(privacyUrl)}">${escapeHtml(pp.privacyBoxCta)}</a>
              <a class="btn btn-ghost btn-sm" href="${escapeHtml(homeUrl)}">${escapeHtml(t.buttons.backHome)}</a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-hidden="true" aria-label="${escapeHtml(pp.galleryTitle)}">
      <div class="lightbox-inner">
        <button type="button" class="lightbox-btn lightbox-close" id="lightboxClose" aria-label="${escapeHtml(t.aria.lightboxClose)}">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <line x1="6" y1="6" x2="18" y2="18"></line>
            <line x1="18" y1="6" x2="6" y2="18"></line>
          </svg>
        </button>

        <div class="lightbox-stage">
          <button type="button" class="lightbox-btn" id="lightboxPrev" aria-label="${escapeHtml(t.aria.lightboxPrev)}">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="15 18 9 12 15 6"></polyline>
            </svg>
          </button>

          <img id="lightboxImg" src="${escapeHtml(screenshots[0] ? sanitizeUrl(screenshots[0].src) : cover)}" alt="${escapeHtml(loc.title)}">

          <button type="button" class="lightbox-btn" id="lightboxNext" aria-label="${escapeHtml(t.aria.lightboxNext)}">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </button>
        </div>

        <div class="lightbox-bar">
          <span id="lightboxCaption"></span>
          <span class="lightbox-counter" id="lightboxCounter"></span>
        </div>
      </div>
    </div>`;
}

function renderPrivacyIndexPage(site, projects) {
  const projectLinksHtml = projects
    .map((p) => {
      const pathStr = `/privacy/${p.slug}/`;
      return `<a class="legal-link" href="${escapeHtml(pathStr)}">
              <span>${escapeHtml(p.ru.title)} / ${escapeHtml(p.en.title)}</span>
              <code>${escapeHtml(pathStr)}</code>
            </a>`;
    })
    .join("\n");

  return `    <section class="page-hero">
      <div class="container">
        <div class="eyebrow">RU + EN · velavant.ru/privacy/</div>
        <h1 class="page-title">Политика конфиденциальности · Privacy Policy</h1>
        <p class="page-lead">Официальная двуязычная страница политики конфиденциальности студии Velavant для сайта velavant.ru и публикаций в магазинах приложений.</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="bilingual-grid">
          <article class="doc-card" id="ru" lang="ru">
            <h2>Русская версия (RU)</h2>
            <p><strong>Оператор:</strong> независимая студия разработки Velavant (velavant.ru).</p>
            <p>Сайт velavant.ru представляет собой статический информационный ресурс: мы не используем файлы cookie, стороннюю веб-аналитику, рекламные пиксели и не собираем персональные данные посетителей.</p>
            <p>При обращении на адрес электронной почты <a href="mailto:${escapeHtml(site.email)}">${escapeHtml(site.email)}</a> ваши сообщения используются исключительно для ответа на запрос поддержки и не передаются третьим лицам.</p>
          </article>

          <article class="doc-card" id="en" lang="en">
            <h2>English Version (EN)</h2>
            <p><strong>Developer:</strong> Velavant Independent Studio (velavant.ru).</p>
            <p>velavant.ru is a static informational website. We do not use cookies, third-party analytics, advertising SDKs, or behavioral trackers, and we do not collect personal data from visitors.</p>
            <p>If you contact us at <a href="mailto:${escapeHtml(site.email)}">${escapeHtml(site.email)}</a>, your message is used solely to reply to your support request and is never sold or shared with third parties.</p>
          </article>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="legal-quick-box">
          <div class="legal-quick-title">Политики проектов / Project Privacy Policies</div>
          <div class="legal-links">
            ${projectLinksHtml}
          </div>
        </div>
      </div>
    </section>`;
}

function renderProjectPrivacyPage(site, project) {
  return `    <section class="page-hero">
      <div class="container">
        <div class="eyebrow">RU + EN · /privacy/${escapeHtml(project.slug)}/</div>
        <h1 class="page-title">${escapeHtml(project.ru.title)} / ${escapeHtml(project.en.title)} — Privacy Policy</h1>
        <p class="page-lead">Пакет / Package ID: <code>${escapeHtml(project.packageId || "—")}</code> · Разработчик / Developer: ${escapeHtml(site.brand)} · Контакт: <a href="mailto:${escapeHtml(site.email)}">${escapeHtml(site.email)}</a></p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="bilingual-grid">
          <article class="doc-card" id="ru" lang="ru">
            <h2>Политика конфиденциальности (RU)</h2>
            <p><strong>Приложение:</strong> ${escapeHtml(project.ru.fullTitle || project.ru.title)} (пакет <code>${escapeHtml(project.packageId || "—")}</code>).</p>
            <p>${escapeHtml(project.privacy.summary.ru)}</p>
            <p><strong>Контакты разработчика:</strong> <a href="mailto:${escapeHtml(site.email)}">${escapeHtml(site.email)}</a> (Velavant, ${escapeHtml(site.domain)}).</p>
          </article>

          <article class="doc-card" id="en" lang="en">
            <h2>Privacy Policy (EN)</h2>
            <p><strong>Application:</strong> ${escapeHtml(project.en.fullTitle || project.en.title)} (package <code>${escapeHtml(project.packageId || "—")}</code>).</p>
            <p>${escapeHtml(project.privacy.summary.en)}</p>
            <p><strong>Developer Contact:</strong> <a href="mailto:${escapeHtml(site.email)}">${escapeHtml(site.email)}</a> (Velavant, ${escapeHtml(site.domain)}).</p>
          </article>
        </div>

        <div class="store-actions" style="margin-top:24px">
          <a class="btn btn-secondary btn-sm" href="/projects/${escapeHtml(project.slug)}/">${escapeHtml(project.ru.title)} (RU)</a>
          <a class="btn btn-secondary btn-sm" href="/en/projects/${escapeHtml(project.slug)}/">${escapeHtml(project.en.title)} (EN)</a>
          <a class="btn btn-ghost btn-sm" href="/privacy/">Все политики / All Policies</a>
        </div>
      </div>
    </section>`;
}

function renderSupportPage(site, projects, lang) {
  const t = site.i18n[lang];
  const isRu = lang === "ru";
  const projectLinksHtml = projects
    .map((p) => {
      const pathStr = `/privacy/${p.slug}/`;
      return `<a class="legal-link" href="${escapeHtml(pathStr)}">
              <span>${escapeHtml(p[lang].title)} — Privacy Policy</span>
              <code>${escapeHtml(pathStr)}</code>
            </a>`;
    })
    .join("\n");

  return `    <section class="page-hero">
      <div class="container">
        <div class="eyebrow">${escapeHtml(t.nav.support)} · ${escapeHtml(site.domain)}</div>
        <h1 class="page-title">${escapeHtml(t.sections.contactsTitle)}</h1>
        <p class="page-lead">${escapeHtml(t.sections.contactsSub)}</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="contact-strip">
          <div>
            <h2 class="contact-title">${escapeHtml(isRu ? "Прямая почта поддержки" : "Direct Support Email")}</h2>
            <p class="contact-sub">${escapeHtml(
              isRu
                ? "Укажите название игры, устройство и описание ситуации — так мы поможем быстрее."
                : "Include the game title, device model, and issue details so we can help faster."
            )}</p>
            <div class="email-pill-group">
              <a class="email-box" href="mailto:${escapeHtml(site.email)}">${escapeHtml(site.email)}</a>
              <button type="button" class="btn btn-secondary btn-sm" data-copy-email="${escapeHtml(site.email)}" data-copied-text="${escapeHtml(t.footer.copiedToast)}">${escapeHtml(t.buttons.copyEmail)}</button>
            </div>
          </div>

          <div class="legal-quick-box">
            <div class="legal-quick-title">${escapeHtml(t.sections.legalTitle)}</div>
            <div class="legal-links">
              <a class="legal-link" href="/privacy/">
                <span>${escapeHtml(t.sections.legalStudio)}</span>
                <code>/privacy/</code>
              </a>
              ${projectLinksHtml}
            </div>
          </div>
        </div>
      </div>
    </section>`;
}

function renderPressPage(site, projects, lang) {
  const t = site.i18n[lang];
  const isRu = lang === "ru";
  const logos = [
    { label: "Logo 1024×1024", src: site.brandAssets.logo1024 },
    { label: "Logo 512×512", src: site.brandAssets.logo512 },
    { label: "Logo 216×216", src: site.brandAssets.logo216 },
    { label: "Mark 512×512", src: site.brandAssets.mark }
  ];

  const logoCards = logos
    .map(
      (item) => `<a class="kit-tile" href="${escapeHtml(sanitizeUrl(item.src))}" download>
          <img src="${escapeHtml(sanitizeUrl(item.src))}" alt="${escapeHtml(`${site.brand} ${item.label}`)}" loading="lazy">
          <div class="kit-tile-meta">
            <span>${escapeHtml(item.label)}</span>
            <span>PNG</span>
          </div>
        </a>`
    )
    .join("\n");

  const projectSummaries = projects
    .map(
      (p) => `<article class="feature-card">
          <h3 class="feature-title">${escapeHtml(p[lang].fullTitle || p[lang].title)}</h3>
          <p class="feature-text">${escapeHtml(p[lang].shortDesc)}</p>
          <div class="store-actions" style="margin-top:16px;margin-bottom:0">
            <a class="btn btn-secondary btn-sm" href="${escapeHtml(prefixPath(lang, `/projects/${p.slug}/`))}">${escapeHtml(t.buttons.projectPage)}</a>
          </div>
        </article>`
    )
    .join("\n");

  return `    <section class="page-hero">
      <div class="container">
        <div class="eyebrow">${escapeHtml(t.nav.press)} · ${escapeHtml(site.brand)}</div>
        <h1 class="page-title">${escapeHtml(isRu ? "Пресс-кит Velavant" : "Velavant Press Kit")}</h1>
        <p class="page-lead">${escapeHtml(
          isRu
            ? "Официальные логотипы студии в финальной палитре Deep Indigo & Cold Steel, описания проектов и прямой контакт для СМИ и обзоров."
            : "Official Velavant studio logos in Deep Indigo & Cold Steel palette, project summaries, and direct press contact."
        )}</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="section-eyebrow">Brand Assets</div>
            <h2 class="section-title">${escapeHtml(isRu ? "Логотипы студии" : "Studio Logos")}</h2>
          </div>
        </div>
        <div class="brand-kit-grid">
          ${logoCards}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="section-eyebrow">${escapeHtml(t.nav.games)}</div>
            <h2 class="section-title">${escapeHtml(isRu ? "Проекты студии" : "Studio Projects")}</h2>
          </div>
        </div>
        <div class="features-grid">
          ${projectSummaries}
        </div>
      </div>
    </section>`;
}

function renderNotFoundPage(site) {
  const nf = site.i18n.ru.notFound;
  return `    <section class="section">
      <div class="container">
        <div class="not-found-box">
          <div class="eyebrow">${escapeHtml(nf.eyebrow)}</div>
          <h1 class="page-title">${escapeHtml(nf.heading)}</h1>
          <p class="page-lead" style="margin:0 auto">${escapeHtml(nf.text)}</p>
          <div class="not-found-actions">
            <a class="btn btn-primary btn-sm" href="/">На главную (RU)</a>
            <a class="btn btn-secondary btn-sm" href="/en/">Home (EN)</a>
            <a class="btn btn-ghost btn-sm" href="/privacy/">Privacy Policy</a>
          </div>
        </div>
      </div>
    </section>`;
}

module.exports = {
  renderHomePage,
  renderProjectPage,
  renderPrivacyIndexPage,
  renderProjectPrivacyPage,
  renderSupportPage,
  renderPressPage,
  renderNotFoundPage
};
