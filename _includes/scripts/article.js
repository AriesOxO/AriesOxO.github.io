(function () {
  var content = document.querySelector('.js-article-content .article__content, .guide-text .article__content');
  if (!content) return;
  function feedback(button, message) {
    var label = button.getAttribute('aria-label');
    button.textContent = message;
    setTimeout(function () { button.textContent = label; }, 2200);
  }
  function copy(button, text) {
    if (!navigator.clipboard) {
      feedback(button, '请手动复制');
      return;
    }
    navigator.clipboard.writeText(text).then(function () {
      feedback(button, '已复制');
    }, function () { feedback(button, '请手动复制'); });
  }
  content.querySelectorAll('pre > code').forEach(function (code) {
    var pre = code.parentElement;
    var box = document.createElement('div');
    box.className = 'snippet';
    pre.parentNode.insertBefore(box, pre);
    var button = document.createElement('button');
    button.type = 'button';
    button.textContent = '复制代码';
    button.setAttribute('aria-label', button.textContent);
    button.setAttribute('aria-live', 'polite');
    button.className = 'copy-action d-print-none';
    button.addEventListener('click', function () { copy(button, code.textContent); });
    box.appendChild(button);
    box.appendChild(pre);
  });
  var share = document.querySelector('.copy-link');
  if (share) {
    share.addEventListener('click', function () {
      copy(share, window.location.origin + window.location.pathname);
    });
  }
  var desktop = document.querySelector('.js-toc-root');
  var mobile = document.querySelector('.reading-menu');
  var bar = document.querySelector('.reading-progress');
  if (!bar) return;
  var headings = content.querySelectorAll('h1[id], h2[id], h3[id]');
  var anchors = [];
  if (desktop && headings.length) {
    mobile.hidden = false;
    headings.forEach(function (heading) {
      var link = document.createElement('a');
      link.textContent = heading.textContent;
      link.href = '#' + heading.id;
      if (heading.tagName === 'H3') link.className = 'subhead';
      desktop.appendChild(link);
      anchors.push(link);
      var clone = link.cloneNode(true);
      clone.addEventListener('click', function () { mobile.open = false; });
      mobile.appendChild(clone);
      var anchor = document.createElement('a');
      anchor.className = 'section-link';
      anchor.href = link.href;
      anchor.setAttribute('aria-label', '链接到' + heading.textContent);
      anchor.textContent = '#';
      heading.appendChild(anchor);
    });
  }
  var last = -1;
  function update() {
    var bounds = content.getBoundingClientRect();
    var index = 0;
    headings.forEach(function (heading, i) {
      if (heading.getBoundingClientRect().top < 100) index = i;
    });
    bar.value = Math.min(1, Math.max(0, (window.innerHeight - bounds.top) / bounds.height));
    if (anchors.length && index !== last) {
      if (last >= 0) anchors[last].removeAttribute('aria-current');
      var active = anchors[index];
      active.setAttribute('aria-current', 'location');
      var pos = active.offsetTop;
      if (pos < desktop.scrollTop || pos + active.offsetHeight > desktop.scrollTop + desktop.clientHeight) {
        desktop.scrollTop = pos - desktop.clientHeight / 3;
      }
      last = index;
    }
  }
  update();
  window.addEventListener('scroll', window.throttle(update, 75));
  window.addEventListener('resize', window.throttle(update, 150));
  window.addEventListener('load', update);
})();
