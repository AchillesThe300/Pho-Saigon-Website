// Motion: fireworks, coin bursts, the welcome entrance and the scroll lantern. Styles are in css/motion.css.
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var root = document.documentElement, hero = document.querySelector('.hero'), phone = matchMedia('(max-width: 640px)').matches;
  var GOLD = ['#fff3c4', '#ffd873', '#ffc52f', '#7ff0dd', '#ff8fb4'];
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

  // ---------- A canvas that only draws while something on it is moving ----------
  function stage(className, parent) {
    var canvas = document.createElement('canvas'), ctx = canvas.getContext('2d'), bits = [], last = 0, w = 0, h = 0;
    canvas.className = className; canvas.setAttribute('aria-hidden', 'true');
    parent.prepend(canvas);
    function size() {
      var k = Math.min(window.devicePixelRatio || 1, 1.5);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * k; canvas.height = h * k; ctx.setTransform(k, 0, 0, k, 0, 0);
    }
    function draw(now) {
      var gone = (now - last) / 1000, dt = Math.min(.034, gone); last = now;   // pieces age in real time, also when a device draws slowly
      ctx.clearRect(0, 0, w, h);
      // A rocket adds its sparks while this runs, so new pieces are collected separately
      var moving = bits; bits = [];
      moving = moving.filter(function (b) { b.age += gone; return b.age < b.life && b.step(b, dt, ctx) !== false; });
      bits = moving.concat(bits);
      ctx.globalAlpha = 1;
      if (bits.length) requestAnimationFrame(draw); else last = 0;
    }
    return {
      add: function (list) {
        if (!last) { size(); last = performance.now(); requestAnimationFrame(function (now) { last = now; draw(now); }); }
        bits = bits.concat(list).slice(-420);
      },
      size: function () { return [canvas.clientWidth, canvas.clientHeight]; }
    };
  }

  // ---------- Fireworks ----------
  function spark(b, dt, ctx) {
    b.vx *= 1 - 1.5 * dt; b.vy = b.vy * (1 - 1.5 * dt) + 70 * dt;
    b.x += b.vx * dt; b.y += b.vy * dt;
    ctx.globalCompositeOperation = 'lighter';   // sparks glow where they cross
    ctx.globalAlpha = Math.pow(1 - b.age / b.life, 1.1);
    ctx.strokeStyle = b.color; ctx.lineWidth = b.size; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - b.vx * .1, b.y - b.vy * .1); ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
  }
  function explode(show, x, y) {
    var n = phone ? 36 : 66, force = rnd(phone ? 140 : 210, phone ? 190 : 310), color = pick(GOLD), other = pick(GOLD), list = [];
    for (var i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2, v = force * (i % 3 ? 1 : .55) * rnd(.85, 1.1);
      list.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, size: phone ? rnd(1.5, 2.8) : rnd(2, 3.6), color: i % 3 ? color : other, age: 0, life: rnd(1, 1.7), step: spark });
    }
    show.add(list);
  }
  function rocket(show, x, y) {
    var h = show.size()[1], from = Math.min(h, y + 320), time = .75;
    show.add([{ age: 0, life: 2, step: function (b, dt, ctx) {
      var p = Math.min(1, b.age / time), e = 1 - Math.pow(1 - p, 2), at = from + (y - from) * e;
      ctx.globalAlpha = .9; ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, at); ctx.lineTo(x, at + 26 * (1 - p) + 4); ctx.stroke();
      if (p === 1) { explode(show, x, y); return false; }
    } }]);
  }

  // ---------- Coins, blossom petals and red paper ----------
  function flutter(b, dt, ctx) {
    b.vy += 620 * dt; b.vx *= 1 - .9 * dt; b.vy *= 1 - .9 * dt;
    b.x += b.vx * dt; b.y += b.vy * dt; b.turn += b.spin * dt;
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.turn * .4); ctx.scale(1, Math.cos(b.turn));
    ctx.globalAlpha = Math.min(1, (b.life - b.age) * 2.5);
    ctx.fillStyle = b.color;
    if (b.coin) { ctx.beginPath(); ctx.arc(0, 0, b.size, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(143,7,34,.45)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, b.size * .62, 0, 7); ctx.stroke(); }
    else ctx.fillRect(-b.size * .6, -b.size, b.size * 1.2, b.size * 2);
    ctx.restore();
  }
  var front = null;
  function burst(x, y, n, force) {
    front = front || stage('burst', document.body);
    var list = [];
    for (var i = 0; i < n; i++) {
      var a = rnd(-Math.PI * .95, -Math.PI * .05), v = rnd(.35, 1) * force, coin = i % 5 < 3;
      list.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, turn: rnd(0, 6), spin: rnd(-12, 12), size: coin ? rnd(5, 9) : rnd(4, 7), coin: coin,
        color: coin ? pick(['#ffe48a', '#e6b325', '#f3c440']) : pick(['#e2203a', '#ff9dbd', '#ffd873']), age: 0, life: rnd(1.3, 2.4), step: flutter });
    }
    front.add(list);
  }
  function middle(el) { var r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }

  // ---------- Welcome ----------
  if (hero) {
    // The name, letter by letter. Screen readers still read it as one name.
    var h1 = hero.querySelector('h1'), n = 0;
    h1.setAttribute('aria-label', h1.textContent.trim());
    (function split(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType !== 3) return split(c);
        var out = document.createDocumentFragment();
        c.data.split(/(\s+)/).forEach(function (part) {
          if (!part.trim()) return out.append(part);
          var word = document.createElement('span'); word.className = 'word'; word.setAttribute('aria-hidden', 'true');
          part.split('').forEach(function (ch) { var s = document.createElement('span'); s.className = 'letter'; s.style.setProperty('--i', n++); s.textContent = ch; word.append(s); });
          out.append(word);
        });
        c.replaceWith(out);
      });
    })(h1);

    root.classList.remove('entering');

    // The bowl lands on the table and the lanterns drop in from above
    if (Element.prototype.animate) {
      var bowl = hero.querySelector('.hero-bowl');
      if (bowl) bowl.animate([{ scale: 2.6, opacity: 0 }, { scale: .9, opacity: 1, offset: .7 }, { scale: 1, opacity: 1 }], { duration: 620, easing: 'cubic-bezier(.3,0,.3,1)' });
      hero.querySelectorAll('.lantern').forEach(function (l, i) {
        try { l.animate([{ transform: 'translateY(-420px)' }, { transform: 'translateY(26px)', offset: .7 }, { transform: 'translateY(-8px)', offset: .87 }, { transform: 'translateY(0)' }], { duration: 1300, delay: 120 + i * 130, easing: 'ease-out', fill: 'backwards', composite: 'add' }); } catch (_) { /* older browsers: the lanterns are simply there */ }
      });
    }

    // Fireworks while the welcome is on screen. Tapping the green background sends one up.
    var sky = stage('fireworks', hero), seen = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }, { threshold: .25 }).observe(hero);
    var auto = function (side) {
      var s = sky.size(), x = side ? rnd(.72, .93) : rnd(.07, .28);
      rocket(sky, s[0] * x, phone ? rnd(60, 230) : rnd(70, Math.min(240, s[1] * .32)));
    };
    var turn = 0;
    var next = function () {
      if (seen && !document.hidden && !root.classList.contains('lite') && !document.querySelector('.overlay.open')) auto(turn++ % 2);
      setTimeout(next, rnd(3200, 5600));
    };
    [1700, 2150, 2700].forEach(function (t) { setTimeout(function () { if (seen && !root.classList.contains('lite')) auto(turn++ % 2); }, t); });
    setTimeout(next, 5200);
    hero.addEventListener('click', function (e) {
      if (e.target.closest('a, button, .wish')) return;
      var r = hero.getBoundingClientRect(); rocket(sky, e.clientX - r.left, e.clientY - r.top);
    });

    // The days to Tết count up, once site.js has written them
    document.addEventListener('DOMContentLoaded', function () {
      var days = document.getElementById('tet-days'), goal = days ? Number(days.textContent) : 0, began = 0;
      if (!goal) return;
      days.style.display = 'inline-block'; days.style.minWidth = days.offsetWidth + 'px';
      setTimeout(function () {
        requestAnimationFrame(function roll(now) {
          began = began || now;
          var p = Math.min(1, (now - began) / 1300);
          days.textContent = Math.round(goal * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(roll);
        });
      }, 500);
    });
  }

  // ---------- Happy moments: the lucky envelope, and an order that is ready ----------
  var lixi = document.getElementById('lixi');
  if (lixi) lixi.addEventListener('click', function () { setTimeout(function () { var m = middle(lixi); burst(m[0], m[1], phone ? 34 : 54, 620); }, 650); });
  var thanks = document.getElementById('thanks');
  if (thanks) new MutationObserver(function () {
    if (!thanks.classList.contains('hidden')) { burst(innerWidth * .2, innerHeight * .7, 40, 900); burst(innerWidth * .8, innerHeight * .7, 40, 900); }
  }).observe(thanks, { attributes: true, attributeFilter: ['class'] });

  // ---------- The ribbon ----------
  var strip = document.querySelector('.ribbon');
  if (strip) {
    var set = document.createElement('div'), track = document.createElement('div'), dot = document.createElement('i');
    set.className = 'strip-set'; track.className = 'strip-track';
    set.append.apply(set, Array.prototype.slice.call(strip.childNodes)); set.append(dot);
    track.append(set); strip.append(track); strip.classList.add('rolling');
    var lay = function () {
      while (track.children.length > 1) track.lastChild.remove();
      var wide = set.getBoundingClientRect().width; if (!wide) return;
      for (var i = Math.ceil(innerWidth / wide); i > 0; i--) track.append(set.cloneNode(true));
      track.style.setProperty('--set', wide + 'px'); track.style.setProperty('--time', (wide / 42).toFixed(1) + 's');
    };
    lay(); addEventListener('resize', lay); if (document.fonts) document.fonts.ready.then(lay);
  }

  // ---------- Scroll line, with a lantern that swings as it goes ----------
  var head = document.querySelector('header.site');
  if (head) {
    var line = document.createElement('div'); line.className = 'scroll-line'; line.setAttribute('aria-hidden', 'true');
    line.innerHTML = '<i></i><b><svg viewBox="0 0 22 40"><path d="M11 0v8M8 32v6M11 32v8M14 32v6" stroke="#ffd873" stroke-width="1.6"/><rect x="6" y="7" width="10" height="3" rx="1" fill="#ffd873"/><ellipse cx="11" cy="20" rx="10" ry="11" fill="#ef5f9c"/><path d="M11 9v22M6 11c-3 6-3 12 0 18M16 11c3 6 3 12 0 18" stroke="#ffd873" stroke-width=".9" fill="none"/><rect x="6" y="30" width="10" height="3" rx="1" fill="#ffd873"/></svg></b>';
    head.append(line);
    var lamp = line.lastChild, noLamp = !!document.getElementById('menu-grid');   // on the menu it would sit on top of the search box
    var angle = 0, push = 0, old = scrollY, busy = false;
    var move = function () {
      var room = root.scrollHeight - innerHeight, p = room > 0 ? Math.min(1, Math.max(0, scrollY / room)) : 0;
      push += Math.max(-26, Math.min(26, (scrollY - old) * .5)) * .22; old = scrollY;
      push += -angle * .09; push *= .9; angle += push;
      line.style.setProperty('--p', p.toFixed(4));
      lamp.style.transform = 'translateX(' + (p * innerWidth).toFixed(1) + 'px) rotate(' + angle.toFixed(2) + 'deg)';
      lamp.classList.toggle('on', !noLamp && p > .015 && p < .985 && room > 300);
      if (Math.abs(angle) + Math.abs(push) > .08) requestAnimationFrame(move); else { angle = push = 0; busy = false; }
    };
    addEventListener('scroll', function () { if (!busy) { busy = true; requestAnimationFrame(move); } }, { passive: true });
    move();
  }

  // ---------- Menu: number the dishes so they can arrive in order, once ----------
  var grid = document.getElementById('menu-grid');
  function number() {
    grid.querySelectorAll('.menu-card').forEach(function (card) {
      card.querySelectorAll('.item').forEach(function (item, i) { item.style.setProperty('--i', i); });
    });
  }
  if (grid) {
    number();
    new MutationObserver(number).observe(grid, { childList: true });
    grid.addEventListener('animationend', function (e) { if (e.animationName === 'dishIn' && !e.target.nextElementSibling) e.target.parentNode.classList.add('settled'); });
    var box = document.getElementById('menu-search');
    if (box) box.addEventListener('input', function () { grid.querySelectorAll('.menu-card').forEach(function (c) { c.classList.add('settled'); }); });
  }
  document.querySelectorAll('.nav-panel nav a, .nav-panel .lang').forEach(function (a, i) { a.style.setProperty('--i', i); });

  // ---------- Buttons ----------
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.btn, .add-btn');
    if (!b || !b.animate) return;
    b.animate([{ outline: '2px solid rgba(255,197,47,.9)', outlineOffset: '0px' }, { outline: '2px solid rgba(255,197,47,0)', outlineOffset: '16px' }], { duration: 480, easing: 'ease-out' });
    if (!b.matches('.add-btn, .fav-add')) return;
    // The coin takes .7s to reach the cart. Then the cart gives a little shake and sparkles.
    setTimeout(function () {
      var cart = root.classList.contains('head-away') ? document.querySelector('.mobile-bar a + a') : document.getElementById('cart-open');
      if (!cart) return;
      cart.animate([{ rotate: '0deg' }, { rotate: '-7deg' }, { rotate: '6deg' }, { rotate: '-3deg' }, { rotate: '0deg' }], { duration: 420, easing: 'ease-out' });
      var m = middle(cart); burst(m[0], m[1], 9, 240);
    }, 660);
  });
})();
