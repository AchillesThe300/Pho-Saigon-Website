// 3D pictures. Each one is a model filmed frame by frame and saved as a strip in images/3d/. Styles are in css/3d.css.
(function () {
  // name: [frames, way, seconds, frame width, frame height]. Way: 0 goes round, 1 goes there and back, 2 plays once.
  const FILMS = {
    bowl: [20, 0, 6, 261, 181], spicy: [20, 0, 6.4, 261, 181], curry: [20, 0, 6.2, 265, 170], claypot: [14, 1, 3.2, 254, 132], com: [14, 1, 3.2, 269, 175], noodles: [14, 1, 3.2, 284, 176],
    banhmi: [14, 1, 3.2, 288, 145], goicuon: [14, 1, 3.2, 261, 132], eggrolls: [14, 1, 3.2, 253, 159], boba: [20, 0, 5, 141, 277], hat: [20, 0, 5, 266, 207], bag: [14, 1, 3.2, 258, 269],
    coin: [24, 0, 5, 156, 156], lixi: [24, 1, 3.4, 300, 300], lixiOpen: [22, 2, 1.5, 300, 300],
    book: [26, 1, 2.8, 180, 200], card: [24, 1, 3, 200, 140], clock: [24, 0, 4, 170, 179], pin: [24, 0, 2.6, 130, 186], phone: [24, 0, 2.2, 190, 133], bubble: [22, 0, 3, 170, 154],
    rat: [22, 0, 3, 150, 147], buffalo: [22, 0, 3, 170, 170], tiger: [22, 0, 3, 150, 142], cat: [22, 0, 3, 150, 170], dragon: [26, 0, 3, 150, 163], snake: [22, 0, 3, 150, 144],
    horse: [22, 0, 3, 150, 167], goat: [22, 0, 3, 150, 178], monkey: [22, 0, 3, 150, 156], rooster: [22, 0, 3, 150, 158], dog: [22, 0, 3, 150, 156], pig: [22, 0, 3, 150, 156]
  };
  if (!("IntersectionObserver" in window)) return;

  // Files load shortly before they are needed, and only pictures on screen move
  const loads = {}, path = name => `images/3d/${name}.webp`;
  const load = name => loads[name] = loads[name] || new Promise((ok, no) => { const i = new Image(); i.onload = ok; i.onerror = no; i.src = path(name); });
  function show(el, name) {
    const [frames, way, seconds, w, h] = FILMS[name], set = (k, v) => el.style.setProperty(k, v);
    set("--frames", frames); set("--time", seconds + "s"); set("--ratio", w + "/" + h); set("--way", way === 1 ? "alternate" : "normal");
    set("--rest", (way === 1 ? Math.round((frames - 1) / 2) : way === 2 ? frames - 1 : 0) / frames); // the frame shown when nothing moves
    el.classList.toggle("once", way === 2);
    return load(name).then(() => { el.firstChild.style.backgroundImage = `url("${path(name)}")`; });
  }
  const near = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting && e.target.start3d) { e.target.start3d(); e.target.start3d = null; near.unobserve(e.target); }
  }), { rootMargin: "500px" });
  const seen = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("on", e.isIntersecting && !calm)), { rootMargin: "40px" });

  function film(name) {
    const el = document.createElement("i");
    el.className = "d3";
    el.setAttribute("aria-hidden", "true");
    el.style.setProperty("--ratio", FILMS[name][3] + "/" + FILMS[name][4]);
    el.append(document.createElement("em")); // the strip
    seen.observe(el);
    return el;
  }
  // Puts a 3D picture in place of a flat one. The flat one stays until the picture has loaded, and if it never does.
  function swap(box, name) {
    if (!box || box.dataset.has3d) return;
    box.dataset.has3d = name;
    box.start3d = () => { const el = film(name); show(el, name).then(() => { box.classList.add("is3d"); box.prepend(el); }, () => { delete box.dataset.has3d; }); };
    near.observe(box);
  }
  function fill(box, name) {
    const el = film(name);
    box.append(el);
    box.start3d = () => show(el, name).catch(() => box.remove());
    near.observe(box);
    return box;
  }
  // ---------- The lucky envelope ----------
  const lixi = $("#lixi");
  if (lixi) {
    swap(lixi, "lixi");
    lixi.addEventListener("click", () => {
      const el = $(".d3", lixi);
      if (!el) return;
      show(el, "lixiOpen").then(() => { const strip = el.firstChild; strip.style.animationName = "none"; void strip.offsetWidth; strip.style.animationName = ""; }, () => {});
    });
    lixi.addEventListener("pointerenter", () => load("lixiOpen").catch(() => {}), { once: true });
  }

  // ---------- Cards, the empty cart and the finished order ----------
  $$("[data-film3d]").forEach(box => fill(box, box.dataset.film3d));
  swap($(".map-pin"), "pin");
  $$(".zodiac-item .zpic").forEach(z => swap(z, z.dataset.film));

  // ---------- Menu sections (site.js draws the menu again for each category and language) ----------
  const SECTIONS = { appetizers: "goicuon", pho: "bowl", "spicy-soups": "spicy", sandwiches: "banhmi", vermicelli: "eggrolls", "rice-plates": "com", "hot-pot": "claypot", curries: "curry", "pad-viet": "noodles", "stir-fried-noodles": "noodles", kids: "hat", drinks: "boba" };
  const grid = $("#menu-grid");
  if (grid) new MutationObserver(() => $$(".sec3d:empty", grid).forEach(box => { const name = SECTIONS[box.dataset.section]; if (name) { box.classList.add("pic3d"); fill(box, name); } else box.remove(); })).observe(grid, { childList: true });

  // The coin that flies to the cart
  if (!calm) load("coin").then(() => document.documentElement.classList.add("coin3d"), () => {});
})();
