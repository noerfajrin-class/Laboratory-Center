import { pasangTopik, topikSimulasi } from './umum.js';
import { pasang as bentangan } from './de-bentangan.js';

// Ruang kerja dari Halaman Bentuk, disimpan di modul/bentuk/.
const ruang = (hash, judul) => (wadah) => {
  const alamat = `./modul/bentuk/index.html#${hash}`;
  wadah.innerHTML = `<p class="catatan"><a href="${alamat}" target="_blank" rel="noopener">Buka di layar penuh</a>, terutama jika memakai ponsel.</p>
    <iframe class="ruang-kerja" src="${alamat}" title="${judul}"></iframe>`;
  return null;
};

const TOPIK = [
  {
    id: 'balok', bagian: 'Matematika', nama: 'Balok dan lembaran', simulasi: bentangan,
    teks: `<p>Produk dari pelat atau karton dimulai dari bentangan, yaitu semua sisi yang dibuka menjadi satu bidang datar. Luas bentangan menunjukkan bahan untuk satu produk.</p>
      <p>Balok tertutup memiliki tiga pasang sisi, jadi luasnya 2 × (p × l + p × t + l × t). Jika balok tanpa tutup, kurangi satu sisi p × l.</p>
      <p>Ukuran lembaran yang baik memuat banyak bentangan dengan sisa bahan sedikit.</p>`,
    contoh: 'Balok tertutup 80 × 50 × 30 mm memerlukan bahan 2 × (80 × 50 + 80 × 30 + 50 × 30) = 15.800 mm².',
    latihan: ['Cari ukuran lembaran dengan persentase terpakai paling tinggi untuk balok 100 × 60 × 40 mm.', 'Bandingkan luas bahan dua balok yang isinya sama, tetapi bentuknya berbeda.', 'Hitung selisih bahan antara kotak dengan tutup dan tanpa tutup.'],
  },
  {
    id: 'jaring', bagian: 'Matematika', nama: 'Jaring-jaring', simulasi: ruang('nets', 'Jaring-jaring bangun ruang'),
    teks: '<p>Pilih bangun ruang, lalu lipat bidangnya satu per satu. Amati rusuk mana yang bertemu saat jaring-jaring menutup.</p>',
    latihan: ['Lipat kubus dan balok. Catat sisi yang saling berhadapan.', 'Bandingkan jumlah bidang, rusuk, dan titik sudut pada prisma dan limas.'],
  },
  {
    id: '3d2d', bagian: 'Gambar Teknik', nama: '3D ke 2D', simulasi: ruang('draw', 'Ruang kerja 3D ke 2D'),
    teks: '<p>Susun model dari bentuk dasar, atur ukurannya, lalu buat bentangannya. Bentuk dengan peran Hole bisa dipakai untuk melubangi bentuk lain.</p>',
    latihan: ['Buat balok dengan satu lubang silinder.', 'Buat bentangan kerucut, lalu jelaskan bentuk selimutnya.'],
  },
  {
    id: '2d3d', bagian: 'Gambar Teknik', nama: '2D ke 3D', simulasi: ruang('build', 'Ruang kerja 2D ke 3D'),
    teks: '<p>Mulai dari satu alas, pasang bidang lain pada rusuknya, lalu lipat. Bangun tertutup hanya terbentuk jika setiap rusuk bertemu pasangannya.</p>',
    latihan: ['Buat jaring-jaring kotak tanpa tutup.', 'Cari dua jaring-jaring kubus yang berbeda.'],
  },
];

export const pasang = (wadah) => pasangTopik(wadah, 'Rancang produk, buka menjadi bentangan, lalu hitung bahan yang diperlukan.', TOPIK.map((t) => ({ ...t, pelajaran: t.bagian })), topikSimulasi);
