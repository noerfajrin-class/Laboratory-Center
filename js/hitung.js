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

// ME: jangka sorong ketelitian 0,05 mm. Nonius 20 bagian sepanjang 39 mm.
export function jangkaSorong(x) {
  const r = Math.round(x * 20);
  return { ukuran: r / 20, utama: Math.floor(r / 20), nonius: r % 20 };
}

// ME: lubang untuk ulir metrik kasar. vc dalam m/menit.
export const ULIR = { 5: 0.8, 6: 1, 8: 1.25, 10: 1.5, 12: 1.75 };
export function borTap({ ulir, tebal, vc }) {
  const jarak = ULIR[ulir];
  const bor = ulir - jarak;
  return { jarak, bor, putaran: (1000 * vc) / (Math.PI * bor), dalam: tebal + 0.3 * bor };
}

// ME: frais muka. fz = gerak makan per gigi (mm).
export function frais({ d, z, vc, fz, panjang }) {
  const putaran = (1000 * vc) / (Math.PI * d);
  const gerak = fz * z * putaran;
  return { putaran, gerak, waktu: (panjang + d) / gerak };
}

// FE: kemiringan pola.
export const miring = ({ t, sudut }) => t * Math.tan((sudut * Math.PI) / 180);

// FE: penambah silinder dengan tinggi = diameter. Modulus = isi / luas permukaan (mm), faktor keamanan 1,2.
export function penambah({ p, l, t }) {
  const modulus = (p * l * t) / (2 * (p * l + p * t + l * t));
  const perlu = 1.2 * modulus;
  const diameter = 6 * perlu;
  return { modulus, perlu, diameter, isi: (Math.PI * diameter ** 3) / 4 };
}

// FE: luas penampang tersempit (mm²). massa kg, rapat g/cm³, waktu detik, tekan mm.
export function saluran({ massa, rapat, waktu, tekan, c }) {
  const laju = Math.sqrt(2 * 9810 * tekan); // mm/detik
  const isi = (massa / rapat) * 1e6; // mm³
  return { laju, isi, luas: isi / (waktu * c * laju) };
}
