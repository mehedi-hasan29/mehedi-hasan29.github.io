(function () {
  var $ = function (id) { return document.getElementById(id); };
  $('yr').textContent = new Date().getFullYear();

  // menu on small screens
  var bar = $('bar'), menu = $('menu');
  function shut() { bar.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); menu.textContent = 'Menu'; }
  menu.addEventListener('click', function () {
    var o = bar.classList.toggle('open');
    menu.setAttribute('aria-expanded', o); menu.textContent = o ? 'Close' : 'Menu';
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });
  var links = [].slice.call(document.querySelectorAll('#nav a'));
  links.forEach(function (a) { a.addEventListener('click', shut); });
  var spy = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      links.forEach(function (a) { if (a.hash === '#' + e.target.id) a.setAttribute('aria-current', e.isIntersecting); });
    });
  }, { rootMargin: '-30% 0px -65% 0px' });
  links.forEach(function (a) { spy.observe(document.querySelector(a.hash)); });

  // opening molecule, with labels that follow it
  function place(el, p, side) { el.style.transform = 'translate(' + p[0] + 'px,' + p[1] + 'px) translate(' + (side < 0 ? '-100%' : '0') + ',-50%)'; }
  new Molecule($('mol'), {
    yaw: 3.32, pitch: .1, spin: .0022, measure: true, spanX: 13.2, spanY: 13.4, cx: .52, cy: .47,
    onframe: function (c) {
      var d = c.donor, a = c.acceptor, s = d[0] < a[0] ? -1 : 1, off = 1.35 * d[3], w = $('mol').clientWidth;
      place($('tagD'), [Math.max(56, Math.min(w - 56, d[0] + s * off)), d[1] + 1.95 * c.donor[3]], s);
      place($('tagA'), [Math.max(78, Math.min(w - 78, a[0] - s * off * 1.4)), a[1] + 2.3 * c.acceptor[3]], -s);
    }
  });

  // turn the acceptor, as an illustration
  var lab = new Molecule($('mol2'), { yaw: 2.95, pitch: .22, bg: [23, 25, 28], spanX: 14, spanY: 12.8 });
  function show(t) {
    lab.turnTo(+t);
    $('said').textContent = t === '0' ? 'This is my optimised structure.' : 'The overlap changes, and so does the emission.';
  }
  function group(root, fn) {
    var b = [].slice.call(root.querySelectorAll('button'));
    b.forEach(function (x) {
      x.addEventListener('click', function () {
        b.forEach(function (y) { y.setAttribute('aria-pressed', y === x); });
        fn(x);
      });
    });
  }
  group($('tau'), function (b) { show(b.dataset.t); });

  // excitons: three dark ones ride the heat path up to the bright level
  var lv = $('levels'), lift = $('lift'), ex = [].slice.call(lv.querySelectorAll('.ex circle')), rays = lv.querySelectorAll('.rays path');
  var home = [44, 330, 374, 418], slot = [44, 188, 140, 92], run = 0;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function put(i, x, y, on) { ex[i].setAttribute('cx', x); ex[i].setAttribute('cy', y); ex[i].classList.toggle('on', on); }
  function tadf(all) {
    var me = ++run, L = lift.getTotalLength(), t0 = performance.now();
    lv.classList.toggle('tadf', all); $('dots').classList.remove('all');
    [1, 2, 3].forEach(function (i) { put(i, home[i], 104, false); rays[4 - i].classList.remove('go'); });
    if (!all) return;
    (function step(now) {
      if (me !== run) return;
      var left = false;
      [1, 2, 3].forEach(function (i) {
        var t = still ? 1 : Math.max(0, Math.min(1, (now - t0 - 500 - (i - 1) * 650) / 1100));
        if (t < 1) left = true;
        if (!t) return;
        t = t * t * (3 - 2 * t);
        var p = lift.getPointAtLength(L * t);
        // ease from its own seat onto the path, and off the path into its slot
        var x = p.x + (home[i] - 330) * (1 - t) * (1 - t) + (slot[i] - 206) * t * t * t, y = p.y + 8 * (1 - t) + 14 * t * t * t;
        put(i, x, y, t > .85);
        if (t === 1) rays[4 - i].classList.add('go');
      });
      if (left) requestAnimationFrame(step); else $('dots').classList.add('all');
    })(t0);
  }
  group(document.querySelector('#why .pick'), function (b) {
    var all = b.dataset.all === '1';
    tadf(all);
    $('dots').setAttribute('aria-label', 'One hundred excitons. ' + (all ? 'All are lit.' : 'Twenty-five are lit.'));
  });

  // figures draw when they come into view
  var look = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('seen'); look.unobserve(e.target); } });
  }, { threshold: .35 });
  [lv, document.querySelector('.lab')].concat([].slice.call(document.querySelectorAll('.pair .frame'))).forEach(function (n) { look.observe(n); });

  // BibTeX
  $('cite').addEventListener('click', function () {
    var b = this;
    navigator.clipboard.writeText(b.dataset.bib).then(function () {
      b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy BibTeX'; }, 1800);
    }, function () { b.textContent = 'Copy blocked by the browser'; });
  });
})();
