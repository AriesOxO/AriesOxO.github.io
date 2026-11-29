(function () {
  var nodes = document.querySelectorAll('.language-mermaid');
  var diagrams = [];
  for (var i = 0; i < nodes.length; i++) {
    diagrams.push({ node: nodes[i], source: nodes[i].textContent });
  }

  function render() {
    window.mermaid.initialize({
      startOnLoad: false,
      theme: window.siteTheme.current === 'dark' ? 'dark' : 'default'
    });
    diagrams.forEach(function (diagram) {
      diagram.node.removeAttribute('data-processed');
      diagram.node.textContent = diagram.source;
      window.mermaid.init(undefined, diagram.node);
    });
  }

  render();
  document.addEventListener('themechange', render);
})();
