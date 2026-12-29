// The dish window and the "added to your cart" message. Styles are in css/dish.css.
(function () {
  // ---------- The window ----------
  document.body.insertAdjacentHTML("beforeend", `
<div class="overlay" id="dish-modal" role="dialog" aria-modal="true" aria-labelledby="dish-title">
  <div class="panel dish-panel">
    <button class="close" type="button" data-close data-i18n-label="close">&times;</button>
    <div class="dish-stage"></div>
    <div class="dish-info">
      <h2 id="dish-title"></h2>
      <div class="vi-name"><span class="other"></span><button class="hear" type="button"></button></div>
      <span class="dish-tags"></span>
      <p class="dish-desc"></p>
      <p class="dish-price"></p>
      <div class="dish-buy">
        <div class="qty"><button type="button" data-step="-1" data-i18n-label="remove_one">&minus;</button><strong aria-live="polite"></strong><button type="button" data-step="1" data-i18n-label="add_one">+</button></div>
        <button class="btn" type="button" id="dish-add"></button>
      </div>
      <button class="dish-where" type="button" data-i18n="dish_see"></button>
    </div>
  </div>
</div>`);
  const box = $("#dish-modal");
  let now = null, qty = 1;

  function draw() {
    const soup = ["pho", "spicy-soups", "kids"].includes(now.section.id);
    $("#dish-title").textContent = dishName(now);
    $(".other", box).textContent = otherName(now);
    $(".other", box).lang = otherLang();
    $(".hear", box).innerHTML = SPEAKER;
    $(".hear", box).dataset.say = now.vi;
    $(".hear", box).setAttribute("aria-label", `${T("hear")}: ${now.vi}`);
    $(".dish-tags", box).innerHTML = tagsHTML(now);
    $(".dish-desc", box).textContent = [now.about && L(now.about), now.section.note && T(now.section.note)].filter(Boolean).join(" ");
    $(".dish-stage", box).innerHTML = (now.photo ? `<img src="images/dishes/${now.photo}.webp" width="340" height="340" alt="">` : '<span class="no-photo"></span>') + (soup && !calm ? '<i class="steam"></i>'.repeat(3) : "");
    $(".dish-where", box).classList.toggle("hidden", !!$("#menu-grid"));
    count();
  }
  function count() {
    $(".dish-price", box).textContent = money(now.price);
    $(".qty strong", box).textContent = qty;
    $("[data-step='-1']", box).disabled = qty < 2;
    $("[data-step='1']", box).disabled = qty > 19;
    $("#dish-add").textContent = T("add_cart") + (qty > 1 ? ` (${money(now.price * qty)})` : "");
  }
  window.openDish = name => {
    now = dishBy(name);
    if (!now) return;
    qty = 1;
    draw();
    openModal("dish-modal");
  };
  document.addEventListener("langchange", () => { if (now) draw(); hide(); });
  document.addEventListener("click", e => {
    const step = e.target.closest("#dish-modal [data-step]"), card = e.target.closest(".fav-card"), row = e.target.closest("#menu-grid .item");
    if (step) { qty = Math.max(1, Math.min(20, qty + Number(step.dataset.step))); count(); return; }
    if (e.target.closest("#dish-add")) { closeModal(); addItem(now.en, qty); return; }
    if (e.target.closest(".dish-where")) { location.href = "menu.html?show=" + encodeURIComponent(now.en); return; }
    // Popular cards and rows of the menu. Their + and "Add to cart" buttons add right away instead.
    if (e.ctrlKey || e.metaKey || e.shiftKey || String(getSelection())) return;
    if (card && !e.target.closest("button")) { e.preventDefault(); openDish($("[data-dish-name]", card).dataset.dishName); }
    if (row && !e.target.closest(".add-btn")) openDish(row.dataset.dish);
  });

  // Phở on the popular cards steams
  if (!calm) $$(".fav-card[data-soup] .plate").forEach(p => p.insertAdjacentHTML("beforeend", '<i class="steam"></i>'.repeat(3)));

  // ---------- "Added to your cart" ----------
  document.body.insertAdjacentHTML("beforeend", '<div class="added"><span role="status"></span><button type="button" data-undo data-i18n="undo"></button><button type="button" data-view data-i18n="view_cart"></button></div>');
  const toast = $(".added");
  let last = null, timer = 0;
  const hide = () => { toast.classList.remove("show"); last = null; };
  const wait = () => { clearTimeout(timer); timer = setTimeout(hide, 5000); };
  document.addEventListener("cartadd", e => {
    if ($(".overlay.open")) return; // the open cart already shows it
    const { name, qty: n } = e.detail;
    last = { name, qty: n + (last && last.name === name ? last.qty : 0) };
    $("span", toast).textContent = T("added", { n: `${last.qty} × ${dishName(dishBy(name))}` });
    toast.classList.add("show");
    wait();
  });
  ["pointerenter", "focusin"].forEach(t => toast.addEventListener(t, () => clearTimeout(timer)));
  ["pointerleave", "focusout"].forEach(t => toast.addEventListener(t, wait));
  toast.addEventListener("click", e => {
    if (e.target.matches("[data-undo]") && last) { changeQty(last.name, -last.qty); hide(); }
    if (e.target.matches("[data-view]")) { hide(); openModal("cart-modal"); }
  });

  // ---------- A coin flies from the button to the cart ----------
  document.addEventListener("click", e => {
    const b = e.target.closest(".add-btn, .fav-add");
    if (!b || calm || !b.animate) return;
    const to = document.documentElement.classList.contains("head-away") ? $("#bar-order") : $("#cart-open"), dot = document.createElement("span");
    const mid = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    const [x, y] = mid(b), [x2, y2] = mid(to);
    dot.className = "fly-dot";
    document.body.append(dot);
    dot.animate([{ translate: `${x}px ${y}px`, scale: .6 }, { translate: `${(x + x2) / 2}px ${Math.min(y, y2) - 60}px`, scale: 1.2, offset: .5 }, { translate: `${x2}px ${y2}px`, scale: .5 }], { duration: 700, easing: "cubic-bezier(.4,0,.5,1)" }).finished.then(() => dot.remove(), () => dot.remove());
  });
})();
