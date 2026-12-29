// The street on the home page: traffic, a clock that changes the light, and a look to the left and right on phones.
// Styles are in css/street.css. The hour itself comes from js/hour.js.
(function () {
  const root = document.documentElement, hero = $(".hero"), HOURS_OF_DAY = ["day", "dusk", "night"];
  const street = $(".street"), btn = $("#hour");

  // ---------- The clock: day, dusk, night, and back to Lexington's own hour ----------
  const label = () => {
    const now = new Intl.DateTimeFormat({ en: "en-US", vi: "vi", es: "es-US", fr: "fr" }[LANG], { timeZone: "America/New_York", hour: "numeric", minute: "2-digit" }).format(new Date());
    const own = !store.hour();
    $("span", btn).textContent = own ? T("hour_now", { t: now }) : T("hour_" + root.dataset.hour);
    btn.setAttribute("aria-label", `${$("span", btn).textContent}. ${T("hour_change")}`);
  };
  store.hour = v => { try { if (v === undefined) return sessionStorage.getItem("ps_hour"); if (v) sessionStorage.setItem("ps_hour", v); else sessionStorage.removeItem("ps_hour"); } catch (_) { return null; } };
  const real = root.dataset.hour;
  if (btn) {
    btn.addEventListener("click", () => {
      const next = HOURS_OF_DAY[(HOURS_OF_DAY.indexOf(root.dataset.hour) + 1) % 3], img = $(".street > img"), old = img.cloneNode();
      // The old picture fades over the new one
      old.className = "old"; old.removeAttribute("data-scene"); old.style.cssText = "position:absolute;inset:0;z-index:1";
      root.dataset.hour = next;
      store.hour(next);
      const load = new Image(); load.dataset.scene = "street"; load.sizes = img.sizes; scene(load);
      if (!calm) img.after(old);
      const show = () => { scene(img); if (!calm) old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: "ease" }).finished.then(() => old.remove(), () => old.remove()); };
      load.decode().then(show, show);
      $$(".bike").forEach(b => { $("img", b).src = bikeFile(b.dataset.kind); });
      label();
    });
    document.addEventListener("langchange", label);
    setInterval(label, 20000);
  }
  if (!street) return;

  // ---------- Traffic ----------
  const bikeFile = kind => `images/street/bike-${kind}-${root.dataset.hour}.webp`;
  const bubble = (el, text) => { $$(".says", el).forEach(s => s.remove()); const s = document.createElement("b"); s.className = "says"; s.textContent = text; el.append(s); setTimeout(() => s.remove(), 1500); };
  let seen = true, sound = null;
  if ("IntersectionObserver" in window) new IntersectionObserver(e => { seen = e[0].isIntersecting; hero.classList.toggle("away", !seen); }).observe(hero);
  const KINDS = ["pho", "aodai", "hoa", "bong"];
  let turn = Math.floor(Math.random() * 4);
  function send() {
    const kind = KINDS[turn++ % 4], b = document.createElement("i"), img = new Image();
    // Balloons are the only load that looks the same from both sides, so that rider also takes the near lane
    const near = kind === "bong" && Math.random() < .6;
    b.className = "bike" + (kind === "bong" ? " big" : "") + (near ? " near" : "");
    b.dataset.kind = kind;
    b.style.setProperty("--t", (kind === "pho" ? 9 : 11 + Math.random() * 6).toFixed(1) + "s");
    img.alt = ""; img.src = bikeFile(kind);
    if (near) img.style.scale = "-1 1";
    b.append(img);
    img.decode().then(() => street.append(b), () => {});
    b.addEventListener("animationend", e => { if (e.target === b) b.remove(); });
  }
  if (!calm) {
    const next = () => { if (seen && !document.hidden && $$(".bike").length < 3 && !root.classList.contains("lite")) send(); setTimeout(next, 3400 + Math.random() * 4200); };
    setTimeout(next, 1500);
  }
  // A press on a bike honks. The cat answers too.
  function honk() {
    try {
      sound = sound || new (window.AudioContext || window.webkitAudioContext)();
      [0, .16].forEach(t => { const o = sound.createOscillator(), g = sound.createGain(), at = sound.currentTime + t; o.type = "square"; o.frequency.value = 466; g.gain.setValueAtTime(.05, at); g.gain.exponentialRampToValueAtTime(.001, at + .12); o.connect(g).connect(sound.destination); o.start(at); o.stop(at + .13); });
    } catch (_) { /* no sound here */ }
  }
  street.addEventListener("click", e => {
    const bike = e.target.closest(".bike"), cat = e.target.closest(".cat");
    if (bike) { bubble(bike, "Bíp bíp!"); honk(); }
    if (cat) bubble(cat, "Meo!");
  });

  // ---------- The street moves a little with the mouse, and the name sinks behind the roofs on the way down ----------
  if (!calm) {
    let waiting = false;
    const draw = fn => { if (waiting) return; waiting = true; requestAnimationFrame(() => { waiting = false; fn(); }); };
    if (matchMedia("(hover: hover)").matches) hero.addEventListener("pointermove", e => draw(() => hero.style.setProperty("--px", (e.clientX / innerWidth * 2 - 1).toFixed(3))), { passive: true });
    addEventListener("scroll", () => { if (scrollY < innerHeight * 1.2) draw(() => hero.style.setProperty("--sy", Math.max(0, scrollY))); }, { passive: true });
  }

  // ---------- Phones: slide a finger to look down the street ----------
  let from = null, pan = 0, moved = false;
  const room = () => Math.max(0, (street.offsetWidth - innerWidth) / 2);
  const set = v => { pan = Math.max(-room(), Math.min(room(), v)); hero.style.setProperty("--pan", pan.toFixed(1) + "px"); };
  hero.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse" && room() > 4) { from = { x: e.clientX, pan }; moved = false; } }, { passive: true });
  addEventListener("pointermove", e => { if (!from) return; const d = e.clientX - from.x; if (Math.abs(d) > 6) moved = true; if (moved) set(from.pan + d); }, { passive: true });
  ["pointerup", "pointercancel"].forEach(t => addEventListener(t, () => { from = null; }));
  hero.addEventListener("click", e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  addEventListener("resize", () => set(pan));
  // Keyboard: a shop outside the screen slides into view
  $$(".shop", street).forEach(a => a.addEventListener("focus", () => { hero.scrollLeft = 0; if (room() > 4) set(street.offsetWidth / 2 - (a.offsetLeft + a.offsetWidth / 2)); }));
})();
