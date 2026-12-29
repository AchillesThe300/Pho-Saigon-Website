// The heart of the site: languages, menu, search, cart, checkout and opening hours.
// The facts live elsewhere: dishes in menu.js, opening hours in hours.js, every sentence in words.js.

const ORDER_PAGE = "https://phosaigon-ky.com/menu"; // where guests place the order and pay
const PHONE = "(859) 244-8989", PHONE_LINK = "tel:+18592448989";
const DIRECTIONS = "https://www.google.com/maps/dir/?api=1&destination=Pho+Saigon%2C+1555+E+New+Circle+Rd+%23162%2C+Lexington%2C+KY+40509";

const $ = (q, root = document) => root.querySelector(q);
const $$ = (q, root = document) => [...root.querySelectorAll(q)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const money = n => "$" + n.toFixed(2);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// Some browsers block storage. The site then simply forgets, and keeps working.
const store = {
  get(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (_) { return null; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) { /* storage is blocked */ } }
};

// ================= Languages =================
let LANG = (() => {
  const saved = store.get("ps_lang"), browser = (navigator.language || "en").slice(0, 2);
  return LANGS.includes(saved) ? saved : LANGS.includes(browser) ? browser : "en";
})();
const L = list => list[LANGS.indexOf(LANG)];
function T(key, vars = {}) {
  const text = WORDS[key] ? L(WORDS[key]) : key;
  return text.replace(/\{(\w+)\}/g, (all, name) => name in vars ? vars[name] : all);
}
const DISHES = MENU.flatMap(section => section.items.map(dish => ({ ...dish, section })));
const dishBy = name => DISHES.find(d => d.en === name);
const dishName = d => d[LANG];
// Guests see each dish in their own language, with the Vietnamese name beside it. Guests reading Vietnamese see the English one.
const otherLang = () => LANG === "vi" ? "en" : "vi";
const otherName = d => d[otherLang()] === d[LANG] ? "" : d[otherLang()];
const SOUPS = DISHES.filter(d => ["pho", "spicy-soups"].includes(d.section.id));
const FACTS = () => ({ n: SOUPS.length, p: money(Math.min(...SOUPS.map(d => d.price))) });

function applyLang() {
  document.documentElement.lang = LANG;
  $$("[data-i18n]").forEach(el => { el.textContent = T(el.dataset.i18n, el.dataset.i18n in { trust_1_t: 1, a2: 1 } ? FACTS() : {}); });
  $$("[data-i18n-label]").forEach(el => el.setAttribute("aria-label", T(el.dataset.i18nLabel)));
  $$("[data-i18n-alt]").forEach(el => { el.alt = T(el.dataset.i18nAlt); });
  $$("[data-i18n-hint]").forEach(el => { el.placeholder = T(el.dataset.i18nHint); });
  $$("[data-dish-name]").forEach(el => { el.textContent = dishName(dishBy(el.dataset.dishName)); });
  $$("[data-dish-other]").forEach(el => { el.textContent = otherName(dishBy(el.dataset.dishOther)); el.lang = otherLang(); });
  $$(".lang button").forEach(b => { const on = b.dataset.lang === LANG; b.classList.toggle("active", on); b.setAttribute("aria-pressed", on); });
  document.title = T("title_" + document.body.dataset.page);
  renderMenu();
  renderPopular();
  renderHours();
  renderOpen();
  renderCart();
  document.dispatchEvent(new Event("langchange"));
}

// ================= Windows =================
// Opening one moves the keyboard into it. Closing it goes back to the button that opened it.
let OPENER = null;
function openModal(id) {
  const box = document.getElementById(id), open = $(".overlay.open");
  if (open) open.classList.remove("open"); else OPENER = document.activeElement;
  box.classList.add("open");
  box.scrollTop = 0;
  $(".close", box).focus({ preventScroll: true });
}
function closeModal() {
  const open = $(".overlay.open");
  if (!open) return;
  open.classList.remove("open");
  if (OPENER && document.contains(OPENER) && OPENER.offsetParent !== null) OPENER.focus({ preventScroll: true });
  OPENER = null;
}
document.addEventListener("keydown", e => {
  const box = $(".overlay.open .panel");
  if (!box) return;
  if (e.key === "Escape") return closeModal();
  if (e.key !== "Tab") return;
  const all = $$("a[href], button, input, select, textarea", box).filter(el => !el.disabled && el.offsetParent !== null);
  const first = all[0], last = all[all.length - 1], here = document.activeElement;
  if (!box.contains(here) || here === (e.shiftKey ? first : last)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
});
document.addEventListener("click", e => { if (e.target.matches(".overlay.open") || e.target.closest("[data-close]")) closeModal(); });

document.body.insertAdjacentHTML("beforeend", `
<div class="overlay" id="cart-modal" role="dialog" aria-modal="true" aria-labelledby="cart-title">
  <div class="panel">
    <button class="close" type="button" data-close data-i18n-label="close">&times;</button>
    <h2 id="cart-title" data-i18n="cart_t"></h2>
    <div id="cart-lines"></div>
    <div class="pic3d" id="cart-pic" data-film3d="bag" aria-hidden="true"></div>
    <p id="cart-empty" data-i18n="cart_empty"></p>
    <div class="totals" id="cart-totals"></div>
    <div class="extras" id="cart-extras"></div>
    <button class="btn" id="go-checkout" type="button"></button>
    <button class="share-cart" id="share-cart" type="button" data-i18n="share_cart"></button>
    <p class="fine" id="share-said" role="status"></p>
  </div>
</div>
<div class="overlay" id="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
  <div class="panel">
    <button class="close" type="button" data-close data-i18n-label="close">&times;</button>
    <h2 id="checkout-title"></h2>
    <form id="checkout-form" novalidate>
      <p class="co-items"><span id="co-items"></span> <button type="button" id="co-change" data-i18n="change"></button></p>
      <p class="notice" id="shut-note" role="status"></p>
      <div class="form-row" role="radiogroup" aria-labelledby="how-label">
        <span class="label" id="how-label" data-i18n="how"></span>
        <div class="radio-row">
          <label><input type="radio" name="fulfil" value="pickup" checked><span data-i18n="pickup"></span></label>
          <label><input type="radio" name="fulfil" value="delivery"><span data-i18n="delivery"></span></label>
        </div>
      </div>
      <div class="two">
        <div class="form-row"><label for="f-name" data-i18n="f_name"></label><input id="f-name" autocomplete="name" maxlength="60" aria-describedby="form-error"></div>
        <div class="form-row"><label for="f-phone" data-i18n="f_phone"></label><input id="f-phone" type="tel" autocomplete="tel" maxlength="25" aria-describedby="form-error"></div>
      </div>
      <div class="form-row hidden" id="addr-row"><label for="f-addr" data-i18n="f_addr"></label><input id="f-addr" autocomplete="street-address" maxlength="120" aria-describedby="form-error"><p class="fine" data-i18n="delivery_note"></p></div>
      <div class="form-row"><label for="f-time" data-i18n="f_when"></label><select id="f-time"></select><p class="fine" id="time-note" role="status"></p></div>
      <div class="form-row"><label for="f-notes" data-i18n="f_notes"></label><textarea id="f-notes" rows="2" maxlength="200" data-i18n-hint="f_notes_hint"></textarea></div>
      <div class="totals" id="checkout-totals"></div>
      <p class="form-error" id="form-error" role="alert"></p>
      <button class="btn" type="submit" data-i18n="write_up"></button>
      <p class="fine" style="margin-top:12px" data-i18n="pay_note"></p>
    </form>
    <div id="thanks" class="hidden">
      <div class="pic3d" data-film3d="bag" aria-hidden="true"></div>
      <p data-i18n="sum_p"></p>
      <div class="copy-row"><p class="fine" id="copy-status" role="status"></p><button class="btn quiet" type="button" id="copy-again" data-i18n="copy"></button></div>
      <textarea class="order-text" id="order-text" readonly data-i18n-label="sum_order"></textarea>
      <div class="actions"><a class="btn" href="${ORDER_PAGE}" target="_blank" rel="noopener" data-i18n="open_pay"></a><a class="btn quiet" href="${PHONE_LINK}" data-i18n="call_num"></a></div>
    </div>
  </div>
</div>`);

// ================= Menu =================
let TAB = "all";
const ONLY = new Set(); // labels to show, such as "vegetarian"
const FILTERS = ["popular", "vegetarian", "glutenfree", "spicy"];
const hasTag = (d, tag) => (d.tags || []).includes(tag) || (tag === "spicy" && d.section.id === "spicy-soups") || (tag === "vegetarian" && /veggie broth/i.test(d.en));
const photo = (d, size) => d.photo ? `<img src="images/dishes/${d.photo}.webp" width="${size}" height="${size}" alt="" loading="lazy" decoding="async">` : `<span class="no-photo" aria-hidden="true"></span>`;
const tagsHTML = d => (d.tags || []).length ? `<span class="tags">${d.tags.map(t => `<span class="tag ${t}">${T(t === "popular" ? "popular" : "tag_" + t)}</span>`).join("")}</span>` : "";

const AWNINGS = ["#c3122e", "#14675a", "#e39a10", "#1a5fae", "#d9487f", "#e0622a"];
function renderMenu() {
  const grid = $("#menu-grid");
  if (!grid) return;
  $$(".menu-tabs button").forEach(b => { const on = b.dataset.tab === TAB; b.classList.toggle("active", on); b.setAttribute("aria-pressed", on); });
  $("#menu-only").innerHTML = `<span>${T("only")}</span>` + FILTERS.map(t => `<button type="button" class="tag ${t}" data-only="${t}" aria-pressed="${ONLY.has(t)}">${T(t === "popular" ? "popular" : "tag_" + t)}</button>`).join("");
  grid.innerHTML = MENU.filter(s => TAB === "all" || s.tab === TAB).map(section => `
    <section class="menu-card" id="${section.id}" aria-labelledby="h-${section.id}">
      <i class="awning" style="--a:${AWNINGS[MENU.indexOf(section) % AWNINGS.length]}" aria-hidden="true"></i>
      <div class="menu-head">
        <span class="sec3d" data-section="${section.id}" aria-hidden="true"></span>
        <div><h2 id="h-${section.id}">${section[LANG]}</h2>${section[otherLang()] === section[LANG] ? "" : `<span class="other" lang="${otherLang()}">${section[otherLang()]}</span>`}</div>
        ${section.note ? `<p class="note">${T(section.note)}</p>` : ""}
      </div>
      <div class="items">${section.items.map(raw => { const d = dishBy(raw.en); return `
        <div class="item" data-dish="${esc(d.en)}">
          ${photo(d, 64)}
          <div><button class="dish-open" type="button">${esc(dishName(d))}</button>${otherName(d) ? `<span class="other" lang="${otherLang()}">${esc(otherName(d))}</span>` : ""}${d.about ? `<span class="desc">${esc(L(d.about))}</span>` : ""}${tagsHTML(d)}</div>
          <div class="price-wrap"><span class="price">${money(d.price)}</span><button class="add-btn" type="button" aria-label="${esc(T("add_label", { n: dishName(d) }))}">+</button></div>
        </div>`; }).join("")}</div>
    </section>`).join("");
  findDishes();
}

// Search works without accents, in all four languages at once: "bun thit nuong", "camarón" and "brisket noodle" all find something.
const plain = s => s.normalize("NFD").replace(/[\u0300-\u036f'’]/g, "").toLowerCase().replace(/đ/g, "d").replace(/œ/g, "oe").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const SAME_WORD = { veggie: "vegetable", veggies: "vegetable", vegan: "vegetarian", prawn: "shrimp", prawns: "shrimp", bubble: "boba", boba: "bubble", hoagie: "sandwich", crepe: "pancake", summer: "spring", vegetarian: "veggie" };
const wanted = text => plain(text).split(" ").filter(Boolean);
DISHES.forEach(d => {
  d.names = [d, d.section].flatMap(x => LANGS.map(l => plain(x[l])));
  d.words = new Set(d.names.concat((d.about || []).map(plain), (d.tags || []).flatMap(t => WORDS[t === "popular" ? t : "tag_" + t].map(plain))).join(" ").split(" "));
});
// Words match from their start, and a plural finds the singular
const wordFits = (w, words) => [...words].some(t => t.startsWith(w) || (t.length > 2 && w.startsWith(t) && w.length - t.length < 3));
// The closest kind of match wins: the exact name, then whole words, then words that begin the same, then names written as one word
function search(text) {
  const words = wanted(text), phrase = words.join(" "), joined = words.join("");
  if (!words.length) return DISHES;
  const all = fits => d => words.every(w => fits(w, d.words) || (SAME_WORD[w] && fits(SAME_WORD[w], d.words)));
  const ways = [
    d => words.length > 1 && d.names.some(n => ` ${n} `.includes(` ${phrase} `)),
    all((w, list) => list.has(w)),
    all(wordFits),
    d => joined.length > 3 && d.names.some(n => n.replace(/ /g, "").includes(joined))
  ];
  for (const way of ways) { const found = DISHES.filter(way); if (found.length) return found; }
  return [];
}

function findDishes() {
  const box = $("#menu-search"), typed = wanted(box.value).length, hits = new Set(search(box.value).filter(d => [...ONLY].every(t => hasTag(d, t))).map(d => d.en));
  const shown = $$("#menu-grid .item").filter(i => hits.has(i.dataset.dish)).length;
  $$("#menu-grid .item").forEach(item => item.classList.toggle("hidden", !hits.has(item.dataset.dish)));
  $$("#menu-grid .menu-card").forEach(card => card.classList.toggle("hidden", !$(".item:not(.hidden)", card)));
  $("#find-clear").classList.toggle("hidden", !box.value);
  $("#find-note").textContent = !typed && !ONLY.size ? "" : shown ? T("find_count", { n: shown }) : typed ? T("find_none", { q: box.value.trim() }) : T("only_none");
}
// After choosing a category or searching, start at the top of the results
function menuTop() {
  const under = $("#menu-tools").getBoundingClientRect().bottom - $("#menu-grid").getBoundingClientRect().top;
  if (under > 60) scrollBy({ top: -under - 16, behavior: "instant" });
}
function setTab(tab) {
  TAB = tab;
  $("#menu-search").value = "";
  renderMenu();
  renderCart();
}
// Goes to a dish on the menu and lights it up for a moment
function showDish(name) {
  ONLY.clear();
  setTab("all");
  $$("#menu-grid .menu-card").forEach(c => c.classList.add("lit", "settled"));
  const item = $$("#menu-grid .item").find(i => i.dataset.dish === name);
  if (!item) return;
  item.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
  $(".add-btn", item).focus({ preventScroll: true });
  item.classList.add("found");
  setTimeout(() => item.classList.remove("found"), 2700);
}
function renderPopular() {
  $$("[data-price]").forEach(el => { el.textContent = money(dishBy(el.dataset.price).price); });
  $$("[data-add]").forEach(b => b.setAttribute("aria-label", T("add_label", { n: dishName(dishBy(b.dataset.add)) })));
  $$("[data-all-dishes]").forEach(a => { a.textContent = T("all_dishes", { n: DISHES.length }); });
}

// ================= Cart =================
// Kept on this device for 12 hours, so it survives changing pages. Prices always come from menu.js.
const readItems = (saved, hours) => saved && Array.isArray(saved.items) && Date.now() - saved.at < hours * 3600 * 1000
  ? saved.items.filter(i => dishBy(i.name) && i.qty > 0).map(i => ({ name: i.name, qty: Math.min(99, Math.floor(i.qty)) })) : [];
let CART = readItems(store.get("ps_cart"), 12);
// The dishes of the last order stay on this device for half a year, to order them again. Never a name, phone number or address.
const lastOrder = () => readItems(store.get("ps_last"), 182 * 24);
const save = key => store.set(key, { at: Date.now(), items: CART });
const lineSum = c => dishBy(c.name).price * c.qty;
const subtotal = () => CART.reduce((s, c) => s + lineSum(c), 0);
const itemCount = () => CART.reduce((s, c) => s + c.qty, 0);
const inCart = name => (CART.find(c => c.name === name) || { qty: 0 }).qty;

function changeQty(name, by) {
  const line = CART.find(c => c.name === name);
  if (line) line.qty = Math.min(99, line.qty + by); else if (by > 0) CART.push({ name, qty: by });
  CART = CART.filter(c => c.qty > 0);
  save("ps_cart");
  renderCart();
}
function addItem(name, qty = 1) {
  changeQty(name, qty);
  document.dispatchEvent(new CustomEvent("cartadd", { detail: { name, qty } })); // dish.js shows a message
}
// Small things offered in the cart, in this order, unless they are already in it
const EXTRAS = ["Fresh Spring Rolls", "Vietnamese Egg Rolls", "Crab Rangoon", "Vietnamese Iced Coffee with Condensed Milk", "Bubble Milk Tea"];
const listItems = (items, max) => items.slice(0, max).map(c => `${c.qty} × ${dishName(dishBy(c.name))}`).join(", ") + (items.length > max ? " " + T("and_more", { n: items.length - max }) : "");
function againHTML() {
  const last = CART.length ? [] : lastOrder();
  return last.length ? `<div class="again"><div><strong>${T("again_t")}</strong><span>${esc(listItems(last, 3))}</span></div><button class="btn" type="button" data-again>${T("again_add")}</button></div>` : "";
}
function renderCart() {
  const badge = $("#cart-count"), n = itemCount();
  if (n > Number(badge.textContent)) { badge.classList.remove("bump"); void badge.offsetWidth; badge.classList.add("bump"); }
  badge.textContent = n;
  const show = (b, name) => { const q = inCart(name); if (q) b.dataset.qty = q; else delete b.dataset.qty; };
  $$("#menu-grid .add-btn").forEach(b => show(b, b.closest(".item").dataset.dish));
  $$("[data-add]").forEach(b => show(b, b.dataset.add));
  // On phones the bottom bar turns into the cart once something is in it
  $("#bar-order").textContent = n ? `${T("cart")} (${n}) ${money(subtotal())}` : T("order_online");

  $("#cart-lines").innerHTML = CART.map(c => { const d = dishBy(c.name); return `
    <div class="cart-line" data-line="${esc(d.en)}">
      ${photo(d, 52)}
      <div><span class="name">${esc(dishName(d))}</span><small>${T("each", { p: money(d.price) })}</small></div>
      <div class="qty"><button type="button" data-d="-1" aria-label="${esc(T("remove_one"))}: ${esc(dishName(d))}">&minus;</button><strong>${c.qty}</strong><button type="button" data-d="1" aria-label="${esc(T("add_one"))}: ${esc(dishName(d))}">+</button></div>
      <b>${money(lineSum(c))}</b>
    </div>`; }).join("");
  $$("#cart-empty, #cart-pic").forEach(el => el.classList.toggle("hidden", !!n));
  $("#cart-totals").innerHTML = n ? totalsHTML() : "";
  $("#go-checkout").textContent = T(n ? "checkout" : "hero_menu");
  $("#share-cart").classList.toggle("hidden", !n);
  $("#share-said").textContent = "";
  const offer = n ? EXTRAS.filter(name => !inCart(name)).slice(0, 3).map(dishBy) : [];
  $("#cart-extras").innerHTML = againHTML() + (offer.length ? `<strong>${T("extras_t")}</strong><div>${offer.map(d =>
    `<button type="button" data-extra="${esc(d.en)}" aria-label="${esc(T("add_label", { n: dishName(d) }))}">+ ${esc(dishName(d))} <b>${money(d.price)}</b></button>`).join("")}</div>` : "");
  $$("[data-again-box]").forEach(el => { el.innerHTML = againHTML(); });
  if ($("#checkout-modal").classList.contains("open") && $("#thanks").classList.contains("hidden")) renderCheckout();
}
const totalsHTML = () => `<div class="grand"><span>${T("est_total")}</span><span>${money(subtotal())}</span></div>`;

document.addEventListener("click", e => {
  const at = q => e.target.closest(q), extra = at("[data-extra]"), step = at("#cart-lines [data-d]");
  if (extra) {
    addItem(extra.dataset.extra);
    ($("#cart-extras button") || $("#go-checkout")).focus(); // the button that was pressed is gone
  }
  if (step) {
    const name = step.closest(".cart-line").dataset.line, by = step.dataset.d;
    changeQty(name, Number(by));
    const line = $$(".cart-line").find(l => l.dataset.line === name);
    (line ? $(`[data-d="${by}"]`, line) : $("#go-checkout")).focus();
  }
  if (at("[data-again]")) {
    CART = lastOrder();
    save("ps_cart");
    renderCart();
    openModal("cart-modal");
  }
  if (at("#cart-open")) openModal("cart-modal");
  if (at("[data-add]")) addItem(at("[data-add]").dataset.add);
  if (at("#menu-grid .add-btn")) addItem(at(".item").dataset.dish);
  if (at("[data-only]")) {
    const tag = at("[data-only]").dataset.only;
    if (!ONLY.delete(tag)) ONLY.add(tag);
    renderMenu(); renderCart(); menuTop();
    $(`[data-only=${tag}]`).focus({ preventScroll: true });
  }
  if (at(".menu-tabs button")) { setTab(at(".menu-tabs button").dataset.tab); menuTop(); }
  // With dishes in the cart, "Order online" leads to them first, so they are not left behind
  if (at("[data-order]") && CART.length) { e.preventDefault(); openModal("cart-modal"); }
});
$("#go-checkout").addEventListener("click", () => {
  if (CART.length) return startCheckout();
  if ($("#menu-grid")) { OPENER = null; closeModal(); $("#menu").scrollIntoView(); } else location.href = "menu.html";
});

// A link that puts the same dishes in a friend's cart. It holds only dishes and how many, nothing about the guest.
$("#share-cart").addEventListener("click", async () => {
  const url = new URL("menu.html", location.href);
  url.searchParams.set("cart", CART.map(c => `${c.qty}x${c.name}`).join("|"));
  if (navigator.share && matchMedia("(pointer: coarse)").matches) { try { await navigator.share({ title: "Pho Saigon", text: T("share_text"), url: url.href }); return; } catch (err) { if (err.name === "AbortError") return; } }
  try { await navigator.clipboard.writeText(url.href); $("#share-said").textContent = T("share_done"); } catch (_) { $("#share-said").textContent = url.href; }
});
(function () {
  const sent = new URLSearchParams(location.search).get("cart");
  if (!sent) return;
  sent.split("|").slice(0, 40).forEach(part => {
    const [, qty, name] = /^(\d{1,2})x(.+)$/.exec(part) || [];
    if (name && dishBy(name) && Number(qty) > inCart(name)) { CART = CART.filter(c => c.name !== name); CART.push({ name, qty: Number(qty) }); }
  });
  save("ps_cart");
  history.replaceState(null, "", location.pathname); // so that reloading the page does not add them again
  addEventListener("load", () => setTimeout(openModal, 500, "cart-modal"));
})();

// ================= Checkout =================
// This page takes no payment. It writes the order up, and the guest places it on the ordering page or by phone.
const form = $("#checkout-form"), field = id => document.getElementById(id).value.trim();
const isDelivery = () => $("input[name=fulfil]:checked").value === "delivery";
function startCheckout() {
  $("#thanks").classList.add("hidden");
  form.classList.remove("hidden");
  $("#form-error").textContent = "";
  renderCheckout();
  openModal("checkout-modal");
}
// The times left today, every 15 minutes, from half an hour from now until closing. Null when the kitchen is done for the day.
function orderTimes() {
  if (!WEEK) return { asap: true, times: [] };
  const { day, mins } = lexingtonNow(), today = WEEK[day];
  if (!today || mins >= today[1]) return null;
  const open = mins >= today[0], times = [];
  for (let m = Math.ceil(((open ? mins : today[0]) + (open ? 30 : 15)) / 15) * 15; m <= today[1]; m += 15) times.push(m);
  return { asap: open, times, day };
}
function renderCheckout() {
  const plan = orderTimes(), pick = $("#f-time"), was = pick.value, thanks = !$("#thanks").classList.contains("hidden");
  $("#checkout-title").textContent = T(thanks ? "sum_t" : "checkout");
  if (thanks) return;
  $("#co-items").textContent = listItems(CART, 4);
  form.classList.toggle("shut", !plan);
  $("#shut-note").textContent = plan ? "" : T("shut", { s: openStatus().text });
  $("#addr-row").classList.toggle("hidden", !isDelivery());
  $("#checkout-totals").innerHTML = totalsHTML();
  if (!plan) return;
  pick.innerHTML = (plan.asap ? `<option value="asap">${T("when_asap")}</option>` : "") + (plan.times.length ? `<optgroup label="${T("today")}">${plan.times.map(m => `<option value="${m}">${clock(m)}</option>`).join("")}</optgroup>` : "");
  if ([...pick.options].some(o => o.value === was)) pick.value = was;
  $("#time-note").textContent = T(plan.asap ? "when_ok" : "when_before");
  $("#time-note").classList.toggle("notice", !plan.asap);
}
form.addEventListener("change", e => { if (e.target.name === "fulfil") renderCheckout(); });
form.addEventListener("input", e => { e.target.removeAttribute("aria-invalid"); $("#form-error").textContent = ""; });
$("#co-change").addEventListener("click", () => openModal("cart-modal"));
form.addEventListener("submit", e => {
  e.preventDefault();
  const time = $("#f-time").value, stop = (id, key) => {
    $("#form-error").textContent = T(key);
    if (id) { document.getElementById(id).setAttribute("aria-invalid", "true"); document.getElementById(id).focus(); }
  };
  if (!CART.length) return stop(null, "err_empty");
  if (!field("f-name")) return stop("f-name", "err_name");
  if (field("f-phone").replace(/\D/g, "").length < 7) return stop("f-phone", "err_phone");
  if (isDelivery() && !field("f-addr")) return stop("f-addr", "err_addr");
  // The window may have been open for a while
  renderCheckout();
  if (form.classList.contains("shut")) return;
  if ($("#f-time").value !== time) return stop("f-time", "err_time");
  $("#order-text").value = orderText();
  save("ps_last");
  form.classList.add("hidden");
  $("#thanks").classList.remove("hidden");
  renderCheckout();
  $("#checkout-modal").scrollTop = 0;
  copyOrder();
  $("#thanks .actions .btn").focus({ preventScroll: true });
});
// Always in English with the Vietnamese name, so the kitchen reads every order the same way
function orderText() {
  const time = $("#f-time").value, lines = ["PHO SAIGON ORDER", `Type: ${isDelivery() ? "Delivery" : "Pickup"}`, `Name: ${field("f-name")}`, `Phone: ${field("f-phone")}`];
  if (isDelivery()) lines.push(`Address: ${field("f-addr")}`);
  lines.push(`When: ${time === "asap" ? "As soon as possible" : `${DAYS[lexingtonNow().day]} ${clock(Number(time), false, "en")}`}`, "", "Items:");
  CART.forEach(c => lines.push(`${c.qty} x ${c.name} (${dishBy(c.name).vi}), ${money(dishBy(c.name).price)} each = ${money(lineSum(c))}`));
  lines.push("", `Estimated total (before tax): ${money(subtotal())}`);
  if (field("f-notes")) lines.push(`Notes: ${field("f-notes")}`);
  return lines.join("\n");
}
async function copyOrder() {
  const box = $("#order-text"), status = $("#copy-status");
  status.textContent = "";
  try { await navigator.clipboard.writeText(box.value); status.textContent = T("copied"); } catch (_) { /* the text is there to copy by hand */ }
}
$("#copy-again").addEventListener("click", () => { $("#order-text").select(); copyOrder(); });

// ================= Opening hours =================
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const dayName = i => T("day_" + DAYS[i].slice(0, 3).toLowerCase());
// "9:30 PM" or "21:30" to minutes after midnight
function minutes(text) {
  const m = /^\s*(\d{1,2})(?::(\d\d))?\s*([ap])?\.?m?\.?\s*$/i.exec(text);
  if (!m) return NaN;
  const h = m[3] ? Number(m[1]) % 12 + (/p/i.test(m[3]) ? 12 : 0) : Number(m[1]);
  return h > 24 || Number(m[2] || 0) > 59 ? NaN : h * 60 + Number(m[2] || 0);
}
// [opening, closing] for each day from Monday, or null when closed.
// With a mistake in hours.js the site asks guests to call, so it never shows wrong hours.
const WEEK = (() => {
  try {
    return DAYS.map(day => {
      const h = HOURS[day];
      if (h === null) return null;
      const [open, close] = [minutes(h[0]), minutes(h[1])];
      if (!(open < close) || h.length !== 2) throw new Error(day);
      return [open, close];
    });
  } catch (err) {
    console.error("Check js/hours.js, there is a mistake in the hours:", err.message);
    return null;
  }
})();
// A time the way each language writes it. Short leaves out ":00".
function clock(mins, short, lang = LANG) {
  const h = Math.floor(mins / 60), m = String(mins % 60).padStart(2, "0");
  if (lang === "en" || lang === "es") return `${h % 12 || 12}${short && m === "00" ? "" : ":" + m} ${lang === "en" ? (h < 12 ? "AM" : "PM") : (h < 12 ? "a.\u00a0m." : "p.\u00a0m.")}`;
  return lang === "fr" ? `${h}\u00a0h${m === "00" ? "" : "\u00a0" + m}` : `${h}:${m}`;
}
function lexingtonNow() {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "long", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date());
  const get = type => parts.find(p => p.type === type).value;
  return { day: DAYS.indexOf(get("weekday")), mins: Number(get("hour")) * 60 + Number(get("minute")) };
}
function openStatus() {
  if (!WEEK) return { open: false, text: T("hours_call") };
  const { day, mins } = lexingtonNow(), today = WEEK[day];
  if (today && mins >= today[0] && mins < today[1]) return { open: true, text: T("open_now", { t: clock(today[1]) }) };
  if (today && mins < today[0]) return { open: false, text: T("closed_now", { t: clock(today[0], true) }) };
  const ahead = [1, 2, 3, 4, 5, 6, 7].find(n => WEEK[(day + n) % 7]);
  if (!ahead) return { open: false, text: T("closed") };
  const next = (day + ahead) % 7, name = dayName(next), when = ahead === 1 ? T("tomorrow") : { en: name, vi: name.toLowerCase(), es: "el " + name.toLowerCase(), fr: name.toLowerCase() }[LANG];
  return { open: false, text: T(today ? "closed_next" : "closed_today", { d: when, t: clock(WEEK[next][0], true) }) };
}
function renderOpen() {
  const { open, text } = openStatus();
  $$("[data-status]").forEach(el => { el.textContent = text; el.classList.toggle("is-open", open); });
  $$(".open-pill").forEach(pill => { pill.classList.toggle("closed", !open); $("[data-pill]", pill).textContent = text; });
}
// Days with the same hours together, each group on its own line
function hoursLines() {
  if (!WEEK) return [T("hours_call")];
  const short = T("days_short").split(" "), groups = new Map(), from = 6; // Sunday first, as people here read a week
  Array.from({ length: 7 }, (_, i) => (from + i) % 7).forEach(d => { const key = String(WEEK[d]); groups.set(key, [...(groups.get(key) || []), d]); });
  const names = days => {
    const runs = [];
    days.forEach(d => { const run = runs[runs.length - 1]; if (run && (run[1] + 1) % 7 === d) run[1] = d; else runs.push([d, d]); });
    return runs.map(([a, b]) => a === b ? short[a] : `${short[a]}–${short[b]}`).join(", ");
  };
  return [...groups].filter(([key]) => key !== "null").map(([, days]) => `${names(days)}: ${WEEK[days[0]].map(t => clock(t, true)).join(" – ")}`)
    .concat(groups.has("null") ? T("closed_days", { d: names(groups.get("null")) }) : []);
}
function renderHours() {
  const today = lexingtonNow().day, span = h => h ? h.map(t => clock(t)).join(" – ") : T("closed");
  $$("[data-hours]").forEach(el => { el.innerHTML = hoursLines().map(esc).join("<br>"); });
  $$("[data-today]").forEach(el => { el.textContent = WEEK ? T("today_hours", { h: span(WEEK[today]) }) : ""; });
  const table = $("#hours");
  if (table) table.innerHTML = WEEK ? WEEK.map((h, i) => `<tr class="${i === today ? "today" : ""}"><td>${dayName(i)}</td><td>${span(h)}</td></tr>`).join("") : `<tr><td>${T("hours_call")}</td></tr>`;
}
// Search engines get the same hours
(function () {
  const tag = $('script[type="application/ld+json"]');
  if (!tag || !WEEK) return;
  const time = m => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`, data = JSON.parse(tag.textContent);
  data.openingHoursSpecification = WEEK.flatMap((h, i) => h ? [{ "@type": "OpeningHoursSpecification", dayOfWeek: DAYS[i], opens: time(h[0]), closes: time(h[1]) }] : []);
  tag.textContent = JSON.stringify(data);
})();

// ================= Header =================
(function () {
  const root = document.documentElement, btn = $("#nav-btn"), panel = $("#nav-panel"), isOpen = () => root.classList.contains("nav-open");
  const show = open => { root.classList.toggle("nav-open", open); btn.setAttribute("aria-expanded", open); };
  btn.addEventListener("click", () => show(!isOpen()));
  document.addEventListener("click", e => { if (isOpen() && (e.target.closest("#nav-panel a") || !e.target.closest("#nav-panel, #nav-btn"))) show(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && isOpen()) { show(false); btn.focus(); } });
  // Mark the page being viewed. Contact is a part of the Hours & location page.
  const mark = () => {
    const page = location.pathname.split("/").pop() || "index.html", links = $$("nav a", panel);
    const here = links.find(a => a.getAttribute("href") === page + location.hash) || links.find(a => a.getAttribute("href") === page);
    links.forEach(a => { if (a === here) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  };
  mark();
  addEventListener("hashchange", mark);
  // Arriving from another page lands on the right section at once. Links within a page glide.
  addEventListener("load", () => setTimeout(() => root.classList.add("glide"), 300));
  // On phones the header slides away while scrolling down and comes back on the way up
  const phone = matchMedia("(max-width: 640px)");
  let last = scrollY;
  addEventListener("scroll", () => {
    const y = Math.max(0, scrollY);
    if (Math.abs(y - last) < 8) return;
    root.classList.toggle("head-away", phone.matches && y > last && y > 140 && !isOpen());
    last = y;
  }, { passive: true });
})();
$$(".lang button").forEach(b => b.addEventListener("click", () => { LANG = b.dataset.lang; store.set("ps_lang", LANG); applyLang(); }));

// ================= Tết: the countdown and the lucky red envelope =================
// Tết begins at the date in Vietnam's calendar. Lexington's date decides how many days are left.
const lexingtonDate = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date());
const animalOf = year => ANIMALS[(year - 4) % 12];
(function () {
  const box = $("#tet");
  if (!box) return;
  const day = lexingtonDate(), date = TET.find(d => d >= day);
  if (!date) { box.remove(); return; }
  const year = Number(date.slice(0, 4)), left = Math.round((Date.parse(date) - Date.parse(day)) / 86400000);
  const render = () => {
    $("#tet-days").textContent = left;
    $(".tet-text").classList.toggle("today", !left);
    $("#tet-until").textContent = T(!left ? "tet_today" : left === 1 ? "tet_one" : "tet_until", { y: year });
    $("#tet-date").textContent = T("tet_year", { date: new Intl.DateTimeFormat(LANG, { dateStyle: "long", timeZone: "UTC" }).format(new Date(date)), a: L(animalOf(year).year) });
    if (now) wish();
  };
  let now = null;
  const paper = $("#wish"), wish = () => { paper.innerHTML = `<strong lang="vi">${now[0]}</strong>${esc({ en: now[1], es: now[2], fr: now[3] }[LANG] || "")}`; };
  $("#lixi").addEventListener("click", () => {
    const others = WISHES.filter(w => w !== now);
    now = others[Math.floor(Math.random() * others.length)];
    setTimeout(() => { paper.hidden = false; wish(); }, calm ? 0 : 700);
  });
  document.addEventListener("langchange", render);
})();

// ================= The zodiac =================
(function () {
  const grid = $("#zodiac-grid");
  if (!grid) return;
  const day = lexingtonDate(), y = Number(day.slice(0, 4)), begun = TET.find(d => d.startsWith(String(y))), year = begun && day < begun ? y - 1 : y;
  const more = document.createElement("div");
  more.className = "zodiac-more";
  more.setAttribute("role", "status");
  let chosen = null;
  const details = () => {
    if (!chosen) return;
    const a = ANIMALS[chosen.dataset.i], i = Number(chosen.dataset.i), years = [];
    for (let n = 1948 + i; n <= year + 11; n += 12) if (n > 1940) years.push(n); // 1948 was a year of the Rat
    more.innerHTML = `<h3>${esc(L(a.name))}${LANG === "vi" ? "" : `, <span lang="vi">${a.name[1]}</span>`}</h3><p>${esc(L(a.known))}</p><p class="fine">${T("zod_years")}${years.join(", ")}</p>`;
  };
  const render = () => {
    $("#zod-title").textContent = T("zod_t", { a: L(animalOf(year).year) });
    $("#zod-text").textContent = T("zod_p", { y: year + 1, a: L(animalOf(year + 1).year) });
    $$(".zodiac-item", grid).forEach((b, i) => { $(".en", b).textContent = LANG === "vi" ? ANIMALS[i].chi : L(ANIMALS[i].name); });
    details();
  };
  grid.innerHTML = ANIMALS.map((a, i) => { const now = a === animalOf(year), next = a === animalOf(year + 1); return `
    <button class="zodiac-item${now ? " current" : next ? " next" : ""}" type="button" data-i="${i}" aria-expanded="false"><span class="zpic" data-film="${a.film}" aria-hidden="true">${a.emoji}</span><span class="vn" lang="vi">${a.name[1]}</span><span class="en"></span>${now || next ? `<span class="badge">${now ? year : year + 1}</span>` : ""}</button>`; }).join("");
  grid.addEventListener("click", e => {
    const item = e.target.closest(".zodiac-item");
    if (!item) return;
    const same = item === chosen;
    $$(".zodiac-item", grid).forEach(b => b.setAttribute("aria-expanded", b === item && !same));
    more.remove();
    chosen = same ? null : item;
    if (same) return;
    // Opens under the row that was pressed
    const items = $$(".zodiac-item", grid), row = items.filter(b => b.offsetTop === item.offsetTop);
    row[row.length - 1].after(more);
    details();
  });
  document.addEventListener("langchange", render);
})();

// ================= Hear it in Vietnamese =================
// The device reads the words out. Buttons for it only appear when the device has a Vietnamese voice.
const VOICE = { now: null, say(text) { if (!this.now) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.voice = this.now; u.lang = this.now.lang; u.rate = .85; speechSynthesis.speak(u); } };
if ("speechSynthesis" in window) {
  const look = () => { VOICE.now = speechSynthesis.getVoices().find(v => /^vi\b/i.test(v.lang)) || null; document.documentElement.classList.toggle("can-speak", !!VOICE.now); };
  look();
  speechSynthesis.addEventListener?.("voiceschanged", look);
}
const SPEAKER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15 9c1.4 1.7 1.4 4.3 0 6M17.5 6.5c3 3.200 3 7.800 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
document.addEventListener("click", e => { const b = e.target.closest("[data-say]"); if (b) VOICE.say(b.dataset.say); });
(function () {
  const list = $("#phrases");
  if (!list) return;
  const render = () => {
    list.innerHTML = PHRASES.map(([vi, sound, en, es, fr]) => `<li><strong lang="vi">${vi}</strong>${LANG === "vi" ? "" : `<span>${esc({ en, es, fr }[LANG])}</span>`}${LANG === "en" ? `<em>${esc(sound)}</em>` : ""}<button class="hear" type="button" data-say="${esc(vi)}" aria-label="${esc(T("hear"))}: ${esc(vi)}">${SPEAKER}</button></li>`).join("");
  };
  document.addEventListener("langchange", render);
})();

// ================= The menu page =================
if ($("#menu-search")) {
  const box = $("#menu-search");
  box.addEventListener("input", () => {
    if (TAB !== "all") { TAB = "all"; renderMenu(); renderCart(); } else findDishes();
    menuTop();
  });
  box.addEventListener("keydown", e => { if (e.key === "Enter") box.blur(); });
  $("#find-clear").addEventListener("click", () => { box.value = ""; findDishes(); menuTop(); box.focus(); });
  // Other pages link straight to a category (?tab=drinks) or to a dish (?dish=Crab Rangoon opens it, ?show= only goes there)
  const link = new URLSearchParams(location.search), tab = link.get("tab"), dish = link.get("dish") || link.get("show");
  if (MENU.some(s => s.tab === tab)) { TAB = tab; addEventListener("load", () => setTimeout(() => $("#menu").scrollIntoView({ behavior: "instant" }), 60)); }
  if (dish && dishBy(dish)) addEventListener("load", () => setTimeout(() => { showDish(dish); if (link.has("dish")) setTimeout(openDish, calm ? 0 : 1200, dish); }, 250));
}

// Whether we are open is looked at again every minute
setInterval(() => { renderOpen(); renderHours(); }, 60000);
addEventListener("pageshow", e => { if (e.persisted) { CART = readItems(store.get("ps_cart"), 12); renderCart(); renderOpen(); } });
// The same cart in every open tab
addEventListener("storage", e => { if (e.key === "ps_cart") { CART = readItems(store.get("ps_cart"), 12); renderCart(); } });
$$("[data-year]").forEach(el => { el.textContent = lexingtonDate().slice(0, 4); });
$$("[data-map]").forEach(box => {
  const map = document.createElement("iframe");
  map.className = "map"; map.loading = "lazy"; map.referrerPolicy = "no-referrer-when-downgrade"; map.dataset.i18nLabel = "map_title"; map.title = T("map_title");
  map.src = "https://www.google.com/maps?q=Pho+Saigon,+1555+E+New+Circle+Rd+%23162,+Lexington,+KY+40509&output=embed";
  box.append(map);
});
// The other files listen for "langchange", so the first one waits until they are all loaded
document.addEventListener("DOMContentLoaded", applyLang);
