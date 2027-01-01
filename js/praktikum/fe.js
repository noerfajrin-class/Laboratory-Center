import { pasangTopik, topikSimulasi } from './umum.js';
import { pasang as pola } from './fe-pola.js';
import { pasang as kemiringan } from './fe-miring.js';
import { pasang as saluran } from './fe-saluran.js';
import { pasang as penambah } from './fe-penambah.js';

const TOPIK = [
  {
    id: 'pola', bagian: 'Pola', nama: 'Ukuran pola', simulasi: pola,
    teks: `<p>Pola dibuat lebih besar daripada produk jadi. Logam menyusut saat mendingin, dan sebagian permukaan akan dibuang saat pemesinan.</p>
      <ol><li>Mulai dari ukuran produk jadi.</li>
      <li>Tambahkan kelonggaran pemesinan pada setiap sisi yang dikerjakan.</li>
      <li>Kalikan hasilnya dengan 1 + penyusutan.</li></ol>`,
    contoh: 'Panjang produk 80 mm, kelonggaran 2 mm per sisi, dan penyusutan 2%. Panjang pola adalah (80 + 2 × 2) × 1,02 = 85,7 mm.',
    latihan: ['Hitung ketiga ukuran pola untuk produk 100 × 60 × 40 mm.', 'Bandingkan ukuran pola untuk penyusutan 1% dan 2%.', 'Jelaskan apa yang terjadi jika kelonggaran pemesinan terlalu kecil.'],
  },
  {
    id: 'miring', bagian: 'Pola', nama: 'Kemiringan pola', simulasi: kemiringan,
    teks: `<p>Sisi tegak pola dibuat sedikit miring supaya pola bisa diangkat tanpa merusak dinding cetakan pasir.</p>
      <p>Tambahan ukuran satu sisi dihitung dengan tinggi × tan(sudut). Makin tinggi pola, makin besar tambahannya.</p>
      <ul><li>Bagian terlebar berada di bidang pisah cetakan.</li><li>Kemiringan menambah bahan, jadi pilih sudut secukupnya.</li></ul>`,
    contoh: 'Pola setinggi 100 mm dengan sudut 1° memerlukan tambahan 100 × tan 1° = 1,7 mm pada setiap sisi.',
    latihan: ['Hitung tambahan ukuran untuk tinggi 50 dan 100 mm pada sudut yang sama.', 'Cari sudut terbesar supaya tambahannya tidak lebih dari 2 mm.', 'Jelaskan mengapa bagian terlebar harus berada di bidang pisah.'],
  },
  {
    id: 'saluran', bagian: 'Cetakan', nama: 'Saluran tuang', simulasi: saluran,
    teks: `<p>Logam cair mengalir dari cawan tuang ke saluran turun, pengalir, lalu saluran masuk. Penampang tersempit menentukan lama pengisian cetakan.</p>
      <p>Luasnya dihitung dengan A = W / (ρ × t × C × √(2gH)). W adalah massa logam, ρ massa jenis, t waktu tuang, C faktor aliran, dan H tinggi tekan.</p>
      <ul><li>Pengisian yang terlalu lambat membuat logam membeku sebelum cetakan penuh.</li><li>Pengisian yang terlalu cepat bisa mengikis pasir dan membawa udara.</li></ul>`,
    contoh: 'Massa 4 kg, massa jenis 2,4 g/cm³, waktu tuang 5 detik, faktor aliran 0,8, dan tinggi tekan 10 cm. Isi logam 4000 / 2,4 = 1667 cm³. Kecepatannya √(2 × 981 × 10) = 140 cm/detik. Luasnya 1667 / (5 × 0,8 × 140) = 2,98 cm², atau sekitar 298 mm².',
    latihan: ['Bandingkan luas penampang untuk waktu tuang 5 dan 10 detik.', 'Cari tinggi tekan yang membuat luas penampang menjadi setengahnya.', 'Jelaskan mengapa saluran turun dibuat mengecil ke bawah.'],
  },
  {
    id: 'penambah', bagian: 'Cetakan', nama: 'Penambah', simulasi: penambah,
    teks: `<p>Penambah (riser) menyimpan logam cair untuk mengisi penyusutan saat tuangan membeku. Karena itu, penambah harus membeku paling akhir.</p>
      <p>Lama pembekuan mengikuti modulus, yaitu isi dibagi luas permukaan. Untuk silinder yang tingginya sama dengan diameternya, modulusnya adalah D / 6.</p>
      <ul><li>Modulus tuangan: M = V / A.</li><li>Modulus penambah: 1,2 × M.</li></ul>`,
    contoh: 'Tuangan 100 × 100 × 50 mm memiliki isi 500.000 mm³ dan luas permukaan 40.000 mm². Modulusnya 12,5 mm, jadi modulus penambah 1,2 × 12,5 = 15 mm. Diameternya 6 × 15 = 90 mm.',
    latihan: ['Hitung modulus tuangan 100 × 100 × 20 mm.', 'Bandingkan penambah untuk balok tebal dan pelat tipis yang isinya sama.', 'Jelaskan mengapa pelat tipis membeku lebih cepat.'],
  },
];

export const pasang = (wadah) => pasangTopik(wadah, 'Rancang pola dan cetakan untuk sebuah tuangan, mulai dari ukuran pola sampai penambah.', TOPIK, topikSimulasi);
