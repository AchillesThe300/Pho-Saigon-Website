// Quick answers: a small helper that answers from the menu, the hours and the words of this site.
// It runs on the visitor's own device. Nothing that is typed here is sent anywhere, and it never makes anything up.
(function () {
  document.body.insertAdjacentHTML("beforeend", `
<button class="chat-fab" id="chat-fab" type="button" aria-expanded="false" aria-controls="chat-panel"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3C6.5 3 2 6.6 2 11c0 2.5 1.4 4.7 3.7 6.2L5 21l4.3-2.3c.9.2 1.8.3 2.7.3 5.5 0 10-3.6 10-8s-4.5-8-10-8z"/></svg><span data-i18n="chat_btn"></span></button>
<div class="chat-panel" id="chat-panel" role="dialog" aria-labelledby="chat-title" hidden>
  <div class="chat-head"><span id="chat-title" data-i18n="chat_t"></span><button class="close" type="button" id="chat-close" data-i18n-label="close">&times;</button></div>
  <div class="chat-log" id="chat-log" role="log"></div>
  <form class="chat-form" id="chat-form"><input id="chat-input" type="text" maxlength="200" autocomplete="off" data-i18n-hint="chat_hint" data-i18n-label="chat_hint"><button class="btn" type="submit" data-i18n="chat_send"></button></form>
</div>`);
  const fab = $("#chat-fab"), panel = $("#chat-panel"), log = $("#chat-log"), box = $("#chat-input");
  let opener = null;

  const names = (list, price) => list.map(d => { const other = otherName(d); return `${dishName(d)}${other ? ` (${other})` : ""}${price ? " " + money(d.price) : ""}`; }).join(", ");
  const tagged = tag => DISHES.filter(d => (d.tags || []).includes(tag));
  const phone = [PHONE_LINK, "call_num"], order = [ORDER_PAGE, "open_pay"], way = [DIRECTIONS, "directions"];

  // Common words that say nothing about a dish, without accents
  const SMALL = new Set(("a an the i you we is are do does have has what which how much many any some of for with and or in on at to me my your please can could would like want get price cost costs menu dish dishes food tell about there it that this " +
    "co khong nao gi la mon bao nhieu tien gia mot cho toi minh ban quan va voi duoc an xin hoi thuc don o " +
    "el la los las un una unos que cual cuanto cuesta cuestan tiene tienen hay de del con sin y para mi su por favor quiero precio plato platos menu es son " +
    "le les un une des du de la et ou avec est sont vous avez quel quelle quels quelles combien coute je voudrais prix plat plats s il vous plait").split(" "));
  function findIn(text) {
    const words = wanted(text).filter(w => !SMALL.has(w));
    if (!words.length) return [];
    // The dishes whose names hold the most of these words
    const scored = DISHES.map(d => { const own = d.names.join(" ").split(" "); return [d, words.filter(w => own.includes(w) || own.includes(SAME_WORD[w]) || (w.length > 3 && wordFits(w, own))).length]; });
    const best = Math.max(...scored.map(([, n]) => n));
    return best ? scored.filter(([, n]) => n === best).map(([d]) => d) : [];
  }

  // The first line that fits the question gives the answer. Questions are compared without accents, in all four languages.
  const ANSWERS = [
    [/\b(allerg\w*|alerg\w*|gluten|celia\w*|coelia\w*|di ung|msg|bot ngot|nuts?)\b/, () => [T("chat_allergy"), phone]],
    [/\b(how much|price|cost|costs|bao nhieu|cuanto|cuesta|precio|combien|prix)\b/, q => dishes(q)],
    [/\b(open|opens|close|closes|closed|closing|hours?|time|today|tomorrow|(mon|tues|wednes|thurs|fri|satur|sun)day|mo cua|dong cua|gio|hom nay|thu (hai|ba|tu|nam|sau|bay)|chu nhat|abiert\w*|abren?|cerrad\w*|cierran?|horarios?|hoy|jueves|ouvert\w*|ouvrez|ferme\w*|horaires?|heures?|aujourd hui|jeudi)\b/, () => [openStatus().text + ".\n" + hoursLines().join("\n")]],
    [/\b(party|parties|cater\w*|events?|office|tiec|dat tiec|eventos?|fiesta|oficina|fete|traiteur|bureau)\b/, () => [T("p3_p"), phone]],
    [/\b(deliver\w*|pick ?up|carry ?out|take ?out|to go|dine|eat in|giao|mang ve|domicilio|entreg\w*|recoger|llevar|livr\w+|emporter|sur place)\b/, () => [T("a1"), order]],
    [/\b(where|address|located|location|directions?|map|o dau|dia chi|duong di|duong|donde|direccion|ubicacion|llegar|ou|adresse|itineraire)\b/, () => [T("chat_where"), way]],
    [/\b(vegetarian\w*|vegan\w*|vege\w*|veg|veggie|chay|meatless)\b/, () => [T("chat_veg", { list: names(DISHES.filter(d => (d.tags || []).includes("vegetarian") || /veggie broth/i.test(d.en))) })]],
    [/\b(spicy|spice|hot|cay|picant\w*|epice\w*|piquant\w*)\b/, q => /\bhot pot\b/.test(q) ? dishes(q) : [T("chat_spicy", { list: names([...tagged("spicy"), ...DISHES.filter(d => d.section.id === "spicy-soups")]) })]],
    [/\b(popular|best|favou?rites?|recommend\w*|known for|famous|ngon nhat|noi tieng|goi y|mejor\w*|recomiend\w*|conoce\w*|meilleurs?|recommand\w*|conseill\w*)\b/, () => [T("chat_popular", { list: names(tagged("popular").slice(0, 5)) })]],
    [/\b(pay|paying|payment|cards?|cash|tip|thanh toan|tra tien|the tin dung|tien mat|pagar|pago|tarjeta|efectivo|propina|payer|paiement|carte|especes|pourboire)\b/, () => [T("chat_pay"), order]],
    [/\b(phone|call|number|contact|email|dien thoai|so dien|goi|lien he|telefono|llamar|numero|contacto|telephone|appeler)\b/, () => [T("chat_phone"), phone]],
    [/\b(thanks?|thank you|cam on|gracias|merci)\b/, () => [T("chat_thanks")]],
    [/^(hi|hello|hey|xin chao|chao|hola|bonjour|salut)\b/, () => [T("chat_hi")]]
  ];
  function dishes(q) {
    const found = findIn(q);
    if (!found.length) return null;
    return [T("chat_dishes", { list: names(found.slice(0, 5), true) + (found.length > 5 ? " " + T("and_more", { n: found.length - 5 }) : "") }), ["menu.html", "hero_menu"]];
  }
  function answer(text) {
    const q = plain(text);
    for (const [fits, reply] of ANSWERS) if (fits.test(q)) { const out = reply(q); if (out) return out; }
    return dishes(q) || (/\b(order|dat mon|goi mon|pedir|pedido|commander|commande)\b/.test(q) ? [T("chat_order"), order] : [T("chat_unknown"), phone]);
  }

  function say(text, me, link) {
    const m = document.createElement("div");
    m.className = me ? "msg me" : "msg";
    m.textContent = text;
    if (link) {
      const a = document.createElement("a");
      a.href = link[0]; a.textContent = T(link[1]);
      if (/^https/.test(link[0])) { a.target = "_blank"; a.rel = "noopener"; }
      m.append(document.createElement("br"), a);
    }
    log.append(m);
    log.scrollTop = me ? log.scrollHeight : m.offsetTop - log.offsetTop - 60;
  }
  function start() {
    log.textContent = "";
    say(T("chat_hi"));
    log.insertAdjacentHTML("beforeend", `<div class="chat-try">${[1, 2, 3, 4].map(n => `<button type="button">${esc(T("chat_q" + n))}</button>`).join("")}</div>`);
  }
  function ask(text) {
    if (!text.trim()) return;
    say(text.trim(), true);
    const [reply, link] = answer(text);
    setTimeout(say, 260, reply, false, link);
  }
  const show = open => {
    if (open) opener = document.activeElement;
    panel.hidden = !open;
    fab.classList.toggle("hidden", open);
    fab.setAttribute("aria-expanded", open);
    if (open) { if (!log.children.length) start(); box.focus(); } else if (opener && opener.offsetParent !== null) opener.focus(); else fab.focus();
  };
  fab.addEventListener("click", () => show(true));
  $("#chat-close").addEventListener("click", () => show(false));
  panel.addEventListener("keydown", e => { if (e.key === "Escape") show(false); });
  $$("[data-open-chat]").forEach(b => b.addEventListener("click", () => show(true)));
  log.addEventListener("click", e => { if (e.target.closest(".chat-try button")) ask(e.target.textContent); });
  $("#chat-form").addEventListener("submit", e => { e.preventDefault(); ask(box.value); box.value = ""; });
  document.addEventListener("langchange", () => { if (log.children.length) start(); });
})();
