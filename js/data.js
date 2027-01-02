// Satu-satunya tempat untuk mengubah menu: jurusan, laboratorium, praktikum, dan modul.
// `berkas` menunjuk ke js/praktikum/, dan `id` modul harus sama dengan id topik di berkas itu.
export const JURUSAN = [
  {
    id: 'ae', kode: 'AE', nama: 'Teknik Otomasi Manufaktur dan Mekatronika',
    lab: [
      { id: 'komputer-informatika', nama: 'Lab. Komputer dan Informatika', praktikum: [
        { id: 'algoritma-pemrograman', nama: 'Algoritma dan Pemrograman', berkas: 'ae', modul: [
          { id: 'if', bagian: 'Percabangan', nama: 'if dan else' },
          { id: 'switch', bagian: 'Percabangan', nama: 'switch dan case' },
          { id: 'for', bagian: 'Perulangan', nama: 'for' },
          { id: 'while', bagian: 'Perulangan', nama: 'while dan do-while' },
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
      { id: 'lab-de', nama: 'Laboratorium DE (nama menyusul)', praktikum: [
        { id: 'cad-basic-modeling', nama: 'CAD Basic Modeling', berkas: 'de', modul: [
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
      { id: 'pola-pengecoran', nama: 'Lab. Pola Pengecoran Logam', praktikum: [
        { id: 'perancangan-tuangan', nama: 'Perancangan Tuangan (Casting Design)', berkas: 'fe', modul: [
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
      { id: 'mekanik-permesinan-dasar', nama: 'Lab. Mekanik dan Permesinan Dasar', praktikum: [
        { id: 'kerja-bangku-pemesinan-dasar', nama: 'Kerja Bangku dan Pemesinan Dasar', berkas: 'me', modul: [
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
