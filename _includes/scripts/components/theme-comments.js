(function () {
  var script = document.createElement('script');
  var attributes = {
    'src': 'https://giscus.app/client.js',
    'data-repo': 'AriesOxO/blog-comments',
    'data-repo-id': 'R_kgDOJsXRtw',
    'data-category': 'Announcements',
    'data-category-id': 'DIC_kwDOJsXRt84C3Y6F',
    'data-mapping': 'pathname',
    'data-strict': '0',
    'data-reactions-enabled': '1',
    'data-emit-metadata': '0',
    'data-input-position': 'bottom',
    'data-lang': 'zh-CN',
    'crossorigin': 'anonymous'
  };
  Object.keys(attributes).forEach(function (key) {
    script.setAttribute(key, attributes[key]);
  });
  script.async = true;

  function sync() {
    var theme = window.siteTheme.current;
    script.setAttribute('data-theme', theme);
    var frame = document.querySelector('iframe.giscus-frame');
    if (frame && frame.contentWindow) {
      frame.contentWindow.postMessage({
        giscus: { setConfig: { theme: theme } }
      }, 'https://giscus.app');
    }
  }

  document.addEventListener('themechange', sync);
  // If the theme changes while the third-party frame loads, apply it again.
  document.addEventListener('load', function (event) {
    if (event.target.matches && event.target.matches('iframe.giscus-frame')) {
      sync();
    }
  }, true);
  sync();
  var container = document.currentScript.parentNode;
  if (window.IntersectionObserver) {
    var observer = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) {
        observer.disconnect();
        container.appendChild(script);
      }
    }, { rootMargin: '400px' });
    observer.observe(container);
  } else {
    container.appendChild(script);
  }
})();
