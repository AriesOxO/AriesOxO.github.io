(function() {
  var dialog = document.getElementById('site-search');
  var input = dialog.querySelector('input');
  var clear = dialog.querySelector('.search-box__clear');
  var status = dialog.querySelector('.search-status');
  var retry = dialog.querySelector('.search-retry');
  var results = dialog.querySelector('.js-search-result');
  var search = window.search;
  var batch = 8;
  var active;
  var announce = dialog.querySelector('.search-announce');

  function highlight(node, text, query) {
    var start = 0;
    var lower = text.toLowerCase();
    var index;
    while ((index = lower.indexOf(query, start)) !== -1) {
      node.append(text.slice(start, index));
      var mark = document.createElement('mark');
      start = index + query.length;
      mark.textContent = text.slice(index, start);
      node.appendChild(mark);
    }
    node.append(text.slice(start));
  }

  function addGroup(name, items, query) {
    var matches = [];
    items.forEach(function(item) {
      var fields = [item.title, item.tags, item.excerpt];
      var rank = fields.findIndex(function(text) {
        return text && text.toLowerCase().indexOf(query) !== -1;
      });
      if (rank !== -1) {
        matches.push({ item: item, rank: rank, field: fields[rank] });
      }
    });
    if (!matches.length) return 0;
    matches.sort(function(a, b) { return a.rank - b.rank; });

    var heading = document.createElement('h3');
    heading.textContent = name + ' · ' + matches.length;
    results.appendChild(heading);
    var list = document.createElement('ul');
    results.appendChild(list);
    var more = document.createElement('button');
    more.type = 'button';

    function appendBatch() {
      var offset = list.children.length;
      matches.slice(offset, offset + batch).forEach(function(match) {
        var li = document.createElement('li');
        var link = document.createElement('a');
        link.href = match.item.url;
        var title = document.createElement('span');
        highlight(title, match.item.title, query);
        link.appendChild(title);
        if (match.rank > 0) {
          var detail = document.createElement('small');
          highlight(detail, match.field, query);
          link.appendChild(detail);
        }
        li.appendChild(link);
        list.appendChild(li);
      });
      if (offset) list.children[offset].firstChild.focus();
      var left = matches.length - list.children.length;
      if (left) {
        more.textContent = '查看更多' + name + '（剩余 ' + left + '）';
        if (!more.parentNode) results.appendChild(more);
      } else {
        more.remove();
      }
    }
    more.addEventListener('click', appendBatch);
    appendBatch();
    return matches.length;
  }

  function render() {
    var data = window.TEXT_SEARCH_DATA;
    var query = input.value.trim().toLowerCase();
    clear.hidden = !input.value;
    results.textContent = '';
    active = null;
    results.scrollTop = 0;
    announce.textContent = '';
    if (!data) return;
    if (!query) {
      status.textContent = '输入标题、标签或摘要中的关键词';
      return;
    }
    var count = addGroup('项目', data.projects || [], query) +
      addGroup('文章', data.posts || [], query);
    status.textContent = count ? '共找到 ' + count + ' 条结果' :
      '没有找到匹配的内容，试试更短的关键词。';
    active = results.querySelector('a');
    if (active) active.classList.add('is-active');
  }

  function reset() {
    input.value = '';
    clear.hidden = true;
    active = null;
    results.textContent = '';
  }

  search.onShow = function() {
    input.focus();
    search.loadIndex(render);
  };
  search.clear = reset;
  retry.addEventListener('click', search.onShow);
  clear.addEventListener('click', function() {
    reset();
    input.focus();
    render();
  });
  results.addEventListener('focusin', function(event) {
    if (!event.target.matches('a')) return;
    if (active) active.classList.remove('is-active');
    active = event.target;
    active.classList.add('is-active');
  });
  input.addEventListener('input', function(event) {
    if (!event.isComposing) render();
  });
  input.addEventListener('compositionend', render);
  input.addEventListener('keydown', function(event) {
    if (event.isComposing || event.keyCode === 229) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      dialog.close();
      return;
    }
    if (!active) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      active.click();
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    var links = results.querySelectorAll('a');
    var index = Array.prototype.indexOf.call(links, active);
    var next = index + (event.key === 'ArrowDown' ? 1 : -1);
    active.classList.remove('is-active');
    active = links[(next + links.length) % links.length];
    active.classList.add('is-active');
    active.scrollIntoView({ block: 'nearest' });
    announce.textContent = active.firstChild.textContent;
  });
})();
