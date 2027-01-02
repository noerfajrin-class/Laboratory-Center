# Laboratory Center

Kerangka laboratorium virtual untuk jurusan AE, DE, FE, dan ME. Dibuat dengan HTML, CSS, JavaScript, dan Three.js, tanpa proses build. Sasarannya mahasiswa tingkat 1 yang sedang mempelajari konsep dasar di jurusannya.

| Jurusan | Modul yang sudah bisa diakses |
|---|---|
| AE | Algoritma dan Pemrograman (pre test, 12 bab materi, dan empat simulasi alur percabangan dan perulangan) |
| DE | CAD Basic Modeling, dibagi menjadi Matematika (balok dan lembaran, jaring-jaring) dan Gambar Teknik (3D ke 2D, 2D ke 3D) |
| ME | Kerja Bangku dan Pemesinan Dasar (jangka sorong, mengebor dan mengetap, membubut, mengefrais) |
| FE | Perancangan Tuangan (ukuran pola, kemiringan, saluran tuang, penambah) |

## Menjalankan

Buka lewat server web, misalnya `python3 -m http.server`, lalu buka `http://localhost:8000`. Klik ganda pada `index.html` tidak cukup, karena peramban memblokir modul JavaScript dari berkas lokal.

## Menambah isi

1. Ubah nama jurusan, laboratorium, modul, atau isi modul di `js/data.js`. Header, sidebar, dan kartu mengikuti berkas itu. Susunannya: jurusan, lab, modul (misalnya Algoritma dan Pemrograman), lalu isi modul (bab atau topik).
2. `berkas` pada modul menunjuk ke `js/praktikum/`. Setiap `id` isi harus sama dengan `id` topik di berkas itu.
3. Berkas praktikum mengekspor fungsi `pasang(wadah, id)` yang mengisi halaman bab atau topik dan, bila perlu, mengembalikan fungsi pembersih.
4. Animasi 3D di dashboard ada di `js/animasi.js`, satu fungsi untuk tiap adegan. Daftar `PETAK` menentukan empat animasi yang tampil.

Rumus ada di `js/hitung.js` dan diuji dengan `node tests/hitung.mjs`. Materi AE ada di `js/praktikum/ae-materi.js`. Hasil penelusurannya dicocokkan dengan program C yang sebenarnya lewat `node tests/ae.mjs` (perlu gcc). Editor kode memakai layanan OneCompiler.

Bab materi AE ada di `materi/algoritma/`, satu berkas HTML per bab, jadi isinya bisa diubah langsung di GitHub tanpa `node versi.mjs`. Tulis program lengkap di dalam `<pre class="kode" data-program><code>` supaya tombol Coba di editor dan Salin kode muncul. Untuk bab baru, tambahkan juga `id`-nya di `js/data.js`. Semua programnya dikompilasi lewat `node tests/materi.mjs` (perlu gcc). Materinya gabungan dari bahan ajar Noer Fajrin serta modul Susetyo Bagas Bhaskoro dan Siti Aminah (2020). Sumbernya tertulis di akhir setiap bab.

Tiap topik ME dan FE ada di berkas sendiri, misalnya `js/praktikum/me-bor.js`. Ruang kerja DE ada di `modul/bentuk/`, disalin dari [Halaman Bentuk](https://github.com/noerfajrin-class/Halaman-Bentuk) pada 2 Januari 2027 dengan warna dan navigasi yang disesuaikan. Perubahan di repositori asalnya tidak ikut otomatis. Ujinya dijalankan satu per satu dengan jalur Three.js, misalnya `node tests/bentuk/net-hinges.mjs vendor/three/three.module.min.js`.

Belum tersedia: asisten AI, pencatatan tindakan mahasiswa, dan nama resmi laboratorium DE. Jangan menyimpan kunci API atau data mahasiswa di repositori ini.

## Mengubah tampilan

| Berkas | Isi |
|---|---|
| `css/warna.css` | Semua warna: palet, tombol aktif dan tidak aktif, logam, diagram alir, benda 3D |
| `css/tombol.css` | Bentuk dan ukuran tombol |
| `css/kerangka.css` | Header, sidebar, footer |
| `css/dashboard.css` | Area animasi, kartu jurusan, kartu lab |
| `css/modul.css` | Isi modul, simulasi, diagram alir, kode |

Untuk mengganti warna, ubah `css/warna.css` lalu commit. Kode 3D membaca warna yang sama lewat `js/warna.js`. Warna baru tampil paling lama sekitar 10 menit, atau langsung dengan Ctrl+Shift+R.

Jika berkas lain di `css/` atau `js/` berubah, jalankan `node versi.mjs` sebelum commit supaya browser langsung memuat versi terbaru.

## Animasi 3D di materi

Setiap bab Algoritma dan Pemrograman memiliki animasi 3D langkah demi langkah.

- Isi animasi (benda, langkah, keterangan) ada di `js/praktikum/adegan.js`. Petunjuk penulisannya ada di awal berkas.
- Cara memutar dan menggambarnya ada di `js/praktikum/pemutar.js`.
- Untuk memasang animasi, tulis `<div class="animasi" data-adegan="bubble-sort"></div>` di berkas bab.
- Setelah mengubahnya, jalankan `node tests/adegan.mjs`, lalu `node versi.mjs`.
