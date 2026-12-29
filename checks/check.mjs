// Reads the files people edit most (hours, dishes, wording) and every page, and says in plain words what is wrong.
// GitHub runs it after every change. To run it yourself: node checks/check.mjs
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url)), read = f => readFileSync(ROOT + f, "utf8"), problems = [];
const wrong = (file, text) => problems.push(`${file}: ${text}`);
// The site's own files are plain scripts, so they are run and asked for what they hold
function load(file, names) {
  try { return new Function(`${read(file)}\nreturn { ${names} };`)(); } catch (err) { wrong(file, `there is a typing mistake, so the website cannot read this file. ${err.message}`); return null; }
}

const LANGUAGES = ["en", "vi", "es", "fr"], IN = { en: "English", vi: "Vietnamese", es: "Spanish", fr: "French" };

// ---------- Opening hours ----------
const hours = load("js/hours.js", "HOURS")?.HOURS;
const minutes = t => {
  const m = /^\s*(\d{1,2})(?::(\d\d))?\s*([ap])?\.?m?\.?\s*$/i.exec(t);
  return m ? (m[3] ? m[1] % 12 + (/p/i.test(m[3]) ? 12 : 0) : +m[1]) * 60 + +(m[2] || 0) : NaN;
};
if (hours) for (const day of ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]) {
  const h = hours[day];
  if (h === null) continue;
  if (h === undefined) wrong("js/hours.js", `${day} is missing. For a day off, write null.`);
  else if (!Array.isArray(h) || h.length !== 2 || !(minutes(h[0]) < minutes(h[1]))) wrong("js/hours.js", `${day} should look like ["11:00 AM", "8:45 PM"], with the opening time first.`);
}

// ---------- Dishes ----------
const words = load("js/words.js", "WORDS, ANIMALS, WISHES, PHRASES"), menu = load("js/menu.js", "MENU")?.MENU, names = new Set();
const TAGS = ["popular", "vegetarian", "glutenfree", "spicy", "seafood"];
if (menu) for (const section of menu) {
  for (const l of LANGUAGES) if (!section[l]) wrong("js/menu.js", `the section "${section.id}" has no ${IN[l]} name.`);
  if (section.note && words && !words.WORDS[section.note]) wrong("js/menu.js", `the note "${section.note}" of "${section.id}" is not in js/words.js.`);
  for (const dish of section.items) {
    const name = dish.en || "(a dish without an English name)";
    if (names.has(name)) wrong("js/menu.js", `"${name}" is on the menu twice. Give each dish its own name.`);
    names.add(name);
    if (typeof dish.price !== "number" || !(dish.price > 0)) wrong("js/menu.js", `the price of "${name}" should be a number without quotes or $, such as 17.95.`);
    else if (dish.price > 200) wrong("js/menu.js", `"${name}" costs $${dish.price}. Is the point missing?`);
    for (const l of LANGUAGES) if (!dish[l]) wrong("js/menu.js", `"${name}" has no ${IN[l]} name.`);
    if (dish.about && (dish.about.length !== 4 || dish.about.some(t => !t))) wrong("js/menu.js", `the description of "${name}" needs all four languages.`);
    if (dish.photo && !existsSync(`${ROOT}images/dishes/${dish.photo}.webp`)) wrong("js/menu.js", `the photo of "${name}" is missing: images/dishes/${dish.photo}.webp`);
    for (const t of dish.tags || []) if (!TAGS.includes(t)) wrong("js/menu.js", `"${name}" has the label "${t}". The labels are ${TAGS.join(", ")}.`);
  }
}

// ---------- Wording ----------
const blanks = t => (t.match(/\{\w+\}/g) || []).sort().join();
if (words) for (const [key, texts] of Object.entries(words.WORDS)) {
  if (!Array.isArray(texts) || texts.length !== 4 || texts.some(t => typeof t !== "string" || !t)) wrong("js/words.js", `"${key}" needs a text in all four languages.`);
  else texts.forEach((t, i) => { if (blanks(t) !== blanks(texts[0])) wrong("js/words.js", `"${key}" in ${IN[LANGUAGES[i]]} should have the same {words in curly brackets} as in English.`); });
}

// ---------- Pages ----------
const pages = readdirSync(ROOT).filter(f => f.endsWith(".html")), html = Object.fromEntries(pages.map(p => [p, read(p)]));
for (const [page, text] of Object.entries(html)) {
  for (const [, key] of text.matchAll(/data-i18n(?:-label|-alt|-hint)?="([^"]+)"/g)) if (words && !words.WORDS[key]) wrong(page, `the text "${key}" is not in js/words.js.`);
  for (const [, dish] of text.matchAll(/data-(?:add|price|dish-name)="([^"]+)"/g)) if (menu && !names.has(dish.replace(/&amp;/g, "&"))) wrong(page, `"${dish}" is no longer in js/menu.js.`);
  for (const [, link] of text.matchAll(/\s(?:href|src|data-src)="([^"]+)"/g)) {
    if (/^(https?:|tel:|mailto:|data:|')/.test(link)) continue; // the last one is code in 404.html, not a link
    const [path, hash] = link.replace(/&amp;/g, "&").split("#"), file = path.split("?")[0] || page;
    if (!existsSync(ROOT + file)) wrong(page, `this link or picture leads nowhere: ${link}`);
    else if (hash && file.endsWith(".html") && !html[file].includes(`id="${hash}"`)) wrong(page, `${file} has no part called "${hash}".`);
  }
}

if (problems.length) {
  console.log(`Found ${problems.length} thing${problems.length === 1 ? "" : "s"} to fix:\n`);
  for (const p of problems) console.log(process.env.GITHUB_ACTIONS ? `::error file=${p.split(":")[0]}::${p}` : `  ${p}`);
  process.exit(1);
}
console.log(`All good: ${names.size} dishes, ${Object.keys(words.WORDS).length} texts in four languages, ${pages.length} pages.`);
