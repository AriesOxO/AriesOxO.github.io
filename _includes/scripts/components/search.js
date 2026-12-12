(function() {
  var dialog = document.getElementById('site-search');
  var search = window.search || {};
  var trigger;

  function open(button) {
    if (dialog.open) return;
    trigger = button || document.activeElement;
    dialog.showModal();
    if (search.onShow) search.onShow();
  }

  document.querySelectorAll('.js-search-toggle').forEach(function(button) {
    button.addEventListener('click', function() { open(button); });
  });
  document.addEventListener('keydown', function(event) {
    if (event.defaultPrevented || event.repeat || event.isComposing ||
        event.altKey || event.ctrlKey || event.metaKey || dialog.open ||
        event.target.isContentEditable ||
        event.target.closest('input, textarea, select, dialog, [role="textbox"]')) {
      return;
    }
    if (event.key === '/' || event.key === 's' || event.key === 'S') {
      event.preventDefault();
      open();
    }
  });
  dialog.querySelector('.site-search__close').addEventListener('click', function() {
    dialog.close();
  });
  dialog.addEventListener('click', function(event) {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', function() {
    if (search.onHide) search.onHide();
    if (search.clear) search.clear();
    if (trigger && trigger.isConnected) trigger.focus({ preventScroll: true });
  });
})();
