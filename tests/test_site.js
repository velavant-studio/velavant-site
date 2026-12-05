"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");

const {
  escapeHtml,
  sanitizeUrl,
  assertNoForbiddenBrand,
  readJsonFile,
  readImageDimensions
} = require("../scripts/utils");
const { buildSite } = require("../scripts/build");
const { validateDist } = require("../scripts/validate");
const { createStaticServer } = require("../scripts/serve");

const ROOT_DIR = path.resolve(__dirname, "..");

function httpGet(port, reqPath) {
  return new Promise((resolve, reject) => {
    const req = http.get(
      { hostname: "127.0.0.1", port, path: reqPath },
      (res) => {
        let body = "";
        res.setEncoding("utf8");
        res.on("data", (chunk) => {
          body += chunk;
        });
        res.on("end", () => {
          resolve({ status: res.statusCode, headers: res.headers, body });
        });
      }
    );
    req.on("error", reject);
  });
}

async function runTests() {
  const tests = [];
  const test = (name, fn) => tests.push({ name, fn });

  test("escapeHtml neutralizes HTML and quote payloads", () => {
    assert.equal(
      escapeHtml(`<script>alert("x")</script> & 'ok'`),
      "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &#39;ok&#39;"
    );
    assert.equal(escapeHtml(null), "");
    assert.equal(escapeHtml(undefined), "");
  });

  test("sanitizeUrl allows safe schemes and blocks unsafe vectors", () => {
    assert.equal(sanitizeUrl("https://velavant.ru/privacy/"), "https://velavant.ru/privacy/");
    assert.equal(sanitizeUrl("mailto:support@velavant.ru"), "mailto:support@velavant.ru");
    assert.equal(sanitizeUrl("/projects/porubezhye/"), "/projects/porubezhye/");
    assert.equal(sanitizeUrl("#releases"), "#releases");
    assert.equal(sanitizeUrl("javascript:alert(1)"), "");
    assert.equal(sanitizeUrl("data:text/html,<script>alert(1)</script>"), "");
    assert.equal(sanitizeUrl("http://insecure.example"), "");
    assert.equal(sanitizeUrl("//evil.example/a.js"), "");
  });

  test("assertNoForbiddenBrand rejects balzak mentions", () => {
    assert.throws(() => assertNoForbiddenBrand("Project balzak_plus_mvp", "test"), /Brand isolation/);
    assert.throws(() => assertNoForbiddenBrand("Бальзак ПЛЮС", "test"), /Brand isolation/);
    assert.doesNotThrow(() => assertNoForbiddenBrand("Velavant Porubezhye Subterra", "test"));
  });

  test("readImageDimensions detects PNG, JPEG, and WebP sizes", () => {
    const pngDims = readImageDimensions(path.join(ROOT_DIR, "assets", "brand", "velavant_logo_512.png"));
    assert.deepEqual(pngDims, { width: 512, height: 512 });

    const ogDims = readImageDimensions(path.join(ROOT_DIR, "assets", "brand", "velavant_og_1200x630.jpg"));
    assert.deepEqual(ogDims, { width: 1200, height: 630 });

    const porOg = readImageDimensions(path.join(ROOT_DIR, "assets", "projects", "porubezhye", "og.jpg"));
    assert.deepEqual(porOg, { width: 1200, height: 630 });

    const subOg = readImageDimensions(path.join(ROOT_DIR, "assets", "projects", "subterra", "og.jpg"));
    assert.deepEqual(subOg, { width: 1200, height: 630 });

    const cdOg = readImageDimensions(path.join(ROOT_DIR, "assets", "projects", "crimson-dossier", "og.jpg"));
    assert.deepEqual(cdOg, { width: 1200, height: 630 });

    const webpDims = readImageDimensions(path.join(ROOT_DIR, "assets", "projects", "porubezhye", "icon.webp"));
    assert.ok(webpDims && webpDims.width > 0 && webpDims.height > 0, "Expected valid WebP dimensions");
  });

  test("buildSite + validateDist pass cleanly in isolated temp dir", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "velavant-studio-test-"));
    try {
      const built = buildSite({ rootDir: ROOT_DIR, distDir: tmpDir });
      assert.ok(built.routesCount >= 17, `Expected >= 17 routes, got ${built.routesCount}`);
      assert.equal(fs.readFileSync(path.join(tmpDir, "CNAME"), "utf8").trim(), "velavant.ru");

      const homeHtml = fs.readFileSync(path.join(tmpDir, "index.html"), "utf8");
      assert.ok(homeHtml.includes("velavant_og_1200x630.jpg"), "Home should use 1200x630 OG image");
      assert.ok(homeHtml.includes('property="og:image:width" content="1200"'));
      assert.ok(homeHtml.includes('property="og:image:height" content="630"'));

      const report = validateDist({ rootDir: ROOT_DIR, distDir: tmpDir });
      assert.equal(report.ok, true, `Validation errors: ${report.errors.join("; ")}`);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  test("buildSite escapes XSS payloads injected in project data", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "velavant-xss-test-"));
    try {
      const site = readJsonFile(path.join(ROOT_DIR, "data", "site.json"));
      const projects = readJsonFile(path.join(ROOT_DIR, "data", "projects.json"));
      const mutated = JSON.parse(JSON.stringify(projects));
      mutated[0].ru.shortDesc = `Safe <script>alert("xss")</script> description`;
      mutated[0].stores.push({
        id: "evil",
        available: true,
        primary: false,
        url: "javascript:alert(1)",
        label: { ru: "Evil", en: "Evil" }
      });
      mutated[0].storeBadges = [
        {
          id: "xss-badge",
          tone: "review",
          label: { ru: `<img src=x onerror="alert(1)">`, en: `<img src=x onerror="alert(1)">` }
        }
      ];

      buildSite({ rootDir: ROOT_DIR, distDir: tmpDir, site, projects: mutated });
      const html = fs.readFileSync(path.join(tmpDir, "index.html"), "utf8");
      assert.ok(!html.includes(`<script>alert("xss")</script>`), "Raw script tag leaked into HTML");
      assert.ok(html.includes(`&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;`));
      assert.ok(!html.includes("javascript:alert(1)"), "Unsafe javascript: URL leaked into HTML");
      assert.ok(!html.includes(`<img src=x onerror="alert(1)">`), "Unescaped storeBadge payload leaked into HTML");
      assert.ok(html.includes(`&lt;img src=x onerror=&quot;alert(1)&quot;&gt;`));
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  test("validateDist catches broken internal links and forbidden brand mentions", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "velavant-neg-test-"));
    try {
      buildSite({ rootDir: ROOT_DIR, distDir: tmpDir });
      const indexFile = path.join(tmpDir, "index.html");
      const original = fs.readFileSync(indexFile, "utf8");

      fs.writeFileSync(
        indexFile,
        original.replace("</body>", `<a href="/does-not-exist/">Broken</a><p>Бальзак ПЛЮС</p></body>`),
        "utf8"
      );

      const report = validateDist({ rootDir: ROOT_DIR, distDir: tmpDir });
      assert.equal(report.ok, false);
      assert.ok(report.errors.some((e) => e.includes("/does-not-exist/")));
      assert.ok(report.errors.some((e) => e.includes("Brand isolation")));
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  test("validateDist catches missing EN section and placeholder text on legal pages", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "velavant-legal-neg-test-"));
    try {
      buildSite({ rootDir: ROOT_DIR, distDir: tmpDir });
      const termsFile = path.join(tmpDir, "terms", "index.html");
      const original = fs.readFileSync(termsFile, "utf8");
      fs.writeFileSync(
        termsFile,
        original.replace(/lang="en"/gi, 'lang="xx"').replace("</body>", "<p>Lorem ipsum TODO: fill</p></body>"),
        "utf8"
      );

      const report = validateDist({ rootDir: ROOT_DIR, distDir: tmpDir });
      assert.equal(report.ok, false);
      assert.ok(report.errors.some((e) => e.includes("both RU and EN")));
      assert.ok(report.errors.some((e) => e.includes("Placeholder text")));
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  test("data-driven privacy template auto-generates valid RU+EN policy for new projects", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "velavant-newproj-test-"));
    try {
      const site = readJsonFile(path.join(ROOT_DIR, "data", "site.json"));
      const projects = readJsonFile(path.join(ROOT_DIR, "data", "projects.json"));
      const extended = JSON.parse(JSON.stringify(projects));
      const base = JSON.parse(JSON.stringify(projects[0]));
      base.slug = "iron-horizon";
      base.order = 3;
      base.packageId = "ru.velavant.ironhorizon";
      base.ru.title = "Железный горизонт";
      base.ru.fullTitle = "Железный горизонт";
      base.en.title = "Iron Horizon";
      base.en.fullTitle = "Iron Horizon";
      base.privacy = {
        collectsData: false,
        offlineOnly: true,
        hasAccounts: false,
        hasAds: false,
        hasIap: false,
        hasThirdPartySdk: false,
        permissionsCount: 0,
        summary: {
          ru: "Тестовая автономная игра без сбора данных.",
          en: "Test offline title with zero data collection."
        }
      };
      extended.push(base);

      buildSite({ rootDir: ROOT_DIR, distDir: tmpDir, site, projects: extended });
      const privHtml = fs.readFileSync(path.join(tmpDir, "privacy", "iron-horizon", "index.html"), "utf8");
      assert.ok(privHtml.includes("ru.velavant.ironhorizon"));
      assert.ok(privHtml.includes('lang="ru"') && privHtml.includes('lang="en"'));
      assert.ok(privHtml.includes("152-ФЗ") && privHtml.includes("GDPR"));

      const report = validateDist({ rootDir: ROOT_DIR, distDir: tmpDir, site, projects: extended });
      assert.equal(report.ok, true, `Auto-generated project validation failed: ${report.errors.join("; ")}`);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  test("serve.js serves built routes, 404 page, and blocks path traversal", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "velavant-srv-test-"));
    const server = createStaticServer(tmpDir);
    try {
      buildSite({ rootDir: ROOT_DIR, distDir: tmpDir });
      await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
      const { port } = server.address();

      const homeRu = await httpGet(port, "/");
      assert.equal(homeRu.status, 200);
      assert.ok(homeRu.body.includes("Порубежье"));
      assert.ok(homeRu.body.includes("Crimson Dossier"));
      assert.ok(homeRu.body.includes("Subterra"));
      assert.ok(homeRu.body.includes("На модерации в RuStore · скоро в сторе"));
      assert.ok(homeRu.body.includes("https://github.com/velavant-studio/velavant-studio/releases/download/builds/Porubezhye.apk"));
      assert.ok(homeRu.body.includes("https://github.com/velavant-studio/velavant-studio/releases/download/builds/CrimsonDossier.apk"));
      assert.ok(!homeRu.body.includes("rustore.ru/catalog/app/ru.porubezhye.game"), "Outdated direct RuStore link should be removed");

      const homeEn = await httpGet(port, "/en/");
      assert.equal(homeEn.status, 200);
      assert.ok(homeEn.body.includes("Porubezhye"));
      assert.ok(homeEn.body.includes("Crimson Dossier"));
      assert.ok(homeEn.body.includes("In RuStore review · coming soon"));
      assert.ok(homeEn.body.includes("Download APK (Android, ~173 MB)"));
      assert.ok(homeEn.body.includes("Download APK (Android, ~62 MB)"));

      const proj = await httpGet(port, "/projects/porubezhye/");
      assert.equal(proj.status, 200);
      assert.ok(proj.body.includes("Колесо умений"));
      assert.ok(proj.body.includes("На модерации в RuStore · скоро в сторе"));
      assert.ok(proj.body.includes("Porubezhye.apk"));

      const cdProj = await httpGet(port, "/projects/crimson-dossier/");
      assert.equal(cdProj.status, 200);
      assert.ok(cdProj.body.includes("Алая Пломба"));
      assert.ok(cdProj.body.includes("CrimsonDossier.apk"));
      assert.ok(cdProj.body.includes("ru.kravtsov.crimson_dossier"));

      const cdPriv = await httpGet(port, "/privacy/crimson-dossier/");
      assert.equal(cdPriv.status, 200);
      assert.ok(cdPriv.body.includes('lang="ru"') && cdPriv.body.includes('lang="en"'));
      assert.ok(cdPriv.body.includes("ru.kravtsov.crimson_dossier") && cdPriv.body.includes("152-ФЗ") && cdPriv.body.includes("GDPR"));

      const priv = await httpGet(port, "/privacy/porubezhye/");
      assert.equal(priv.status, 200);
      assert.ok(priv.body.includes('lang="ru"') && priv.body.includes('lang="en"'));
      assert.ok(priv.body.includes("ru.porubezhye.game") && priv.body.includes("152-ФЗ"));

      const terms = await httpGet(port, "/terms/");
      assert.equal(terms.status, 200);
      assert.ok(terms.body.includes('lang="ru"') && terms.body.includes('lang="en"'));

      const support = await httpGet(port, "/support/");
      assert.equal(support.status, 200);
      assert.ok(support.body.includes("faq-item") && support.body.includes("support@velavant.ru"));

      const press = await httpGet(port, "/press/");
      assert.equal(press.status, 200);
      assert.ok(press.body.includes("velavant_logo_1024.png") && press.body.includes("Deep Indigo"));

      const missing = await httpGet(port, "/no-such-route/");
      assert.equal(missing.status, 404);
      assert.ok(missing.body.includes("404"));

      const traversal = await httpGet(port, "/..%2fAGENTS.md");
      assert.equal(traversal.status, 403);
    } finally {
      await new Promise((resolve) => server.close(resolve));
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  test("real project dist/ passes validateDist", () => {
    buildSite({ rootDir: ROOT_DIR });
    const report = validateDist({ rootDir: ROOT_DIR });
    assert.equal(report.ok, true, `Real dist errors: ${report.errors.join("; ")}`);
  });

  let passed = 0;
  for (const t of tests) {
    try {
      await t.fn();
      passed += 1;
      console.log(`PASS: ${t.name}`);
    } catch (err) {
      console.error(`FAIL: ${t.name}`);
      console.error(err);
      process.exitCode = 1;
    }
  }
  console.log(`\nTests summary: ${passed}/${tests.length} passed.`);
}

runTests();
