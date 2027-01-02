// Mengambil warna dari css/warna.css, misalnya warna('logam-baja').
// Nilai var(--...) sudah diuraikan browser menjadi kode warna.
const gaya = getComputedStyle(document.documentElement);

export function warna(nama) {
  const nilai = gaya.getPropertyValue(`--${nama}`).trim();
  if (!nilai) throw new Error(`Warna --${nama} tidak ada di css/warna.css`);
  return nilai;
}
