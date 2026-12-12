(function () {
  var root = document.documentElement;
  var storageKey = 'aries-theme';
  var system = window.matchMedia('(prefers-color-scheme: dark)');
  var preference = 'system';
  var modes = ['system', 'light', 'dark'];
  var labels = { system: '自动', light: '浅色模式', dark: '深色模式' };

  function valid(value) {
    return value === 'light' || value === 'dark' || value === 'system';
  }

  try {
    var saved = window.localStorage.getItem(storageKey) ||
      window.localStorage.getItem('theme');
    if (valid(saved)) {
      preference = saved;
    }
  } catch (error) {
    // Private browsing or storage policies must not prevent theme selection.
  }

  function syncControls() {
    var controls = document.querySelectorAll('.js-theme-toggle');
    var next = modes[(modes.indexOf(preference) + 1) % modes.length];
    var label = '当前：' + labels[preference] + '；点击切换' + labels[next];
    for (var i = 0; i < controls.length; i++) {
      controls[i].setAttribute('data-mode', preference);
      controls[i].setAttribute('aria-label', label);
      controls[i].setAttribute('title', label);
    }
  }

  function apply() {
    var theme = preference === 'system' ?
      (system.matches ? 'dark' : 'light') : preference;
    root.setAttribute('data-theme', theme);
    var meta = document.querySelector && document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? '#121b17' : '#fafdfc';
    window.siteTheme.current = theme;
    window.siteTheme.preference = preference;
    syncControls();
    document.dispatchEvent(new CustomEvent('themechange', {
      detail: { theme: theme, preference: preference }
    }));
  }

  window.siteTheme = {
    set: function (value) {
      if (!valid(value)) {
        return;
      }
      preference = value;
      try {
        window.localStorage.setItem(storageKey, value);
      } catch (error) {
        // Keep this page usable even if persistence is unavailable.
      }
      apply();
    }
  };
  apply();

  document.addEventListener('DOMContentLoaded', syncControls);
  document.addEventListener('click', function (event) {
    if (event.target.closest('.js-theme-toggle')) {
      window.siteTheme.set(modes[(modes.indexOf(preference) + 1) % modes.length]);
    }
  });

  function systemChanged() {
    if (preference === 'system') {
      apply();
    }
  }
  if (system.addEventListener) {
    system.addEventListener('change', systemChanged);
  } else {
    system.addListener(systemChanged);
  }

  window.addEventListener('storage', function (event) {
    if (event.key === storageKey || event.key === null) {
      preference = valid(event.newValue) ? event.newValue : 'system';
      apply();
    }
  });
})();
