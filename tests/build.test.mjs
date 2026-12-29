import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { validateCatalog } from "../tools/validate-catalog.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const repoCatalog = JSON.parse(readFileSync(`${root}extensions.json`, "utf8"));

function makeCatalog(overrides = {}) {
  return {
    groups: [
      {
        title: "Test group",
        extensions: [
          {
            id: "sample-ext",
            name: "Sample Extension",
            light: "#1d2a44",
            dark: "#e6a54a",
            tagline: "Sample tagline.",
            what: "Does one thing.",
            where: "On any site.",
            ...overrides,
          },
        ],
      },
    ],
  };
}

test("validateCatalog accepts the repository extensions.json", () => {
  assert.doesNotThrow(() => validateCatalog(repoCatalog));
});

test("validateCatalog rejects invalid extension ids", () => {
  for (const invalidId of ["bad id", "../evil", '"><script>', "Upper-Case", "-leading", "trailing-", ""]) {
    assert.throws(
      () => validateCatalog(makeCatalog({ id: invalidId })),
      /id/i,
      `Expected invalid id ${JSON.stringify(invalidId)} to throw`,
    );
  }
});

test("validateCatalog rejects duplicate extension ids across groups", () => {
  const duplicateCatalog = {
    groups: [
      {
        title: "Group A",
        extensions: [
          {
            id: "plot-armor",
            name: "Plot Armor",
            light: "#1d2a44",
            dark: "#e6a54a",
          },
        ],
      },
      {
        title: "Group B",
        extensions: [
          {
            id: "plot-armor",
            name: "Duplicate Plot Armor",
            light: "#1d2a44",
            dark: "#e6a54a",
          },
        ],
      },
    ],
  };

  assert.throws(() => validateCatalog(duplicateCatalog), /duplicate/i);
});

test("validateCatalog rejects invalid light and dark CSS colors", () => {
  for (const invalidColor of ["#1d2a44;position:fixed", "red", "#fff", "#gggggg", "url(evil)"]) {
    assert.throws(
      () => validateCatalog(makeCatalog({ light: invalidColor })),
      /light/i,
      `Expected invalid light color ${JSON.stringify(invalidColor)} to throw`,
    );
    assert.throws(
      () => validateCatalog(makeCatalog({ dark: invalidColor })),
      /dark/i,
      `Expected invalid dark color ${JSON.stringify(invalidColor)} to throw`,
    );
  }
});

test("validateCatalog rejects path-traversing or malformed privacy and support values", () => {
  for (const invalidPrivacy of ["../x", "../privacy.html", "sub/../privacy.html", "https://evil.example/p.html", "privacy.txt"]) {
    assert.throws(
      () => validateCatalog(makeCatalog({ privacy: invalidPrivacy })),
      /privacy/i,
      `Expected invalid privacy ${JSON.stringify(invalidPrivacy)} to throw`,
    );
  }

  for (const invalidSupport of ["../x", "a/b", 'x"><script>', "bad id"]) {
    assert.throws(
      () => validateCatalog(makeCatalog({ support: invalidSupport })),
      /support/i,
      `Expected invalid support ${JSON.stringify(invalidSupport)} to throw`,
    );
  }

  assert.doesNotThrow(() => validateCatalog(makeCatalog({ privacy: "nested/privacy.html", support: "plot-armor" })));
});

test("validateCatalog rejects non-HTTPS or non-Chrome-Web-Store store URLs", () => {
  for (const invalidStore of [
    "javascript:alert(1)",
    "http://example.com",
    "http://chromewebstore.google.com/detail/plot-armor/abc",
    "https://example.com/detail/plot-armor/abc",
    "not a url",
  ]) {
    assert.throws(
      () => validateCatalog(makeCatalog({ store: invalidStore })),
      /store/i,
      `Expected invalid store URL ${JSON.stringify(invalidStore)} to throw`,
    );
  }

  assert.doesNotThrow(() =>
    validateCatalog(
      makeCatalog({
        store: "https://chromewebstore.google.com/detail/plot-armor/lgadnhmifdlafjompobnbaoogfjcjnej",
      }),
    ),
  );
});

test("index.html includes rel=\"noopener noreferrer\" on external .cta Chrome Web Store links", () => {
  const html = readFileSync(`${root}index.html`, "utf8");
  const ctaTags = html.match(/<a\b[^>]*class="cta"[^>]*>/g) ?? [];
  assert.ok(ctaTags.length > 0, "Expected at least one .cta link in index.html");
  for (const tag of ctaTags) {
    assert.match(tag, /\bhref="https:\/\/chromewebstore\.google\.com\//, `Expected Chrome Web Store href in ${tag}`);
    assert.match(tag, /\brel="noopener noreferrer"/, `Expected rel="noopener noreferrer" in ${tag}`);
  }
});
