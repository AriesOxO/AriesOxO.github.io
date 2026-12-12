(function () {
  var links = document.querySelector('#guide-links');
  var button = document.querySelector('.guide-nav button');
  var headings = document.querySelectorAll('.guide h2[id], #journal');
  var anchors = [];
  function toggle(open) {
    button.setAttribute('aria-expanded', String(open));
  }
  headings.forEach(function (heading) {
    var link = document.createElement('a');
    link.href = '#' + heading.id;
    link.textContent = heading.id === 'journal' ? '开发记录' : heading.textContent;
    link.addEventListener('click', function () { toggle(false); });
    links.appendChild(link);
    anchors.push(link);
  });
  button.addEventListener('click', function () {
    toggle(button.getAttribute('aria-expanded') !== 'true');
  });
  function update() {
    var active = 0;
    headings.forEach(function (heading, index) {
      if (heading.getBoundingClientRect().top <= 130) active = index;
    });
    anchors.forEach(function (link, index) {
      if (index === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', window.throttle(update, 120));
  update();
})();
