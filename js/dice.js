// Bầu cua, the dice game of Tết, picks dinner. Each animal stands for something on the menu.
// The dice are real chance: any of the six can come up, also twice. Styles are in css/play.css.
(function () {
  const box = $("#dice");
  if (!box) return;
  // Which dishes each animal stands for
  const ANIMAL_DISHES = {
    ga: /chicken/i, tom: /shrimp/i, cua: /crab|rangoon|saigon tray|seafood/i, ca: /fish|seafood|calamari/i,
    nai: /beef|steak|brisket|flank|meatball/i, bau: /tofu|vegetable|vegetarian|veggie|edamame/i
  };
  const PICTURES = {
    ga: `<path d="M136 118c10-26 6-52 14-72 6 6 8 12 8 20 6-6 14-8 22-6-6 8-6 14-4 22 6-2 12 0 16 6-14 6-18 26-32 44z" fill="#1c6a55"/><path d="M142 116c8-20 8-40 14-56M152 116c10-10 16-22 26-28" stroke="#bfe8c8" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M86 156v28m0 0-14 6m14-6 14 6M112 156v28m0 0-14 6m14-6 14 6" stroke="#f0a010" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M66 66c14 8 14 34 30 46 16 6 36-2 60 2 0 28-22 50-56 50-34 0-54-22-54-50 0-22 6-34 4-48z" fill="#e8762a"/><path d="M50 66c-2-20 10-32 24-32 16 0 24 14 20 34-4 14 4 24-4 36-12 8-30 8-42 0 4-14 4-26 2-38z" fill="#ffc52f"/><path d="M54 40c-6-10-2-20 6-22 0 6 2 8 6 10 0-10 6-18 14-18-2 8 0 12 4 16 4-6 10-8 16-6-4 6-4 10-8 20-10 6-26 6-38 0z" fill="#d3122a"/><path d="M52 60 26 68l26 9z" fill="#f0a010"/><path d="M48 76c-8 6-10 18-2 24 8-2 12-12 10-22z" fill="#d3122a"/><circle cx="64" cy="56" r="7" fill="#1d1614"/><circle cx="66" cy="53.5" r="2.5" fill="#fff"/><path d="M96 122c10 12 26 16 42 10M92 134c10 10 24 14 38 10" stroke="#fff0c0" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    tom: `<g fill="none" stroke="#c93f16" stroke-width="4" stroke-linecap="round"><path d="M58 62C40 30 60 14 92 12M54 66C24 50 18 26 34 10"/><path d="M86 80 72 102M102 80 90 106M118 88 104 112M129 102 114 122" stroke-width="7"/></g><path d="M50 72c10-26 42-36 72-30 38 8 58 38 54 70-3 26-20 46-44 54l-8-22c14-6 24-18 24-34 0-22-18-36-38-36-22 0-34 14-60 6 0-3 0-6 0-8z" fill="#f0642c"/><path d="M128 144c-20 0-36 10-42 26 14 0 22 2 28 6-4 6-6 10-6 16 18 0 32-10 34-28z" fill="#c93f16"/><path d="M118 146c-8 6-14 12-18 22M126 152c-4 8-8 16-8 26" stroke="#ffe0c0" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M92 44c-6 12-6 24 0 34M116 43c-6 12-7 22-4 34M140 52c-10 8-14 18-14 28M160 70c-12 4-20 12-22 20M172 94c-10 0-20 4-25 10M172 120c-9-4-18-4-26 0" stroke="#ffe0c0" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="68" cy="63" r="8" fill="#1d1614"/><circle cx="70.5" cy="60" r="2.8" fill="#fff"/><path d="M50 72 26 78l22 8z" fill="#c93f16"/>`,
    cua: `<g fill="none" stroke="#d3122a" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"><path d="M56 118 30 112 18 130M54 134l-26 6-6 20M62 148l-18 16 0 18M144 118l26-6 12 18M146 134l26 6 6 20M138 148l18 16 0 18"/><path d="M62 102 40 84M138 102l22-18" stroke-width="13"/></g><path d="M42 90C22 84 12 62 22 38c6 10 12 14 20 14-2-10 2-20 12-26 14 20 14 48-12 64z" fill="#d3122a"/><path d="M158 90c20-6 30-28 20-52-6 10-12 14-20 14 2-10-2-20-12-26-14 20-14 48 12 64z" fill="#d3122a"/><path d="M100 88c34 0 54 18 54 38 0 24-24 40-54 40s-54-16-54-40c0-20 20-38 54-38z" fill="#d3122a"/><path d="M84 92 80 74m36 18 4-18" stroke="#d3122a" stroke-width="7" stroke-linecap="round"/><circle cx="79" cy="70" r="9" fill="#1d1614"/><circle cx="121" cy="70" r="9" fill="#1d1614"/><circle cx="82" cy="67" r="3" fill="#fff"/><circle cx="124" cy="67" r="3" fill="#fff"/><path d="M66 118c8-10 20-14 34-14s26 4 34 14M80 146c12 7 28 7 40 0" fill="none" stroke="#ffd9b0" stroke-width="5" stroke-linecap="round"/><circle cx="84" cy="126" r="4" fill="#ffd9b0"/><circle cx="116" cy="126" r="4" fill="#ffd9b0"/>`,
    ca: `<path d="M146 100c14-22 32-32 44-32-8 20-8 44 0 64-12 0-30-10-44-32z" fill="#1558a0"/><path d="M160 98l22-18M160 102l22 18M158 100h24" stroke="#cfe8ff" stroke-width="3.5" stroke-linecap="round"/><path d="M84 58c10-22 34-30 54-26-6 10-8 22-6 36z" fill="#1558a0"/><path d="M92 142c6 18 20 28 38 28-4-10-4-20 0-30z" fill="#1558a0"/><path d="M12 104c18-36 54-52 88-48 28 3 48 20 60 44-12 26-34 44-64 46-34 2-64-12-84-42z" fill="#1a6fc4"/><path d="M62 66c12 22 12 52 0 74" stroke="#cfe8ff" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="42" cy="92" r="10" fill="#fff"/><circle cx="42" cy="92" r="5.5" fill="#1d1614"/><path d="M14 105c8 4 16 6 24 5" stroke="#cfe8ff" stroke-width="4" stroke-linecap="round" fill="none"/><g fill="none" stroke="#cfe8ff" stroke-width="3.5" stroke-linecap="round"><path d="M80 76c8 0 8 12 0 12M80 94c8 0 8 12 0 12M80 112c8 0 8 12 0 12M98 68c8 0 8 12 0 12M98 86c8 0 8 12 0 12M98 104c8 0 8 12 0 12M98 122c8 0 8 12 0 12M116 76c8 0 8 12 0 12M116 94c8 0 8 12 0 12M116 112c8 0 8 12 0 12M133 88c7 0 7 10 0 10M133 104c7 0 7 10 0 10"/></g>`,
    nai: `<g fill="none" stroke="#7a4214" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="M82 74C64 62 50 44 48 14M56 44 34 34M64 58 40 60M118 74c18-12 32-30 34-60M144 44l22-10M136 58l24 2"/></g><path d="M74 88C54 74 36 78 26 86c10 16 28 22 48 16zM126 88c20-14 38-10 48-2-10 16-28 22-48 16z" fill="#a8621e"/><path d="M66 92c-12-6-22-6-32-4 8 6 18 8 30 8zM134 92c12-6 22-6 32-4-8 6-18 8-30 8z" fill="#f3cfa0"/><path d="M100 66c22 0 34 14 34 34 0 14-6 22-10 34-4 14-4 44-24 44s-20-30-24-44c-4-12-10-20-10-34 0-20 12-34 34-34z" fill="#a8621e"/><path d="M100 118c10 0 14 10 14 26 0 18-4 32-14 32s-14-14-14-32c0-16 4-26 14-26z" fill="#f3cfa0"/><ellipse cx="100" cy="160" rx="10" ry="7" fill="#1d1614"/><circle cx="82" cy="110" r="7" fill="#1d1614"/><circle cx="118" cy="110" r="7" fill="#1d1614"/><circle cx="84" cy="107.5" r="2.5" fill="#fff"/><circle cx="120" cy="107.5" r="2.5" fill="#fff"/><g fill="#f3cfa0"><circle cx="100" cy="82" r="4"/><circle cx="88" cy="88" r="3"/><circle cx="112" cy="88" r="3"/></g>`,
    bau: `<path d="M100 60c0-14 4-24 16-30" fill="none" stroke="#6b4a22" stroke-width="7" stroke-linecap="round"/><path d="M112 40c14-18 36-18 48-8-10 16-30 20-48 8z" fill="#2fa35c"/><path d="M116 39c14-4 26-6 40-6" stroke="#fff8e6" stroke-width="2.5" fill="none"/><path d="M100 56c20 0 31 14 31 30 0 11-5 17-5 23 0 7 26 16 26 43 0 24-23 36-52 36s-52-12-52-36c0-27 26-36 26-43 0-6-5-12-5-23 0-16 11-30 31-30z" fill="#1f8a4c"/><path d="M82 78c2-8 8-12 14-13M66 150c1-12 8-21 17-26" stroke="#c9f0b0" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M76 111c14 7 34 7 48 0" stroke="#fff8e6" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M100 172v-22m-16 18 4-18m28 18-4-18" stroke="#fff8e6" stroke-width="3.5" stroke-linecap="round"/>`
  };
  const KINDS = Object.keys(ANIMAL_DISHES), table = $(".table", box), dice = $$(".die", box), picks = $(".picks", box), go = $("#dice-go");
  const any = list => list[Math.floor(Math.random() * list.length)];
  let rolled = [], busy = false;

  function legend() {
    $(".means", box).innerHTML = KINDS.map(k => `<li><svg viewBox="0 0 200 200" aria-hidden="true">${PICTURES[k]}</svg><span>${T("dice_" + k)}</span></li>`).join("");
    go.textContent = T(rolled.length ? "dice_again" : "dice_go");
    show();
  }
  function show() {
    picks.innerHTML = rolled.map(({ dish }) => {
      const d = dishBy(dish);
      return `<div class="pick" data-dish="${esc(d.en)}">${photo(d, 76)}<div><button class="name" type="button">${esc(dishName(d))}</button>${otherName(d) ? `<span class="other" lang="${otherLang()}">${esc(otherName(d))}</span>` : ""}</div><div class="row"><span class="price">${money(d.price)}</span><button class="add-btn" type="button" aria-label="${esc(T("add_label", { n: dishName(d) }))}">+</button></div></div>`;
    }).join("");
  }
  // Two alike give two different dishes. Drinks and the small bowls for kids stay out of the game.
  function roll() {
    const taken = new Set();
    rolled = [0, 1, 2].map(() => {
      const animal = any(KINDS), fits = DISHES.filter(d => !["drinks", "kids"].includes(d.section.id) && !taken.has(d.en) && ANIMAL_DISHES[animal].test(d.en)), dish = any(fits).en;
      taken.add(dish);
      return { animal, dish };
    });
  }
  const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
  async function shake() {
    if (busy) return;
    busy = true;
    if (table.classList.contains("open")) { table.classList.remove("open"); await wait(640); }
    picks.textContent = "";
    table.classList.add("shake");
    if (navigator.vibrate && !calm) navigator.vibrate([40, 40, 40, 40, 40, 40, 60]);
    roll();
    rolled.forEach(({ animal }, i) => { dice[i].src = `images/dice/${animal}${i === 1 ? 1 : Math.round(Math.random())}.webp`; });
    await Promise.all([wait(1050), ...dice.map(d => d.decode().catch(() => {}))]);
    table.classList.remove("shake");
    await wait(160);
    table.classList.add("open");
    await wait(520);
    go.textContent = T("dice_again");
    $("#dice-said").textContent = T("dice_said", { list: rolled.map(r => T("dice_" + r.animal)).join(", ") });
    show();
    busy = false;
  }
  go.addEventListener("click", shake);
  $(".table > button", box).addEventListener("click", shake);
  picks.addEventListener("click", e => {
    const card = e.target.closest(".pick");
    if (!card) return;
    if (e.target.closest(".add-btn")) addItem(card.dataset.dish); else openDish(card.dataset.dish);
  });
  document.addEventListener("langchange", legend);
})();
