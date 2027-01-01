import { angka, kerangka } from './umum.js';
import { jangkaSorong } from '../hitung.js';

const S = 13; // piksel per mm
function gambar(x) {
  const { utama, nonius } = jangkaSorong(x);
  const awal = utama - 4;
  const px = (mm) => (mm - awal) * S;
  const garis = (mm, y1, y2, aktif) => `<line x1="${px(mm)}" x2="${px(mm)}" y1="${y1}" y2="${y2}"${aktif ? ' class="aktif"' : ''}/>`;
  const teks = (mm, y, t) => `<text x="${px(mm)}" y="${y}" text-anchor="middle">${t}</text>`;
  let isi = '<rect class="badan" x="0" y="130" width="640" height="80"/>';
  for (let m = Math.max(0, awal); m <= awal + 50; m += 1) {
    isi += garis(m, m % 10 === 0 ? 168 : m % 5 === 0 ? 180 : 190, 210);
    if (m % 10 === 0 && (m > awal || m === 0)) isi += teks(m, 160, m);
  }
  isi += `<rect class="geser" x="${px(x) - 16}" y="210" width="${39 * S + 32}" height="80"/>`;
  for (let k = 0; k <= 20; k += 1) {
    isi += garis(x + 1.95 * k, 210, k % 2 ? 228 : 240);
    if (k % 2 === 0) isi += teks(x + 1.95 * k, 258, k / 2);
  }
  // Gambar kecil alat: benda dijepit di antara dua rahang.
  const g = 60 + x * 3.2;
  return { nonius, svg: `<svg class="sorong" viewBox="0 0 640 310" role="img" aria-label="Skala utama dan skala nonius">
    <g class="alat"><rect x="30" y="18" width="560" height="16"/><path d="M30 18h30v86l-14-10V34z"/><path class="geser" d="M${g} 12h70v28h-56v54l-14 10z"/><rect class="benda" x="60" y="62" width="${x * 3.2}" height="24"/></g>
    ${isi}<text x="8" y="146">Skala utama (mm)</text><text x="8" y="304">Skala nonius (0,05 mm tiap garis)</text></svg>` };
}

export function pasang(wadah) {
  const ui = kerangka(wadah, {
    datar: true,
    tujuan: 'Geser rahang, lalu baca ukuran benda dari skala utama dan skala nonius.',
    kontrol: [{ id: 'x', label: 'Geser rahang', min: 1, max: 120, langkah: 0.05, nilai: 24.35, rahasia: true }],
    tanya: 'Berapa ukuran benda yang dijepit?',
    satuan: 'mm',
    catatan: 'Simulasi ini memakai jangka sorong dengan ketelitian 0,05 mm. Periksa ketelitian alat yang dipakai di bengkel sebelum membaca.',
  });
  const acak = document.createElement('button');
  acak.type = 'button';
  acak.textContent = 'Ukuran acak';
  const baris = document.createElement('div');
  baris.className = 'tombol';
  baris.append(acak);
  wadah.querySelector('.panel').append(baris);
  const tampil = () => { ui.kanvas.innerHTML = gambar(ui.baca().x).svg; ui.kosongkan(); };
  acak.addEventListener('click', () => { ui.setel('x', (20 + Math.floor(Math.random() * 2380)) / 20); tampil(); });
  ui.saatBerubah(tampil);
  ui.saatPeriksa((jawab) => {
    const r = jangkaSorong(ui.baca().x);
    if (Math.abs(jawab - r.ukuran) < 0.001) {
      return { benar: true, pesan: 'Benar.', hasil: `<dl>
        <dt>Skala utama</dt><dd>${r.utama} mm</dd>
        <dt>Skala nonius</dt><dd>garis ke-${r.nonius} × 0,05 = ${angka(r.nonius * 0.05, 2)} mm</dd>
        <dt>Ukuran benda</dt><dd>${angka(r.ukuran, 2)} mm</dd></dl><p>Tekan Ukuran acak untuk latihan berikutnya.</p>` };
    }
    let pesan = 'Belum tepat. Baca dulu skala utama di sebelah kiri garis nol nonius.';
    if (r.nonius && jawab === r.utama) pesan = 'Skala utama sudah terbaca. Garis nonius mana yang segaris dengan skala utama?';
    else if (Math.abs(jawab - r.utama - r.nonius) < 0.001) pesan = 'Berapa nilai satu garis pada skala nonius?';
    else if (Math.floor(jawab) === r.utama) pesan = 'Bagian milimeternya sudah benar. Periksa lagi garis nonius yang segaris.';
    return { benar: false, pesan };
  });
  tampil();
  return null;
}
