// Rumus murni tanpa tampilan, supaya bisa diuji (lihat tests/hitung.mjs).
export const EPS = 1e-9;
export const dekat = (a, b, rel = 0.005) => Math.abs(a - b) <= Math.max(Math.abs(b) * rel, EPS);

// DE: bentangan balok bentuk salib, dimensi dalam mm, tebal bahan diabaikan.
export function bentangan({ p, l, t, tutup }, lembar) {
  const luas = 2 * (p * t + l * t) + (tutup ? 2 : 1) * p * l;
  const lebarPola = p + 2 * t;
  const tinggiPola = l + 2 * t + (tutup ? l : 0);
  const muat = (a, b) => Math.floor(lembar.w / a + EPS) * Math.floor(lembar.h / b + EPS);
  const jumlah = Math.max(muat(lebarPola, tinggiPola), muat(tinggiPola, lebarPola));
  return { luas, lebarPola, tinggiPola, jumlah, efisiensi: (jumlah * luas) / (lembar.w * lembar.h) };
}

// ME: bubut memanjang. a = kedalaman potong per sisi, vc dalam m/menit.
export function bubut({ d0, d1, panjang, a, f, vc }) {
  const langkah = Math.ceil((d0 - d1) / (2 * a) - EPS);
  const diameter = (i) => Math.max(d1, d0 - 2 * a * i);
  const putaran = (1000 * vc) / (Math.PI * d0);
  return { langkah, diameter, putaran, waktu: (langkah * panjang) / (f * putaran) };
}

// FE: ukuran pola = (ukuran jadi + kelonggaran pemesinan dua sisi) x (1 + penyusutan).
export function pola(ukuran, { mesin, susut }) {
  return (ukuran + 2 * mesin) * (1 + susut / 100);
}
