(function () {
  var root = document.querySelector('.layout--archive');
  var form = root.querySelector('.archive-filters');
  var status = root.querySelector('.js-archive-count');
  var clear = root.querySelector('.archive-clear');
  var empty = root.querySelector('.archive-empty');
  var hot = form.querySelector('.archive-hot');
  var fields = ['tag', 'category', 'project', 'series', 'year'];
  var names = { java: 'Java', mysql: 'MySQL', javascript: 'JavaScript',
    rust: 'Rust', go: 'Go', python: 'Python', llm: 'LLM', fnos: 'fnOS' };
  var counts = { tag: {}, category: {}, series: {}, year: {} };
  var projects = Object.create(null);
  var results = root.querySelector('.archive-results');
  var groups = Array.prototype.slice.call(results.children);

  function normalize(value) {
    return String(value).trim().toLowerCase();
  }

  function unique(values) {
    return values.filter(function (value, index) {
      return value && values.indexOf(value) === index;
    });
  }

  // Aggregate counts per article, including posts tagged with multiple aliases.
  var articles = groups.map(function (group) {
    return Array.prototype.map.call(group.querySelectorAll('li'), function (item) {
      var data = item.dataset;
      var values = { year: [group.dataset.year], project: [data.project],
        series: [data.series], tag: JSON.parse(data.tag) || [],
        category: JSON.parse(data.category) || [] };
      var article = { item: item };
      article.query = normalize([item.querySelector('span').textContent,
        values.tag.join(' '), data.excerpt].join(' '));
      fields.forEach(function (key) {
        var labels = values[key];
        var keys = labels.map(normalize);
        article[key] = unique(keys);
        if (key === 'project') { return; }
        article[key].forEach(function (value) {
          if (!Object.prototype.hasOwnProperty.call(counts[key], value)) {
            counts[key][value] = { label: names[value] ||
              labels[keys.indexOf(value)], count: 0 };
          }
          counts[key][value].count++;
        });
      });
      if (data.project && data.series) {
        projects[normalize(data.project)] = normalize(data.series);
      }
      return article;
    });
  });

  Object.keys(counts).forEach(function (key) {
    var values = Object.keys(counts[key]);
    values.sort(function (a, b) {
      return key === 'year' ? Number(b) - Number(a) : a.localeCompare(b, 'zh');
    });
    values.forEach(function (value) {
      var option = document.createElement('option');
      option.value = value;
      option.textContent = counts[key][value].label;
      form.elements[key].appendChild(option);
    });
  });

  Object.keys(counts.tag).sort(function (a, b) {
    return counts.tag[b].count - counts.tag[a].count;
  }).slice(0, 6).forEach(function (tag) {
    var button = document.createElement('button');
    button.type = 'button';
    button.value = tag;
    button.textContent = counts.tag[tag].label;
    var count = document.createElement('span');
    count.textContent = ' ' + counts.tag[tag].count;
    button.appendChild(count);
    button.addEventListener('click', function () {
      form.elements.tag.value = form.elements.tag.value === tag ? '' : tag;
      apply();
    });
    hot.appendChild(button);
  });

  var bySeries = false;
  function render() {
    var query = normalize(form.elements.q.value);
    var active = fields.filter(function (key) { return form.elements[key].value; });
    var filtered = !!(query || active.length);
    var ordered = !!(form.elements.series.value || form.elements.project.value);
    var total = 0;
    var hotCounts = Object.create(null);
    var tag = form.elements.tag.value;
    var otherFilters = active.filter(function (key) { return key !== 'tag'; });
    groups.forEach(function (group, index) {
      var visible = 0;
      var posts = articles[index];
      if (ordered !== bySeries) {
        // Keep the original chronological array intact for clearing filters.
        var list = group.querySelector('ul');
        var sorted = ordered ? posts.slice().sort(function (a, b) {
          return Number(a.item.dataset.order) - Number(b.item.dataset.order);
        }) : posts;
        sorted.forEach(function (post) { list.appendChild(post.item); });
        results.appendChild(groups[ordered ? groups.length - index - 1 : index]);
      }
      posts.forEach(function (post) {
        var matches = post.query.indexOf(query) >= 0 && otherFilters.every(function (key) {
          return post[key].indexOf(form.elements[key].value) >= 0;
        });
        if (matches) {
          post.tag.forEach(function (name) {
            hotCounts[name] = (hotCounts[name] || 0) + 1;
          });
          matches = !tag || post.tag.indexOf(tag) >= 0;
        }
        post.item.hidden = !matches;
        if (matches) { visible++; }
      });
      group.hidden = !visible;
      group.open = filtered || index === 0;
      group.querySelector('.archive-year-count').textContent = visible + ' 篇';
      total += visible;
    });
    Array.prototype.forEach.call(hot.children, function (button) {
      var count = hotCounts[button.value] || 0;
      button.querySelector('span').textContent = ' ' + count;
      button.setAttribute('aria-pressed', button.value === tag);
      button.disabled = !count && button.value !== tag;
    });
    bySeries = ordered;
    status.textContent = (filtered ? '找到 ' : '共 ') + total + ' 篇文章' +
      (ordered && total ? ' · 按系列顺序' : '');
    clear.hidden = !filtered;
    empty.hidden = !!total;
  }

  function apply() {
    var url = new URL(window.location.href);
    fields.concat('q').forEach(function (key) {
      var value = form.elements[key].value.trim();
      if (value) { url.searchParams.set(key, value); }
      else { url.searchParams.delete(key); }
    });
    if (url.href !== window.location.href) {
      window.history.pushState(null, '', url.href);
    }
    render();
  }

  function restore() {
    var params = new URL(window.location.href).searchParams;
    form.elements.q.value = params.get('q') || '';
    fields.forEach(function (key) {
      var value = normalize(params.get(key) || '');
      if (key === 'series' && projects[value]) { value = projects[value]; }
      var select = form.elements[key];
      var previous = select.querySelector('[data-unknown]');
      if (previous) { previous.remove(); }
      select.value = value;
      if (value && !select.value) {
        var unknown = document.createElement('option');
        unknown.dataset.unknown = '';
        unknown.value = value;
        unknown.textContent = params.get(key);
        select.appendChild(unknown);
        select.value = value;
      }
    });
    render();
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    apply();
  });
  form.addEventListener('change', function (event) {
    if (event.target.tagName === 'SELECT') { apply(); }
  });
  form.elements.q.addEventListener('search', apply);
  clear.addEventListener('click', function () {
    form.reset();
    form.querySelectorAll('[data-unknown]').forEach(function (option) {
      option.remove();
    });
    apply();
    form.elements.q.focus();
  });
  window.addEventListener('popstate', restore);
  restore();
  form.hidden = false;
})();
