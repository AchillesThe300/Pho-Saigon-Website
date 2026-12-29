// Glass look: the light that moves across the cards, and cards that tilt. Styles are in css/glass.css.
(function () {
  var CARDS = '.menu-card, .card, .cuisine, .pillar, .zodiac-item, .fav-card, .way, .map-link, .faq details, .trust-row > div, .how-grid > div';
  var TILT = '.cuisine, .pillar, .zodiac-item, .fav-card, .trust-row > div, .how-grid > div';
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var phone = matchMedia('(max-width: 640px)').matches;
  // Coloured light behind the page
  var aurora = document.createElement('div');
  aurora.className = 'aurora'; aurora.setAttribute('aria-hidden', 'true');
  aurora.innerHTML = '<i></i><i></i><i></i>';
  document.body.prepend(aurora);

  if (!('IntersectionObserver' in window)) return;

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
        var card = e.target.closest && e.target.closest(CARDS + '');
        if (last && last !== card) { last.style.removeProperty('--mx'); last.style.removeProperty('--my'); last.style.removeProperty('--rx'); last.style.removeProperty('--ry'); }
        last = card; if (!card) return;
        var r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        if (card.matches(TILT)) {
          var k = 12;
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
