// Satu-satunya tempat untuk mengubah menu: jurusan, laboratorium, dan praktikum.
// Praktikum mendapat centang hijau bila properti `modul` diisi.
export const JURUSAN = [
  {
    id: 'ae', kode: 'AE', nama: 'Teknik Otomasi Manufaktur dan Mekatronika',
    lab: [
      { id: 'komputer-informatika', nama: 'Lab. Komputer dan Informatika', praktikum: [
        { id: 'algoritma-pemrograman', nama: 'Algoritma dan Pemrograman', modul: 'ae' } ] },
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
        { id: 'desain-pemodelan-produk', nama: 'Desain dan Pemodelan Produk', modul: 'de' } ] },
    ],
  },
  {
    id: 'me', kode: 'ME', nama: 'Teknik Manufaktur',
    lab: [
      { id: 'mekanik-permesinan-dasar', nama: 'Lab. Mekanik dan Permesinan Dasar', praktikum: [
        { id: 'kerja-bangku-pemesinan-dasar', nama: 'Kerja Bangku dan Pemesinan Dasar', modul: 'me' } ] },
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
  {
    id: 'fe', kode: 'FE', nama: 'Teknik Pengecoran Logam',
    lab: [
      { id: 'pola-pengecoran', nama: 'Lab. Pola Pengecoran Logam', praktikum: [
        { id: 'perancangan-tuangan', nama: 'Perancangan Tuangan (Casting Design)', modul: 'fe' } ] },
      { id: 'material', nama: 'Lab. Material' },
    ],
  },
];
