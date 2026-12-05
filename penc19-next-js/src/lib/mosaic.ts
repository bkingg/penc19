/**
 * The Ngor mosaics from the design: terrace "medallions", tile grain and the
 * pirogue frieze. All patterns are seeded, so server and client render the same.
 */

const rnd = (seed: number) => {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};

const svgUrl = (o: string) => `url("data:image/svg+xml,${encodeURIComponent(o)}")`;

export function grain(cols: string[], seed: number, step = 7, size = 168) {
  const r = rnd(seed);
  let o = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" fill="${cols[0]}"/>`;
  for (let x = 0; x < size; x += step)
    for (let y = 0; y < size; y += step)
      o += `<rect x="${(x + r() * 1.2).toFixed(1)}" y="${(y + r() * 1.2).toFixed(1)}" width="${step - 1.6}" height="${step - 1.6}" fill="${cols[1 + Math.floor(r() * (cols.length - 1))]}"/>`;
  return svgUrl(o + "</svg>");
}

export function medal(cols: string[], grout: string, seed: number) {
  const id = "mzc" + seed;
  let paths = "";
  let outer = "";
  cols.forEach((c, i) => {
    const R = 430 * (1 - i / (cols.length + 0.6));
    let d = "";
    for (let k = 0; k <= 96; k++) {
      const a = (k / 96) * Math.PI * 2;
      const rr = R * (1 + 0.08 * Math.sin(3 * a + seed) + 0.045 * Math.sin(5 * a + 2 * seed));
      d += (k ? "L" : "M") + (500 + rr * Math.cos(a)).toFixed(1) + " " + (500 + rr * Math.sin(a)).toFixed(1);
    }
    d += "Z";
    if (!i) outer = d;
    paths += `<path d="${d}" fill="${c}"/>`;
  });
  return `<svg viewBox="0 0 1000 1000" aria-hidden="true" focusable="false"><defs><clipPath id="${id}"><path d="${outer}"/></clipPath><pattern id="${id}p" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" stroke="${grout}" stroke-width="2.4"/></pattern></defs>${paths}<rect width="1000" height="1000" fill="url(#${id}p)" clip-path="url(#${id})" opacity=".55"/></svg>`;
}

export function frieze() {
  const r = rnd(21);
  const W = 204;
  const H = 66;
  let o = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#dcd8d0"/>`;
  for (let x = 0; x < W; x += 6)
    for (let y = 0; y < H; y += 6)
      o += `<rect x="${(x + r()).toFixed(1)}" y="${(y + r()).toFixed(1)}" width="4.6" height="4.6" fill="${["#f4f1ea", "#ebe7df", "#f4f1ea", "#e4e0d8"][Math.floor(r() * 4)]}"/>`;
  ["#c8231b", "#f6c21c", "#121418", "#0b3d91", "#f6c21c", "#c8231b"].forEach(
    (c, i) =>
      (o += `<path d="M0 -24C9 -24 10 -10 5 -3C10 4 10 24 0 24C-10 24 -10 4 -5 -3C-10 -10 -9 -24 0 -24Z" transform="translate(${17 + i * 34} 33) rotate(${i % 2 ? 180 : 0})" fill="${c}"/>`),
  );
  return svgUrl(o + "</svg>");
}

export const PALETTES = {
  BLUE: ["#0e4aa8", "#0a3888", "#1452b8", "#0b3d91", "#0e4aa8", "#08327a", "#1452b8", "#0a3888", "#0e4aa8"],
  RED: ["#c22a1f", "#a81d16", "#cc3024", "#b4201a", "#c22a1f", "#a51c15", "#cc3024", "#b4201a", "#a81d16"],
  DARK: ["#1d2025", "#121418", "#272a30", "#16181c", "#1d2025", "#0e0f12", "#272a30", "#16181c", "#1d2025"],
  FULL: ["#d9822b", "#f4f1ea", "#121418", "#f6c21c", "#c8231b", "#f4f1ea", "#0b3d91", "#f6c21c", "#121418"],
};

export const GRAINS = {
  red: () => grain(["#9e1b14", "#b4201a", "#b4201a", "#bb2519", "#ad1f18", "#c22a1f", "#a81d16"], 11),
  blue: () => grain(["#08327a", "#0b3d91", "#0b3d91", "#0d4299", "#0a3888", "#11479f"], 12),
  dark: () => grain(["#0a0b0d", "#121418", "#16181d", "#1b1e23", "#121418", "#101215", "#2a2d33"], 13),
  yellow: () => grain(["#e0a90a", "#f6c21c", "#f6c21c", "#f2bb12", "#f8c92e", "#efb40c"], 14),
};
