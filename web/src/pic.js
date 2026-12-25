// Kontrolli i fotos. I njëjti kod punon në telefon dhe në server: pranohet vetëm një JPEG i vogël.
export const SIDE = 160, MAXPIC = 14000;
export function cleanPic(d) {
  if (typeof d !== 'string' || d.length > MAXPIC || !/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(d)) return null;
  let b; try { b = atob(d.slice(23)); } catch { return null; }
  for (let i = 2; i + 9 < b.length;) { // gjej përmasat te kreu i skedarit, që një foto e vogël të mos hapet gjigante
    if (b.charCodeAt(i) !== 255) return null; const m = b.charCodeAt(i + 1), n = b.charCodeAt(i + 2) * 256 + b.charCodeAt(i + 3);
    if (m >= 0xc0 && m <= 0xc2) { const h = b.charCodeAt(i + 5) * 256 + b.charCodeAt(i + 6), w = b.charCodeAt(i + 7) * 256 + b.charCodeAt(i + 8); return w === SIDE && h === SIDE ? d : null; }
    if (m === 0xda || n < 2) return null; i += 2 + n;
  }
  return null;
}
