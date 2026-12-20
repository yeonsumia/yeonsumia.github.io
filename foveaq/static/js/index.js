// Sidebar scroll-spy, plus pausing off-screen animations to save CPU.
document.addEventListener('DOMContentLoaded', function () {
  var sections = Array.prototype.slice.call(document.querySelectorAll('.content-section'));
  var links = document.querySelectorAll('.fixed-sidebar .menu-list a');

  function onScroll() {
    var current = '';
    sections.forEach(function (s) {
      if (s.getBoundingClientRect().top <= 300) current = s.id;
    });
    links.forEach(function (a) {
      a.classList.toggle('is-active', a.getAttribute('href') === '#' + current);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          if (v.dataset.userPaused !== '1') {
            var p = v.play();
            if (p && p.catch) p.catch(function () {});
          }
        } else if (!v.paused) {
          v.dataset.autoPaused = '1';
          v.pause();
        }
      });
    }, { threshold: 0.25 });
    document.querySelectorAll('video[data-autoplay-visible]').forEach(function (v) {
      v.addEventListener('pause', function () {
        if (v.dataset.autoPaused === '1') { v.dataset.autoPaused = ''; return; }
        v.dataset.userPaused = '1';
      });
      v.addEventListener('play', function () { v.dataset.userPaused = ''; });
      io.observe(v);
    });
  }
});
