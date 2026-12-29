// Glass look: what floats behind the glass, and the light that moves across it. Styles are in css/glass.css.
(function () {
  var CARDS = '.menu-card, .card, .cuisine, .pillar, .zodiac-item, .fav-card, .way, .map-link, .faq details, .trust-row > div, .how-grid > div';
  var TILT = '.cuisine, .pillar, .zodiac-item, .fav-card, .trust-row > div, .how-grid > div, .hero .tet';
  var BEDS = '.menu-grid, .cuisines, .zodiac-grid, .fav-grid, .pillars, .how-grid, .ways, .info-grid, .faq';
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var phone = matchMedia('(max-width: 640px)').matches;
  var KINDS = ['f-lantern', 'f-coin', 'f-envelope', 'f-coin', 'f-lantern'];
  var CHARS = ['Phúc', 'Lộc', 'Thọ', 'An'];   // blessing, fortune, long life, peace
  var SILK = ['#ffb41f', '#22b19a', '#ef5f9c', '#e2203a'];   // Hội An lanterns come in every colour

  // The same "random" numbers on every visit, so nothing jumps around between pages
  var seed = 11;
  function rnd(a, b) { seed = (seed * 16807) % 2147483647; return a + (b - a) * (seed / 2147483647); }
  function piece(i, left, top, reach) {
    var b = document.createElement('b');
    b.className = KINDS[i % KINDS.length];
    if (b.className === 'f-coin') b.textContent = CHARS[i % CHARS.length];
    if (b.className === 'f-lantern') { b.dataset.silk = i * 3 % 4; b.style.setProperty('--silk', SILK[i * 3 % 4]); }
    b.style.cssText += ';left:' + left + ';top:' + top + ';--x:' + Math.round(rnd(.5, 1) * reach * (i % 2 ? -1 : 1)) + 'px;--y:' + Math.round(rnd(22, 58)) +
      'px;--t:' + rnd(15, 26).toFixed(1) + 's;--d:-' + rnd(0, 26).toFixed(1) + 's;scale:' + rnd(.8, 1.3).toFixed(2);
    return b;
  }

  // Coloured light behind the page
  var aurora = document.createElement('div');
  aurora.className = 'aurora'; aurora.setAttribute('aria-hidden', 'true');
  aurora.innerHTML = '<i></i><i></i><i></i>';
  document.body.prepend(aurora);

  // A layer of floating pieces behind each group of cards
  var layers = [];
  document.querySelectorAll(BEDS).forEach(function (group) {
    if (group.parentNode.closest('.bed')) return;
    var bed = document.createElement('div'), floats = document.createElement('div');
    bed.className = 'bed'; floats.className = 'floats'; floats.setAttribute('aria-hidden', 'true');
    group.before(bed); bed.append(floats, group);
    layers.push(floats);
  });
  function fill(floats) {
    var W = floats.clientWidth, H = floats.clientHeight, step = phone ? 330 : 190, n = Math.max(phone ? 2 : 4, Math.min(phone ? 16 : 26, Math.round(H / step)));
    if (floats.dataset.n === String(n)) return;
    floats.dataset.n = n; floats.textContent = '';
    for (var i = 0; i < n; i++) {
      var short = H < 700, col = short ? (i + .5) / n : [.08, .62, .34, .9, .48, .2, .76][i % 7];
      floats.append(piece(i, 'calc(' + (col * 100).toFixed(1) + '% - 40px)', short ? rnd(16, 58).toFixed(1) + '%' : ((i + rnd(.1, .7)) / n * 100).toFixed(1) + '%', Math.min(190, W * .16)));
    }
  }
  layers.forEach(fill);
  if ('ResizeObserver' in window) {
    var sizes = new ResizeObserver(function (es) { es.forEach(function (e) { fill(e.target); }); });
    layers.forEach(function (f) { sizes.observe(f); });
  }

  // Two coins drift beside the Tết card in the hero
  var hero = document.querySelector('.hero');
  if (hero) [['12%', '66%'], ['80%', '62%']].forEach(function (p, i) {
    var b = piece([1, 3][i], p[0], p[1], phone ? 60 : 230);
    b.classList.add('afloat'); b.setAttribute('aria-hidden', 'true');
    hero.prepend(b);
  });

  if (!('IntersectionObserver' in window)) return;

  // Only the layers on screen move
  var awake = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('live', e.isIntersecting && !calm); }); }, { rootMargin: '120px' });
  layers.forEach(function (f) { awake.observe(f); });

  // Cards rise and catch the light as they come into view
  var seen = new Set();
  if (!calm) document.documentElement.classList.add('glass-on');
  var watch = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('lit'); seen.add(e.target); } else seen.delete(e.target);
    });
  }, { rootMargin: '0px 0px -5% 0px', threshold: .02 });
  function observe() { document.querySelectorAll(CARDS).forEach(function (c) { if (!c.dataset.glass) { c.dataset.glass = '1'; watch.observe(c); } }); }
  observe();
  var menu = document.getElementById('menu-grid');
  if (menu) new MutationObserver(function () { seen.clear(); observe(); }).observe(menu, { childList: true });
  if (calm) return;

  // If the page draws slowly here, switch to a lighter version of the glass.
  // Checked once after loading, then during the first few scrolls.
  var checking = false, checks = 0, root = document.documentElement;
  function check() {
    if (checking || checks > 5 || document.hidden || root.classList.contains('lite')) return;
    checking = true; checks++;
    var gaps = [], last = 0;
    requestAnimationFrame(function step(now) {
      if (last) gaps.push(now - last);
      last = now;
      if (gaps.length < 40) return requestAnimationFrame(step);
      checking = false;
      gaps.sort(function (a, b) { return a - b; });
      if (gaps[20] > 24 && !document.hidden) root.classList.add('lite');
    });
  }
  setTimeout(check, 900);
  addEventListener('scroll', function () { if (performance.now() > 1500) check(); }, { passive: true });

  var queued = false;
  function frame(fn) { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; fn(); }); }

  if (matchMedia('(hover: hover)').matches) {
    // Mouse: the light follows the pointer, and small cards tilt towards it
    var last = null;
    document.addEventListener('pointermove', function (e) {
      frame(function () {
        var card = e.target.closest && e.target.closest(CARDS + ', .hero .tet');
        if (last && last !== card) { last.style.removeProperty('--mx'); last.style.removeProperty('--my'); last.style.removeProperty('--rx'); last.style.removeProperty('--ry'); }
        last = card; if (!card) return;
        var r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        if (card.matches(TILT)) {
          var k = card.matches('.tet') ? 5 : 12;
          card.style.setProperty('--ry', ((x - .5) * k).toFixed(2) + 'deg'); card.style.setProperty('--rx', ((.5 - y) * k).toFixed(2) + 'deg');
        }
      });
    }, { passive: true });
  } else {
    // Touch: the light slides over the cards as the page scrolls
    var slide = function () {
      seen.forEach(function (c) {
        var r = c.getBoundingClientRect(), p = 1 - (r.top + Math.min(r.height, 500) / 2) / innerHeight;
        c.style.setProperty('--mx', (p * 130 - 15).toFixed(0) + '%'); c.style.setProperty('--my', Math.round(Math.min(r.height, 500) * .3) + 'px');
      });
    };
    addEventListener('scroll', function () { frame(slide); }, { passive: true });
    slide();
  }
})();
