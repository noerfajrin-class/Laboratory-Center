# Laboratory Center

Kerangka laboratorium virtual untuk jurusan AE, DE, ME, dan FE. Dibuat dengan HTML, CSS, JavaScript, dan Three.js, tanpa proses build. Sasarannya mahasiswa tingkat 1 yang sedang mempelajari konsep dasar di jurusannya.

| Jurusan | Praktikum yang sudah bisa diakses |
|---|---|
| AE | Algoritma dan Pemrograman (percabangan dan perulangan, dengan penelusuran alur) |
| DE | CAD Basic Modeling, dibagi menjadi Matematika (balok dan lembaran, jaring-jaring) dan Gambar Teknik (3D ke 2D, 2D ke 3D) |
| ME | Kerja Bangku dan Pemesinan Dasar (jangka sorong, mengebor dan mengetap, membubut, mengefrais) |
| FE | Perancangan Tuangan (ukuran pola, kemiringan, saluran tuang, penambah) |

## Menjalankan

Buka lewat server web, misalnya `python3 -m http.server`, lalu buka `http://localhost:8000`. Klik ganda pada `index.html` tidak cukup, karena peramban memblokir modul JavaScript dari berkas lokal.

## Menambah isi

1. Ubah nama jurusan atau laboratorium di `js/data.js`.
2. Tambahkan praktikum pada laboratoriumnya. Properti `modul` menunjuk ke berkas di `js/praktikum/`, dan praktikum yang memilikinya mendapat centang hijau.
3. Berkas modul mengekspor fungsi `pasang(wadah)` yang mengisi halaman dan, bila perlu, mengembalikan fungsi pembersih.

Rumus ada di `js/hitung.js` dan diuji dengan `node tests/hitung.mjs`. Materi AE ada di `js/praktikum/ae-materi.js`. Hasil penelusurannya dicocokkan dengan program C yang sebenarnya lewat `node tests/ae.mjs` (perlu gcc). Editor kode memakai layanan OneCompiler.

Tiap topik ME dan FE ada di berkas sendiri, misalnya `js/praktikum/me-bor.js`. Ruang kerja DE ada di `modul/bentuk/`, disalin dari [Halaman Bentuk](https://github.com/noerfajrin-class/Halaman-Bentuk) pada 2 Januari 2027 dengan warna dan navigasi yang disesuaikan. Perubahan di repositori asalnya tidak ikut otomatis. Ujinya dijalankan satu per satu dengan jalur Three.js, misalnya `node tests/bentuk/net-hinges.mjs vendor/three/three.module.min.js`.

Belum tersedia: asisten AI, pencatatan tindakan mahasiswa, dan nama resmi laboratorium DE. Jangan menyimpan kunci API atau data mahasiswa di repositori ini.
