/* Reactor palette function, extracted from index.html as a testable module.
   The implementation is the shipped code, moved verbatim; its former globals
   (the Babylon Color3 class, the P3 palette stops, the FLOW mode, and the
   shared target color tc) are parameters so Node tests can drive it without
   a WebGL scene. In the browser it is exposed as window.ReactorPalette.
   pal always returns the target color it wrote into, never the return value
   of LerpToRef; the v1.0.0 black-render defect came from relying on that
   return value, and the test suite holds a negative control for the class. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.ReactorPalette = api;
})(typeof self !== "undefined" ? self : this, function () {
  function pal(Color3, P3, FLOW, x, tc) { let t = ((x % 1) + 1) % 1; if (FLOW == 1) t = 1 - t; else if (FLOW == 2) t = t < .5 ? t * 2 : 2 - t * 2; if (FLOW == 3) { const c = P3[1], s = .25 + t * 1.15; tc.set(c.r * s, c.g * s, c.b * s); return tc } t *= 3; const i = t | 0; Color3.LerpToRef(P3[i % 3], P3[(i + 1) % 3], t - i, tc); return tc }
  return { pal };
});
