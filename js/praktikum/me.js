import { pasangTopik, topikSimulasi } from './umum.js';
import { pasang as sorong } from './me-sorong.js';
import { pasang as bor } from './me-bor.js';
import { pasang as bubut } from './me-bubut.js';
import { pasang as frais } from './me-frais.js';

const TOPIK = [
  {
    id: 'sorong', bagian: 'Kerja bangku', nama: 'Jangka sorong', simulasi: sorong,
    teks: `<p>Jangka sorong mengukur panjang, diameter, dan kedalaman. Hasilnya dibaca dari dua skala.</p>
      <ol><li>Baca angka skala utama yang tepat di sebelah kiri garis nol nonius.</li>
      <li>Cari garis nonius yang paling segaris dengan skala utama.</li>
      <li>Kalikan nomor garis itu dengan ketelitian alat, lalu jumlahkan dengan skala utama.</li></ol>
      <p>Bersihkan rahang dan pastikan alat menunjukkan nol saat rahang tertutup.</p>`,
    contoh: 'Skala utama menunjukkan 12 mm dan garis nonius ke-9 segaris. Ukurannya 12 + (9 × 0,05) = 12,45 mm.',
    latihan: ['Baca lima ukuran acak tanpa melihat hasilnya.', 'Ukur satu benda nyata sebanyak tiga kali, lalu bandingkan hasilnya.', 'Jelaskan mengapa garis nol nonius tidak selalu tepat pada angka skala utama.'],
  },
  {
    id: 'bor', bagian: 'Kerja bangku', nama: 'Mengebor dan mengetap', simulasi: bor,
    teks: `<p>Ulir dalam dibuat dengan mengebor lubang, lalu memotong ulirnya dengan tap. Lubang harus lebih kecil daripada diameter ulir supaya masih ada bahan untuk dipotong.</p>
      <p>Kode M8 × 1,25 berarti diameter ulir 8 mm dan jarak ulir 1,25 mm.</p>
      <ul><li>Tandai pusat lubang dengan penitik sebelum mengebor.</li>
      <li>Jepit benda pada ragum, jangan dipegang dengan tangan.</li>
      <li>Pakai kacamata pelindung. Jangan memakai sarung tangan di dekat poros yang berputar.</li>
      <li>Saat mengetap, putar balik tap secara berkala untuk memutus tatal.</li></ul>`,
    contoh: 'Untuk M6 × 1, diameter bor adalah 6 − 1 = 5 mm.',
    latihan: ['Tentukan diameter bor untuk M5, M10, dan M12.', 'Hitung gerak turun bor untuk pelat setebal 20 mm.', 'Jelaskan akibatnya jika lubang terlalu kecil atau terlalu besar.'],
  },
  {
    id: 'bubut', bagian: 'Pemesinan dasar', nama: 'Membubut', simulasi: bubut,
    teks: `<p>Pada bubut memanjang, benda kerja berputar dan pahat bergerak sejajar sumbunya. Diameter berkurang dua kali kedalaman potong, karena bahan terpotong di sekeliling benda.</p>
      <p>Putaran spindel dihitung dengan n = (1000 × v<sub>c</sub>) / (π × d).</p>
      <ul><li>Lepaskan kunci cekam sebelum menyalakan mesin.</li>
      <li>Atur ujung pahat setinggi sumbu benda kerja.</li>
      <li>Hentikan mesin sebelum mengukur benda.</li></ul>`,
    contoh: 'Diameter 60 mm dikecilkan menjadi 52 mm dengan kedalaman potong 2 mm. Setiap pemakanan mengurangi diameter 2 × 2 = 4 mm. Jumlah pemakanan adalah (60 − 52) / 4 = 2 kali.',
    latihan: ['Cari kedalaman potong supaya selesai dalam tiga kali pemakanan.', 'Bandingkan waktu untuk gerak makan 0,1 dan 0,2 mm/putaran.', 'Jelaskan mengapa putaran perlu naik saat diameter mengecil.'],
  },
  {
    id: 'frais', bagian: 'Pemesinan dasar', nama: 'Mengefrais', simulasi: frais,
    teks: `<p>Pada frais muka, pisau yang berputar dan benda kerja pada meja bergerak lurus. Setiap gigi memotong sedikit bahan secara bergantian.</p>
      <p>Gerak meja dihitung dengan v<sub>f</sub> = f<sub>z</sub> × z × n, yaitu gerak makan per gigi dikali jumlah gigi dan putaran.</p>
      <ul><li>Jepit benda dengan kuat dan rata pada ragum.</li>
      <li>Jauhkan tangan dari pisau sampai putarannya berhenti.</li>
      <li>Bersihkan tatal dengan kuas, bukan dengan tangan.</li></ul>`,
    contoh: 'Pisau 80 mm dengan 6 gigi, kecepatan potong 40 m/menit, dan gerak makan 0,1 mm per gigi. Putarannya (1000 × 40) / (π × 80) = 159 putaran/menit. Gerak mejanya 0,1 × 6 × 159 = 95 mm/menit.',
    latihan: ['Hitung gerak meja untuk pisau 60 mm dengan 5 gigi.', 'Cari kombinasi yang membuat satu kali jalan kurang dari dua menit.', 'Jelaskan perbedaan gerak benda kerja pada bubut dan frais.'],
  },
];

export const pasang = (wadah) => pasangTopik(wadah, 'Pelajari pengukuran, kerja bangku, dan pemesinan dasar. Prediksi dulu, lalu amati simulasinya.', TOPIK, topikSimulasi);
