/* Shared helpers + the small bit of state every engine module reads. */
export const root = document.documentElement;
export const body = document.body;

/* visitors who ask their OS for reduced motion get the finished layout, no scroll choreography */
export const rm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
if (rm) root.classList.add('rm');

export const small = () => innerWidth <= 900;
export const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const ease = (x) => x * x * (3 - 2 * x);
export const $ = (s, r) => (r || document).querySelector(s);
export const $$ = (s, r) => [].slice.call((r || document).querySelectorAll(s));

/* live state shared between the scroll engine and the barrier section */
export const state = {
  scenes: [],   // every .scene[data-ph] with its progress
  hero: null,   // first scene
  barrier: null, // #barrier element
  sbar: null,   // top progress bar
  broken: false, // barrier has been broken
  locked: false, // scrolling is locked at the barrier
};
