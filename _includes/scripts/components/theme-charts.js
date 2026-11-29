(function () {
  var nodes = document.querySelectorAll('.language-chart');
  var charts = [];
  for (var i = 0; i < nodes.length; i++) {
    var source = nodes[i].textContent;
    var canvas = document.createElement('canvas');
    nodes[i].textContent = '';
    nodes[i].appendChild(canvas);
    charts.push({ node: nodes[i], canvas: canvas, source: source });
  }

  function render() {
    var colors = window.getComputedStyle(document.documentElement);
    var text = colors.getPropertyValue('--text-color-d').trim();
    var border = colors.getPropertyValue('--border-color').trim();
    charts.forEach(function (chart) {
      var config = JSON.parse(chart.source);
      var options = config.options = config.options || {};
      options.legend = options.legend || {};
      options.legend.labels = options.legend.labels || {};
      if (!options.legend.labels.fontColor) {
        options.legend.labels.fontColor = text;
      }
      options.title = options.title || {};
      if (!options.title.fontColor) {
        options.title.fontColor = text;
      }
      var originalOptions = JSON.parse(JSON.stringify(options));
      // Apply to the resolved scale defaults after construction, including
      // Chart.js 2's implicit axes, without creating axes on pie/radar charts.
      if (chart.instance) {
        chart.instance.destroy();
      }
      chart.instance = new window.Chart(chart.canvas.getContext('2d'), config);
      var axisIndexes = { x: 0, y: 0 };
      Object.keys(chart.instance.scales).forEach(function (key) {
        var scale = chart.instance.scales[key].options;
        var configured = originalOptions.scales || {};
        var direction = chart.instance.scales[key].isHorizontal() ? 'x' : 'y';
        var axes = configured[direction + 'Axes'] || [];
        var original = axes.filter(function (axis) {
          return axis.id === key;
        })[0] || axes[axisIndexes[direction]++] || originalOptions.scale || {};
        if (scale.ticks && !(original.ticks || {}).fontColor) {
          scale.ticks.fontColor = text;
        }
        if (scale.gridLines && !(original.gridLines || {}).color) {
          scale.gridLines.color = border;
          scale.gridLines.zeroLineColor = border;
        }
        if (scale.scaleLabel && !(original.scaleLabel || {}).fontColor) {
          scale.scaleLabel.fontColor = text;
        }
        if (scale.pointLabels && !(original.pointLabels || {}).fontColor) {
          scale.pointLabels.fontColor = text;
        }
        if (scale.angleLines && !(original.angleLines || {}).color) {
          scale.angleLines.color = border;
        }
      });
      chart.instance.update(0);
      chart.node.setAttribute('data-processed', 'true');
    });
  }

  render();
  document.addEventListener('themechange', render);
})();
