/* Navexia liquid CTAs: SVG gooey metaball droplets follow the pointer and pull tendrils out of the button. */
(function () {
  'use strict';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (window.innerWidth < 720) return;
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  Array.prototype.slice.call(document.querySelectorAll('.btn-p[data-goo]')).forEach(function (b) {
    var bg = getComputedStyle(b).backgroundColor;
    var wrap = document.createElement('span'); wrap.className = 'goo-wrap'; wrap.style.setProperty('--goo', bg);
    var goo = document.createElement('span'); goo.className = 'goo'; goo.setAttribute('aria-hidden', 'true');
    goo.innerHTML = '<i class="goo-b"></i><i class="goo-d"></i><i class="goo-d"></i><i class="goo-d"></i>';
    b.parentNode.insertBefore(wrap, b); wrap.appendChild(goo); wrap.appendChild(b); b.classList.add('goo-on');
    var ds = Array.prototype.slice.call(goo.querySelectorAll('.goo-d')).map(function (el, i) { return { el: el, x: 0, y: 0, k: [0.24, 0.15, 0.09][i] }; });
    var tx = 0, ty = 0, near = false, raf = 0;
    function tick() {
      var moving = false;
      ds.forEach(function (d) { d.x += (tx - d.x) * d.k; d.y += (ty - d.y) * d.k; if (Math.abs(tx - d.x) > 0.2 || Math.abs(ty - d.y) > 0.2) moving = true; d.el.style.transform = 'translate(' + d.x.toFixed(2) + 'px,' + d.y.toFixed(2) + 'px)'; });
      b.style.transform = near ? 'translate(' + (tx * 0.05).toFixed(2) + 'px,' + (ty * 0.08).toFixed(2) + 'px)' : '';
      raf = moving ? requestAnimationFrame(tick) : 0;
    }
    window.addEventListener('pointermove', function (e) {
      var r = b.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, dx = e.clientX - cx, dy = e.clientY - cy;
      near = Math.abs(dx) < r.width / 2 + 80 && Math.abs(dy) < r.height / 2 + 64;
      if (near) { tx = clamp(dx, -(r.width / 2 + 10), r.width / 2 + 10); ty = clamp(dy, -(r.height / 2 + 12), r.height / 2 + 12); } else { tx = 0; ty = 0; }
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
  });
})();
