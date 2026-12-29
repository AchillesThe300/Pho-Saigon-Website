// The bowl of phở on the home page. It was filmed frame by frame while it filled up, and scrolling plays the film.
// At the end the guest adds the herbs. Styles are in css/play.css.
(function () {
  const story = $("#kitchen");
  if (!story) return;
  const bowl = $("#my-bowl"), canvas = $("canvas", bowl), steps = $$(".step", story), long = $(".story-long", story), FRAMES = 54;
  const small = matchMedia("(max-width: 860px)").matches, saving = navigator.connection && navigator.connection.saveData;

  // ---------- The film ----------
  const served = $(".served", bowl);
  const finish = () => { served.src = served.src || served.dataset.src; bowl.classList.add("done", "hot"); };
  if (calm || saving || innerHeight < 600 || !("IntersectionObserver" in window)) {
    story.classList.add("still", "end");
    steps.forEach((s, i) => s.classList.toggle("on", i === steps.length - 1));
    finish();
  } else {
    // Phones get smaller pictures, and every second one
    const list = small ? [0, ...Array.from({ length: FRAMES / 2 }, (_, i) => i * 2 + 1)] : Array.from({ length: FRAMES }, (_, i) => i);
    const file = n => `images/bowl/${small ? "s" : ""}${String(n).padStart(2, "0")}.webp`, film = list.map(() => null), ctx = canvas.getContext("2d");
    let at = -1, wanted = 0, loading = false;
    canvas.width = small ? 500 : 800; canvas.height = small ? 430 : 688;
    const draw = () => {
      // The nearest frame that has arrived
      let best = -1;
      for (let d = 0; d < film.length && best < 0; d++) for (const i of [wanted - d, wanted + d]) if (film[i]) { best = i; break; }
      if (best < 0 || best === at) return;
      at = best;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(film[best], 0, 0, canvas.width, canvas.height);
    };
    const get = i => new Promise(done => { const img = new Image(); img.onload = () => { (img.decode ? img.decode() : Promise.resolve()).then(() => { film[i] = img; draw(); done(); }, done); }; img.onerror = done; img.src = file(list[i]); });
    // First a rough version of the whole film, then the frames in between
    const loadAll = async () => {
      if (loading) return;
      loading = true;
      served.src = served.dataset.src;
      const order = [...new Set([0, list.length - 1, ...[8, 4, 2, 1].flatMap(s => list.map((_, i) => i).filter(i => i % s === 0))])];
      await Promise.all([0, 1, 2, 3, 4].map(async () => { while (order.length) await get(order.shift()); }));
    };
    new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { loadAll(); o.disconnect(); } }, { rootMargin: "1400px 0px" }).observe(story);
    get(0);

    // ---------- Scrolling plays it ----------
    const WHEN = [0, .30, .56, .86]; // where each step begins
    let busy = false;
    const play = () => {
      busy = false;
      const room = long.offsetHeight - innerHeight, p = Math.max(0, Math.min(1, -long.getBoundingClientRect().top / room));
      const film01 = Math.min(1, p / .9); // the last bit of scrolling holds the finished bowl
      wanted = Math.round(film01 * (list.length - 1));
      draw();
      const step = WHEN.filter(w => film01 >= w).length - 1;
      steps.forEach((s, i) => { s.classList.toggle("on", i === step); s.classList.toggle("past", i < step); s.inert = i !== step; });
      const end = film01 >= .995;
      story.classList.toggle("end", film01 > .84);
      story.classList.toggle("pinned", p > 0 && p < 1);
      bowl.classList.toggle("hot", film01 > .62);
      bowl.classList.toggle("done", end && served.complete && !!served.naturalWidth);
      if (!end && picked.size) clear();
    };
    addEventListener("scroll", () => { if (!busy) { busy = true; requestAnimationFrame(play); } }, { passive: true });
    addEventListener("resize", play);
    served.addEventListener("load", play);
    $(".story-go", story).addEventListener("click", () => scrollTo({ top: long.getBoundingClientRect().top + scrollY + long.offsetHeight - innerHeight, behavior: "instant" }));
    setTimeout(play);
  }

  // ---------- The herbs ----------
  // Each herb is one picture of the whole bowl with only that herb in it, so it always lands in its place
  const picked = new Set(), buttons = $$("[data-herb]", story), said = $("#bowl-said");
  const tell = () => {
    const names = [...picked].map(h => T("g_" + h));
    said.textContent = !names.length ? "" : names.length === buttons.length ? T("bowl_all") : T("bowl_in", { list: names.join(", ") });
    $("#bowl-reset").classList.toggle("hidden", !names.length);
    buttons.forEach(b => b.setAttribute("aria-pressed", picked.has(b.dataset.herb)));
  };
  const take = herb => $$(`.herb[data-of=${herb}]`, bowl).forEach(i => i.remove());
  function clear() { picked.forEach(take); picked.clear(); tell(); }
  function drop(herb) {
    const img = new Image();
    img.src = `images/bowl/put_${herb}.webp`; img.alt = ""; img.className = "herb"; img.dataset.of = herb;
    // Lime and herbs lie on top of the sprouts and onions
    img.style.zIndex = { sprouts: 1, onion: 1, jalapeno: 1, basil: 1, lime: 2, cilantro: 2 }[herb];
    img.onerror = () => img.remove();
    bowl.append(img);
    if (calm || !img.animate) return;
    img.animate([{ translate: "0 -62%", scale: 1.16, opacity: 0 }, { opacity: 1, offset: .3 }, { translate: "0 0", scale: 1, offset: .72, easing: "cubic-bezier(.3,0,.4,1)" }, { translate: "0 -2.2%", scale: 1.012, offset: .84 }, { translate: "0 0", scale: 1 }], { duration: 640, easing: "cubic-bezier(.45,0,.9,.6)", fill: "backwards" });
  }
  buttons.forEach(b => {
    b.addEventListener("pointerenter", () => { new Image().src = `images/bowl/put_${b.dataset.herb}.webp`; }, { once: true });
    b.addEventListener("click", () => {
      const herb = b.dataset.herb;
      if (picked.has(herb)) { picked.delete(herb); take(herb); } else { picked.add(herb); drop(herb); }
      tell();
    });
  });
  $("#bowl-reset").addEventListener("click", () => { clear(); buttons[0].focus({ preventScroll: true }); });
  document.addEventListener("langchange", tell);
})();
