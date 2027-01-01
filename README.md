# Laboratory Center

Kerangka laboratorium virtual untuk jurusan AE, DE, ME, dan FE. Dibuat dengan HTML, CSS, JavaScript, dan Three.js, tanpa proses build.

| Jurusan | Praktikum yang sudah bisa diakses |
|---|---|
| AE | Algoritma dan Pemrograman (materi dari [Halaman Belajar](https://noerfajrin-class.github.io/Halaman-Belajar/)) |
| DE | Desain dan Pemodelan Produk (bentangan balok dan pemakaian lembaran) |
| ME | Kerja Bangku dan Pemesinan Dasar (lintasan pahat bubut) |
| FE | Perancangan Tuangan (ukuran pola) |

## Menjalankan

Buka lewat server web, misalnya `python3 -m http.server`, lalu buka `http://localhost:8000`. Klik ganda pada `index.html` tidak cukup, karena peramban memblokir modul JavaScript dari berkas lokal.

## Menambah isi

1. Ubah nama jurusan atau laboratorium di `js/data.js`.
2. Tambahkan praktikum pada laboratoriumnya. Properti `modul` menunjuk ke berkas di `js/praktikum/`, dan praktikum yang memilikinya mendapat centang hijau.
3. Berkas modul mengekspor fungsi `pasang(wadah)` yang mengisi halaman dan, bila perlu, mengembalikan fungsi pembersih.

Rumus ada di `js/hitung.js` dan diuji dengan `node tests/hitung.mjs`.

Belum tersedia: asisten AI, pencatatan tindakan mahasiswa, dan nama resmi laboratorium DE. Jangan menyimpan kunci API atau data mahasiswa di repositori ini.
