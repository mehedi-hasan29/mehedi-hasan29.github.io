// Contents list. Built from the page's own headings.
(function () {
  var hold = document.querySelector('.toc'), art = document.querySelector('.article, .paper');
  if (!art) return;
  var hs = [].slice.call(art.querySelectorAll('h2')).filter(function (h) { return !h.closest('.explorer'); });
  if (hs.length < 3) return;
  if (!hold) { hold = document.createElement('nav'); hold.className = 'toc side'; hold.style.display = 'none'; document.body.appendChild(hold); }
  hold.setAttribute('aria-label', 'On this page');
  var links = hs.map(function (h) {
    if (!h.id) h.id = h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    h.style.scrollMarginTop = '100px';
    var a = document.createElement('a'); a.href = '#' + h.id; a.textContent = h.textContent;
    hold.appendChild(a); return a;
  });
  var wait = false;
  function mark() {
    wait = false;
    var n = 0;
    hs.forEach(function (h, i) { if (h.getBoundingClientRect().top < innerHeight * .35) n = i; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) n = hs.length - 1;
    links.forEach(function (a, i) { a.classList.toggle('here', i === n); });
  }
  addEventListener('scroll', function () { if (!wait) { wait = true; requestAnimationFrame(mark); } }, { passive: true });
  mark();
})();
