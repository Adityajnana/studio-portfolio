// Shared behaviour for the sample sites: demo ribbon, mobile menu,
// contact forms (demo only, nothing is sent) and WhatsApp buttons.
(function () {
  var studioHome = document.body.getAttribute('data-studio-home') || '/';

  // Demo ribbon: makes clear these are fictional businesses.
  var bar = document.createElement('div');
  bar.className = 'demo-ribbon';
  bar.innerHTML =
    'Sample website for a fictional business. <a href="' + studioHome + '">See all samples</a>';
  document.body.prepend(bar);

  // Mobile menu
  var toggle = document.querySelector('[data-menu-toggle]');
  var menu = document.querySelector('[data-menu]');
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        menu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Forms: show a thank-you message instead of sending.
  document.querySelectorAll('form[data-demo-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = form.querySelector('.form-msg');
      if (msg) {
        msg.textContent =
          'Thank you! On a live site this goes straight to the owner by email and WhatsApp.';
        msg.hidden = false;
      }
      form.reset();
    });
  });

  // WhatsApp buttons: on a real site these open a chat with the business.
  var toast = document.createElement('div');
  toast.className = 'demo-toast';
  toast.setAttribute('role', 'status');
  document.body.appendChild(toast);
  var toastTimer;
  document.querySelectorAll('[data-whatsapp]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      toast.textContent = 'On a live site, this opens a WhatsApp chat with the business, with a ready-made message.';
      toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 3500);
    });
  });

  // Year in footer
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
