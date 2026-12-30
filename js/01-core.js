/* Core: shared settings and helpers used by every section */

const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const G = window.gsap && window.ScrollTrigger && !RM; // animate only with GSAP loaded and motion allowed
const LITE = document.documentElement.classList.contains('lite'); // slow device or data saver
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const NS = 'http://www.w3.org/2000/svg';
const PULL = 'back.inOut(1.7)'; // every object pulls back before it moves
const F3 = 0.05; // 3 frames at 60 fps between objects
const ARR =
  '<span class="ar" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>';
if (G) {
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);
}
const canSplit = G && !LITE && !!window.SplitText;
