// Satu-satunya tempat untuk mengubah menu. Susunannya: jurusan > lab > modul > isi.
// `modul` adalah judul modul di satu laboratorium, misalnya Algoritma dan Pemrograman.
// `isi` adalah bab atau topik di dalam modul itu.
// `berkas` menunjuk ke js/praktikum/, dan `id` isi harus sama dengan id topik di berkas itu.
// Di modul AE, isi dengan id `bab-...` dan `pre-test` memuat materi/algoritma/<id>.html.
export const JURUSAN = [
  {
    id: 'ae', kode: 'AE', nama: 'Teknik Otomasi Manufaktur dan Mekatronika',
    lab: [
      { id: 'komputer-informatika', nama: 'Lab. Komputer dan Informatika', modul: [
        { id: 'algoritma-pemrograman', nama: 'Algoritma dan Pemrograman', berkas: 'ae', isi: [
          { id: 'pre-test', bagian: 'Materi', nama: 'Pre Test' },
          { id: 'bab-1', bagian: 'Materi', nama: 'Bab 1. Pengantar Algoritma' },
          { id: 'bab-2', bagian: 'Materi', nama: 'Bab 2. Struktur Dasar Algoritma' },
          { id: 'bab-3', bagian: 'Materi', nama: 'Bab 3. Dasar Bahasa C' },
          { id: 'bab-4', bagian: 'Materi', nama: 'Bab 4. Percabangan' },
          { id: 'if', bagian: 'Simulasi', nama: 'Simulasi if dan else' },
          { id: 'switch', bagian: 'Simulasi', nama: 'Simulasi switch dan case' },
          { id: 'bab-5', bagian: 'Materi', nama: 'Bab 5. Perulangan' },
          { id: 'for', bagian: 'Simulasi', nama: 'Simulasi for' },
          { id: 'while', bagian: 'Simulasi', nama: 'Simulasi while dan do-while' },
          { id: 'bab-6', bagian: 'Materi', nama: 'Bab 6. Perulangan Bersarang' },
          { id: 'bab-7', bagian: 'Materi', nama: 'Bab 7. Array (Larik)' },
          { id: 'bab-8', bagian: 'Materi', nama: 'Bab 8. Fungsi dan Prosedur' },
          { id: 'bab-9', bagian: 'Materi', nama: 'Bab 9. Structure' },
          { id: 'bab-10', bagian: 'Materi', nama: 'Bab 10. Pointer' },
          { id: 'bab-11', bagian: 'Materi', nama: 'Bab 11. Stack dan Queue' },
          { id: 'bab-12', bagian: 'Materi', nama: 'Bab 12. Linked List' },
        ] } ] },
      { id: 'otomasi-kendali', nama: 'Lab. Otomasi dan Sistem Kendali' },
      { id: 'elektrik-mikroelektronik', nama: 'Lab. Elektrik dan Mikroelektronik' },
      { id: 'cnc-mis', nama: 'Lab. CNC-MIS' },
      { id: 'renewable-energy', nama: 'Lab. Renewable Energy' },
      { id: 'renewable-energy-ev', nama: 'Lab. Renewable Energy Electric Vehicle' },
    ],
  },
  {
    id: 'de', kode: 'DE', nama: 'Teknik Perancangan Manufaktur',
    // TODO: ganti dengan nama laboratorium DE yang resmi.
    lab: [
      { id: 'lab-de', nama: 'Laboratorium DE (nama menyusul)', modul: [
        { id: 'cad-basic-modeling', nama: 'CAD Basic Modeling', berkas: 'de', isi: [
          { id: 'balok', bagian: 'Matematika', nama: 'Balok dan lembaran' },
          { id: 'jaring', bagian: 'Matematika', nama: 'Jaring-jaring' },
          { id: '3d2d', bagian: 'Gambar Teknik', nama: '3D ke 2D' },
          { id: '2d3d', bagian: 'Gambar Teknik', nama: '2D ke 3D' },
        ] } ] },
    ],
  },
  {
    id: 'fe', kode: 'FE', nama: 'Teknik Pengecoran Logam',
    lab: [
      { id: 'pola-pengecoran', nama: 'Lab. Pola Pengecoran Logam', modul: [
        { id: 'perancangan-tuangan', nama: 'Perancangan Tuangan (Casting Design)', berkas: 'fe', isi: [
          { id: 'pola', bagian: 'Pola', nama: 'Ukuran pola' },
          { id: 'miring', bagian: 'Pola', nama: 'Kemiringan pola' },
          { id: 'saluran', bagian: 'Cetakan', nama: 'Saluran tuang' },
          { id: 'penambah', bagian: 'Cetakan', nama: 'Penambah' },
        ] } ] },
      { id: 'material', nama: 'Lab. Material' },
    ],
  },
  {
    id: 'me', kode: 'ME', nama: 'Teknik Manufaktur',
    lab: [
      { id: 'mekanik-permesinan-dasar', nama: 'Lab. Mekanik dan Permesinan Dasar', modul: [
        { id: 'kerja-bangku-pemesinan-dasar', nama: 'Kerja Bangku dan Pemesinan Dasar', berkas: 'me', isi: [
          { id: 'sorong', bagian: 'Kerja bangku', nama: 'Jangka sorong' },
          { id: 'bor', bagian: 'Kerja bangku', nama: 'Mengebor dan mengetap' },
          { id: 'bubut', bagian: 'Pemesinan dasar', nama: 'Membubut' },
          { id: 'frais', bagian: 'Pemesinan dasar', nama: 'Mengefrais' },
        ] } ] },
      { id: 'pemeliharaan-perbaikan', nama: 'Lab. Pemeliharaan dan Perbaikan Mesin' },
      { id: 'perkakas-presisi', nama: 'Lab. Perkakas Presisi' },
      { id: 'cad-cam-cnc', nama: 'Lab. CAD CAM CNC' },
      { id: 'manufaktur-lanjut', nama: 'Lab. Manufaktur Lanjut' },
      { id: 'rekayasa-produk', nama: 'Lab. Rekayasa Produk' },
      { id: 'perlakuan-panas-fabrikasi', nama: 'Lab. Perlakuan Panas dan Fabrikasi' },
      { id: 'produksi-mesin-perkakas', nama: 'Lab. Produksi Mesin dan Perkakas' },
      { id: 'pengukuran-qc-toolcrib', nama: 'Lab. Pengukuran, QC dan Toolcrib' },
    ],
  },
];
