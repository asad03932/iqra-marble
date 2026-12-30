/* Lite mode: slow phones and data-saver get the calm version of the page */
(function () {
  var n = navigator,
    c = n.connection || {},
    mem = n.deviceMemory || 8,
    cores = n.hardwareConcurrency || 8;
  var lite =
    c.saveData ||
    mem <= 2 ||
    (cores <= 4 && mem <= 4) ||
    matchMedia('(prefers-reduced-data: reduce)').matches;
  if (lite) document.documentElement.classList.add('lite');
})();
