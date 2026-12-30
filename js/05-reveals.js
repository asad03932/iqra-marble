/* Section reveals: elements marked data-r rise into view */

/* ---------- section reveals ---------- */
if (G) {
  gsap.set('[data-r]', { opacity: 0, y: 48 });
  ScrollTrigger.batch('[data-r]', {
    start: 'top 88%',
    once: true,
    onEnter: (els) =>
      gsap.to(els, { y: 0, opacity: 1, duration: 1.1, ease: PULL, stagger: F3, overwrite: true }),
  });
}
