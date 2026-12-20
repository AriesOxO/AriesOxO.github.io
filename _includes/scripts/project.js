(function () {
  var terminal = document.querySelector('.project-terminal');
  if (terminal) {
    var examples = {
      disk: {
        prompt: 'piz 查看磁盘使用情况',
        command: 'df -h',
        description: '查看各文件系统的容量、已用空间与剩余空间。'
      },
      files: {
        prompt: 'piz 找出所有大于100M的文件',
        command: 'find . -size +100M -type f',
        description: '从当前目录查找大于 100 MiB 的普通文件。'
      },
      port: {
        prompt: 'piz 查看3000端口被谁占用',
        command: 'lsof -i :3000',
        description: '查看使用 3000 端口的进程与网络连接。'
      }
    };
    var controls = terminal.querySelectorAll('[data-terminal-example]');
    controls.forEach(function (control) {
      control.addEventListener('click', function () {
        var example = examples[control.getAttribute('data-terminal-example')];
        if (!example) return;
        terminal.querySelector('[data-terminal-prompt]').textContent =
          example.prompt;
        terminal.querySelector('[data-terminal-command]').textContent =
          example.command;
        terminal.querySelector('[data-terminal-description]').textContent =
          example.description;
        controls.forEach(function (item) {
          item.setAttribute('aria-pressed', String(item === control));
        });
      });
    });
  }

  var links = document.querySelector('#guide-links');
  var button = document.querySelector('.guide-nav button');
  if (!links || !button) return;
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
