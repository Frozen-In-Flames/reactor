/* Reactor MIDI parser, extracted from index.html as a testable module.
   The implementation is the shipped code, moved verbatim. It reads a
   Standard MIDI File (ArrayBuffer) and returns notes as {s, e, ch, nt, v}
   with start and end in seconds, honoring the file's tempo map. In the
   browser it is exposed as window.ReactorMidi. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.ReactorMidi = api;
})(typeof self !== "undefined" ? self : this, function () {
  function parseMidi(ab) {
    const d = new DataView(ab), n = d.getUint16(10), div = d.getUint16(12) || 480, T = [[0, 5e5]], ev = []; let p = 8 + d.getUint32(4);
    const vl = () => { let v = 0, b; do { b = d.getUint8(p++); v = v << 7 | b & 127 } while (b & 128); return v };
    for (let k = 0; k < n && p < d.byteLength; k++) {
      const end = p + 8 + d.getUint32(p + 4); p += 8; let tk = 0, run = 0;
      while (p < end) {
        tk += vl(); let s = d.getUint8(p);
        if (s == 255) { const ty = d.getUint8(p + 1); p += 2; const l = vl(); if (ty == 81) T.push([tk, d.getUint8(p) << 16 | d.getUint8(p + 1) << 8 | d.getUint8(p + 2)]); p += l; continue }
        if (s == 240 || s == 247) { p++; const l = vl(); p += l; continue }
        if (s & 128) { run = s; p++ } else s = run;
        const hi = s >> 4, ch = s & 15;
        if (hi == 9 || hi == 8) { const nt = d.getUint8(p++), v = d.getUint8(p++); ev.push([tk, ch, nt, hi == 9 ? v : 0]) } else p += (hi == 12 || hi == 13) ? 1 : 2
      }
      p = end
    }
    T.sort((a, b) => a[0] - b[0]); const sec = tk => { let s = 0, lt = 0, tp = 5e5; for (const [t, v] of T) { if (t >= tk) break; s += (t - lt) * tp / div / 1e6; lt = t; tp = v } return s + (tk - lt) * tp / div / 1e6 };
    ev.sort((a, b) => a[0] - b[0] || a[3] - b[3]); const on = {}, out = [];
    for (const [t, ch, nt, v] of ev) { const k = ch * 128 + nt; if (v) on[k] = [t, v]; else if (on[k]) { out.push({ s: sec(on[k][0]), e: sec(t), ch, nt, v: on[k][1] }); delete on[k] } }
    if (!out.length) throw Error('no notes found in this MIDI file'); return out
  }
  return { parseMidi };
});
