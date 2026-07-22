(function () {
  function slot(el) { return el && el.closest ? el.closest('video[data-hover-audio]') : null; }
  function all() { return Array.prototype.slice.call(document.querySelectorAll('video[data-hover-audio]')); }
  function soundOn(v) {
    all().forEach(function (o) { if (o !== v) o.muted = true; });
    v.muted = false; v.volume = 1;
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  }
  function soundOff(v) { v.muted = true; }

  // React drops the boolean `muted` attribute — force silent autoplay on load
  function primeAutoplay() {
    var vids = all();
    if (!vids.length) { setTimeout(primeAutoplay, 300); return; }
    vids.forEach(function (v) {
      v.muted = true;
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    });
  }

  // Desktop: hover to hear
  document.addEventListener('mouseover', function (e) { var v = slot(e.target); if (v) soundOn(v); });
  document.addEventListener('mouseout', function (e) {
    var v = slot(e.target); if (v && !slot(e.relatedTarget)) soundOff(v);
  });

  // Tap to toggle (works everywhere; guarantees the user-gesture unmute on touch)
  document.addEventListener('click', function (e) {
    var v = slot(e.target); if (!v) return;
    if (v.muted) soundOn(v); else soundOff(v);
  }, true);

  // Keep videos playing (muted) whenever visible — on all devices; on touch,
  // also unmute whichever video is most in view while scrolling.
  function initIO() {
    var vids = all();
    if (!vids.length) { setTimeout(initIO, 400); return; }
    var isTouch = (window.matchMedia && matchMedia('(hover:none)').matches) || ('ontouchstart' in window);
    function playPause() {
      var vh = window.innerHeight;
      all().forEach(function (v) {
        var r = v.getBoundingClientRect();
        var visible = r.bottom > 0 && r.top < vh;
        if (visible) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      });
    }
    function evaluateAudio() {
      var best = null, bestR = 0, vh = window.innerHeight;
      all().forEach(function (v) {
        var r = v.getBoundingClientRect();
        var vis = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
        var ratio = r.height ? vis / r.height : 0;
        if (ratio > bestR) { bestR = ratio; best = v; }
      });
      if (best && bestR > 0.6) soundOn(best); else all().forEach(soundOff);
    }
    function evaluate() { playPause(); if (isTouch) evaluateAudio(); }
    var io = new IntersectionObserver(evaluate, { threshold: [0, 0.25, 0.5, 0.6, 0.75, 1] });
    vids.forEach(function (v) { io.observe(v); });
    window.addEventListener('scroll', function () {
      clearTimeout(window.__vhaT); window.__vhaT = setTimeout(evaluate, 120);
    }, { passive: true });
    evaluate();
  }
  if (document.readyState !== 'loading') { primeAutoplay(); setTimeout(initIO, 300); }
  else document.addEventListener('DOMContentLoaded', function () { primeAutoplay(); setTimeout(initIO, 300); });
})();
