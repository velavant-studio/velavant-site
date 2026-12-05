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
  readJsonFile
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

  test("buildSite + validateDist pass cleanly in isolated temp dir", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "velavant-site-test-"));
    try {
      const built = buildSite({ rootDir: ROOT_DIR, distDir: tmpDir });
      assert.ok(built.routesCount >= 10, `Expected >= 10 routes, got ${built.routesCount}`);
      assert.equal(fs.readFileSync(path.join(tmpDir, "CNAME"), "utf8").trim(), "velavant.ru");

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

      buildSite({ rootDir: ROOT_DIR, distDir: tmpDir, site, projects: mutated });
      const html = fs.readFileSync(path.join(tmpDir, "index.html"), "utf8");
      assert.ok(!html.includes(`<script>alert("xss")</script>`), "Raw script tag leaked into HTML");
      assert.ok(html.includes(`&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;`));
      assert.ok(!html.includes("javascript:alert(1)"), "Unsafe javascript: URL leaked into HTML");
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
      assert.ok(homeRu.body.includes("Subterra"));

      const homeEn = await httpGet(port, "/en/");
      assert.equal(homeEn.status, 200);
      assert.ok(homeEn.body.includes("Porubezhye"));

      const proj = await httpGet(port, "/projects/porubezhye/");
      assert.equal(proj.status, 200);
      assert.ok(proj.body.includes("Колесо умений"));

      const priv = await httpGet(port, "/privacy/porubezhye/");
      assert.equal(priv.status, 200);
      assert.ok(priv.body.includes('lang="ru"') && priv.body.includes('lang="en"'));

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
