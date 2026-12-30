/* Final layout pass once fonts and images have loaded */

/* place hop indicators once layout settles */
const placeAll = () => {
  hop($('#pchips'), $('#pchips button.on'), true);
  hop($('#vtabs'), $('#vtabs button.on'), true);
  hop(types, $('#types input:checked').nextElementSibling, true);
  if (G) ScrollTrigger.refresh();
};
(document.fonts ? document.fonts.ready : Promise.resolve()).then(placeAll);
addEventListener('load', placeAll);
let rz,
  rzW = innerWidth;
addEventListener('resize', () => {
  if (innerWidth === rzW) return;
  rzW = innerWidth;
  clearTimeout(rz);
  rz = setTimeout(placeAll, 150);
});
