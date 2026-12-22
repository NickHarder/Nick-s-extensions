// Writes index.html from extensions.json. `node tools/build.mjs --check` writes nothing and fails
// if index.html is out of date or a file it needs is missing. No dependencies.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const SUPPORT_SITE = "https://nickharder.github.io/plot-armor-site/";
const { groups } = JSON.parse(readFileSync(`${root}extensions.json`, "utf8"));
const all = groups.flatMap((group) => group.extensions);
const missing = [];

const escapeHtml = (text) =>
  text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/** The path of a file under family/, noted as missing if it isn't there. */
function media(file) {
  if (!existsSync(`${root}family/${file}`)) missing.push(`family/${file}`);
  return `family/${file}`;
}

function picture(ext) {
  if (ext.sample) {
    return `<div class="sample">
            <span class="product">${escapeHtml(ext.sample.product)}</span>
            <span class="flag">${escapeHtml(ext.sample.flag)}</span>
          </div>`;
  }
  return `<video src="${media(`${ext.id}.mp4`)}" poster="${media(`${ext.id}.webp`)}" aria-label="${escapeHtml(ext.name)} in 15 seconds" width="1280" height="720" controls muted playsinline preload="none"></video>`;
}

function card(ext) {
  const name = escapeHtml(ext.name);
  const install = ext.store
    ? `<a class="cta" href="${escapeHtml(ext.store)}" aria-label="Add to Chrome. It’s free. ${name}">Add to Chrome. It’s free.</a>`
    : `<span class="soon">Coming soon to Chrome</span>`;
  return `        <article id="${ext.id}">
          <div class="name"><img src="${media(`${ext.id}.png`)}" alt="" width="48" height="48" loading="lazy"><h3>${name}</h3></div>
          <p class="tagline">${escapeHtml(ext.tagline)}</p>
          <p class="what">${escapeHtml(ext.what)} <span class="where">${escapeHtml(ext.where)}</span></p>
          <div class="media">${picture(ext)}</div>
          <div class="actions">
            ${install}
            <span class="small"><a href="${SUPPORT_SITE}${ext.privacy ?? `${ext.id}/privacy.html`}" aria-label="${name} privacy">Privacy</a> <a href="${SUPPORT_SITE}support.html#${ext.id}" aria-label="Report a problem with ${name}">Report a problem</a></span>
          </div>
        </article>`;
}

const accents = (scheme) => all.map((ext) => `#${ext.id}{--accent:${ext[scheme]}}`).join("");
const slots = {
  accentsLight: accents("light"),
  accentsDark: accents("dark"),
  picks: all
    .map((ext) => `        <li><a href="#${ext.id}"><img src="${media(`${ext.id}.png`)}" alt="" width="24" height="24">${escapeHtml(ext.name)}</a></li>`)
    .join("\n"),
  groups: groups
    .map((group) => `      <section>
        <h2>${escapeHtml(group.title)}</h2>
        <div class="cards">
${group.extensions.map(card).join("\n")}
        </div>
      </section>`)
    .join("\n"),
};
const page = readFileSync(`${root}tools/page.html`, "utf8").replace(/\{\{(\w+)\}\}/g, (_, key) => slots[key]);

if (missing.length > 0) {
  console.error(`Missing: ${[...new Set(missing)].join(", ")}`);
  process.exit(1);
}
if (process.argv.includes("--check")) {
  if (readFileSync(`${root}index.html`, "utf8") !== page) {
    console.error("index.html is out of date. Run: node tools/build.mjs");
    process.exit(1);
  }
} else {
  writeFileSync(`${root}index.html`, page);
}
