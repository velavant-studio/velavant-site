"use strict";

const fs = require("node:fs");
const path = require("node:path");

const HTML_ESCAPE_MAP = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
};

function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value).replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch]);
}

function sanitizeUrl(rawUrl) {
  if (typeof rawUrl !== "string") return "";
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";

  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("#") ||
    trimmed.startsWith("./") ||
    trimmed.startsWith("../")
  ) {
    if (trimmed.startsWith("//")) return "";
    return trimmed;
  }

  const lower = trimmed.toLowerCase();
  if (lower.startsWith("https://") || lower.startsWith("mailto:")) {
    return trimmed;
  }

  return "";
}

function assertSafeProjectSlug(slug) {
  if (typeof slug !== "string" || !/^[a-z0-9-]+$/.test(slug)) {
    throw new Error(`Invalid project slug: ${String(slug)}`);
  }
}

function assertNoForbiddenBrand(text, contextLabel) {
  if (typeof text !== "string") return;
  if (/balzak|бальзак/i.test(text)) {
    throw new Error(`Brand isolation violation ("balzak") detected in ${contextLabel}`);
  }
}

function readJsonFile(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  assertNoForbiddenBrand(raw, filePath);
  return JSON.parse(raw);
}

function writeFileEnsuringDir(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, "utf8");
}

function copyDirRecursive(srcDir, dstDir) {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(dstDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const dstPath = path.join(dstDir, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, dstPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, dstPath);
    }
  }
}

function prefixPath(lang, subPath) {
  const clean = subPath.startsWith("/") ? subPath : `/${subPath}`;
  if (lang === "en") {
    return clean === "/" ? "/en/" : `/en${clean}`;
  }
  return clean;
}

module.exports = {
  escapeHtml,
  sanitizeUrl,
  assertSafeProjectSlug,
  assertNoForbiddenBrand,
  readJsonFile,
  writeFileEnsuringDir,
  copyDirRecursive,
  prefixPath
};
