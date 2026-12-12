(function() {
  var search = window.search = {};
  var dialog = document.getElementById('site-search');
  var status = dialog.querySelector('.search-status');
  var retry = dialog.querySelector('.search-retry');
  var loading = false;

  search.loadIndex = function(render) {
    if (window.TEXT_SEARCH_DATA) {
      render();
      return;
    }
    if (loading) return;
    loading = true;
    status.textContent = '正在加载搜索索引…';
    retry.hidden = true;
    var script = document.createElement('script');
    script.src = window.TEXT_VARIABLES.paths.search_js;
    script.onload = script.onerror = function() {
      loading = false;
      script.remove();
      if (!dialog.open) return;
      if (window.TEXT_SEARCH_DATA) {
        render();
      } else {
        status.textContent = '未能加载索引，请检查网络或重试。';
        retry.hidden = false;
      }
    };
    document.head.appendChild(script);
  };
})();
