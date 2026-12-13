/* Kaadu Mane: shared behaviour for every page on the trail. Loaded in <head> so the page-transition direction is set before the first frame. */
(function () {
  var ORDER = ['home', 'rooms', 'estate', 'food', 'around', 'stay'];
  var stopOf = function (url) {
    var parts = new URL(url, location.href).pathname.split('/').filter(Boolean);
    var i = parts.indexOf('homestay'), seg = i >= 0 ? parts[i + 1] : parts[0];
    return ORDER.indexOf(seg) >= 0 ? ORDER.indexOf(seg) : 0;
  };
  var direction = function (from, to) {
    document.documentElement.classList.toggle('back', stopOf(to) < stopOf(from));
  };
  /* Walking back down the trail slides the other way. */
  window.addEventListener('pageswap', function (e) {
    if (e.activation && e.activation.entry) direction(location.href, e.activation.entry.url);
  });
  window.addEventListener('pagereveal', function (e) {
    if (e.viewTransition && window.navigation && navigation.activation && navigation.activation.from) {
      direction(navigation.activation.from.url, location.href);
    }
  });

  window.toast = function (msg) {
    var t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, 3200);
  };
})();
