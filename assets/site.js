// Shared behaviour for every page: CV link and phone menu.
(function () {
  var shell = document.querySelector('.masthead .shell');
  if (!shell) return;
  var nav = shell.querySelector('.nav');
  var tools = document.createElement('div');
  tools.className = 'mh-tools';
  var onCv = /cv\.html$/.test(location.pathname);
  var base = /\/(notes|research)\//.test(location.pathname) ? '../' : '';
  if (!onCv) {
    var cv = document.createElement('a');
    cv.className = 'mh-cv';
    cv.href = base + 'cv.html';
    cv.textContent = 'CV';
    tools.appendChild(cv);
  }
  if (nav) {
    var links = nav.querySelectorAll('a');
    if (links.length > 3) {
      nav.classList.add('nav-long');
      if (!nav.id) nav.id = 'site-nav';
      var mb = document.createElement('button');
      mb.type = 'button';
      mb.className = 'icon-btn menu-btn';
      mb.setAttribute('aria-controls', nav.id);
      mb.setAttribute('aria-expanded', 'false');
      mb.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg><span>Menu</span>';
      var close = function () { nav.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); };
      mb.addEventListener('click', function () {
        var open = nav.classList.toggle('open');
        mb.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      for (var i = 0; i < links.length; i++) links[i].addEventListener('click', close);
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
      tools.appendChild(mb);
    } else {
      nav.classList.add('nav-short');
    }
  }
  shell.appendChild(tools);
})();
