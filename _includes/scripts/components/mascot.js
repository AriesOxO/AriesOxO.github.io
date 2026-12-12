(function () {
  var button = document.querySelector('.mascot-toggle');
  if (!button) return;
  var wide = window.matchMedia('(min-width: 1380px) and (prefers-reduced-motion: no-preference)');
  var active = false;
  function show() {
    active = !active && wide.matches;
    document.body.classList.toggle('show-mascot', active);
    button.textContent = active ? '收起黑猫' : '让黑猫作伴';
    button.setAttribute('aria-pressed', String(active));
    if (!active || window.L2Dwidget) return;
    button.disabled = true;
    var script = document.createElement('script');
    script.src = '/live2dw/lib/L2Dwidget.min.js';
    script.onload = function () {
      window.L2Dwidget.init({
        model: { jsonPath: '/live2dw/assets/hijiki.model.json' },
        display: { position: 'right', width: 138, height: 276 },
        mobile: { show: false },
        log: false
      });
      button.disabled = false;
    };
    script.onerror = function () {
      button.disabled = false;
      if (active) show();
      button.textContent = '加载失败，重试';
    };
    document.body.appendChild(script);
  }
  button.addEventListener('click', show);
  wide.addEventListener('change', function () {
    if (!wide.matches && active) show();
  });
})();
