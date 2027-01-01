// Materi dan penelusuran alur untuk praktikum Algoritma dan Pemrograman.
// Tanpa tampilan, supaya hasilnya bisa dicocokkan dengan keluaran program C (tests/ae.mjs).
//
// Langkah: { b: nomor baris kode, n: id simpul diagram, v: nilai variabel, o: keluaran sejauh ini, k: keterangan }

const simpul = (id, jenis, x, y, teks, w = 130) => ({ id, jenis, x, y, teks, w });
const garis = (titik, label, lx, ly) => ({ titik, label, lx, ly });

function catat() {
  const daftar = [];
  let o = '';
  return {
    daftar,
    langkah: (b, n, v, k, tulis = '') => { o += tulis; daftar.push({ b, n, v: { ...v }, k, o }); },
  };
}

export const TOPIK = [
  {
    id: 'if', bagian: 'Percabangan', nama: 'if dan else',
    teks: `
      <p>Percabangan menjalankan perintah yang berbeda sesuai kondisi. Kondisi diperiksa dari atas ke bawah. Blok pertama yang kondisinya benar dijalankan, dan sisanya dilewati.</p>
      <ul><li>Perhatikan beda <code>&gt;</code> dan <code>&gt;=</code>, terutama pada nilai batas.</li>
      <li>Urutkan batas dari yang paling ketat supaya rentangnya tidak tumpang tindih.</li>
      <li>Pakai kurung kurawal walaupun isi blok hanya satu baris.</li></ul>`,
    kontrol: [{ id: 'nilai', label: 'nilai', min: 0, max: 100, nilai: 70 }],
    kode: ({ nilai }) => [
      `int nilai = ${nilai};`, 'if (nilai >= 80) {', '    printf("A");', '} else if (nilai >= 70) {', '    printf("B");',
      '} else if (nilai >= 60) {', '    printf("C");', '} else {', '    printf("Perlu perbaikan");', '}'],
    telusur({ nilai }) {
      const c = catat(); const v = { nilai };
      c.langkah(1, 'mulai', v, `Variabel nilai berisi ${nilai}.`);
      for (const [batas, huruf, baris] of [[80, 'A', 2], [70, 'B', 4], [60, 'C', 6]]) {
        const benar = nilai >= batas;
        c.langkah(baris, `k${batas}`, v, `${nilai} >= ${batas} bernilai ${benar ? 'benar' : 'salah'}.`);
        if (benar) { c.langkah(baris + 1, huruf, v, `Cetak ${huruf}. Kondisi lain dilewati.`, huruf); return c.daftar; }
      }
      c.langkah(9, 'lain', v, 'Semua kondisi salah, jadi blok else dijalankan.', 'Perlu perbaikan');
      return c.daftar;
    },
    petunjuk: ({ nilai }) => [80, 70, 60].includes(nilai)
      ? 'Nilai ini tepat di batas. Apakah >= menerima nilai yang sama dengan batasnya?'
      : 'Periksa kondisi dari atas. Kondisi mana yang pertama kali benar?',
    diagram: { w: 400, h: 400,
      simpul: [simpul('mulai', 'ujung', 105, 25, 'Mulai', 90),
        simpul('k80', 'kondisi', 105, 95, 'nilai >= 80', 160), simpul('A', 'proses', 300, 95, 'Cetak A'),
        simpul('k70', 'kondisi', 105, 175, 'nilai >= 70', 160), simpul('B', 'proses', 300, 175, 'Cetak B'),
        simpul('k60', 'kondisi', 105, 255, 'nilai >= 60', 160), simpul('C', 'proses', 300, 255, 'Cetak C'),
        simpul('lain', 'proses', 105, 325, 'Cetak Perlu perbaikan', 180), simpul('selesai', 'ujung', 105, 378, 'Selesai', 90)],
      garis: [garis([[105, 41], [105, 67]]),
        ...[95, 175, 255].flatMap((y) => [garis([[185, y], [235, y]], 'ya', 208, y - 6), garis([[365, y], [385, y], [385, 378], [150, 378]])]),
        garis([[105, 123], [105, 147]], 'tidak', 112, 139), garis([[105, 203], [105, 227]], 'tidak', 112, 219),
        garis([[105, 283], [105, 309]], 'tidak', 112, 300), garis([[105, 341], [105, 362]])] },
    latihan: ['Tampilkan "Lulus" jika nilai minimal 60.', 'Tambahkan syarat kehadiran minimal 75 dengan operator <code>&amp;&amp;</code>.', 'Kelompokkan bilangan menjadi positif, negatif, atau nol.'],
    uji: 'Uji nilai batas: 59, 60, 74, dan 75.',
  },
  {
    id: 'switch', bagian: 'Percabangan', nama: 'switch dan case',
    teks: `
      <p><code>switch</code> memilih satu aksi dari beberapa nilai tetap, misalnya nomor menu. Nilainya harus berupa bilangan bulat atau karakter.</p>
      <ul><li><code>case</code> menyatakan nilai yang dicocokkan.</li>
      <li><code>break</code> keluar dari switch. Tanpa break, program terus menjalankan case di bawahnya.</li>
      <li><code>default</code> menangani nilai yang tidak cocok dengan case mana pun.</li></ul>
      <p>Gunakan <code>if</code> untuk rentang nilai atau gabungan beberapa kondisi.</p>`,
    kontrol: [{ id: 'pilihan', label: 'pilihan', min: 0, max: 4, nilai: 1 }, { id: 'henti', label: 'Pakai break', jenis: 'cek', nilai: true }],
    kode: ({ pilihan, henti }) => [
      `int pilihan = ${pilihan};`, 'switch (pilihan) {',
      '    case 1:', `        printf("Tambah ");${henti ? ' break;' : ''}`,
      '    case 2:', `        printf("Kurang ");${henti ? ' break;' : ''}`,
      '    default:', '        printf("Tidak dikenal");', '}'],
    telusur({ pilihan, henti }) {
      const c = catat(); const v = { pilihan };
      c.langkah(1, 'mulai', v, `Variabel pilihan berisi ${pilihan}.`);
      c.langkah(2, 'switch', v, pilihan === 1 || pilihan === 2 ? `Nilai cocok dengan case ${pilihan}.` : 'Tidak ada case yang cocok, jadi masuk ke default.');
      let jalan = false;
      for (const [nilai, teks, baris] of [[1, 'Tambah ', 4], [2, 'Kurang ', 6]]) {
        if (pilihan === nilai) jalan = true;
        if (!jalan) continue;
        c.langkah(baris, `c${nilai}`, v, `Cetak ${teks.trim()}. ${henti ? 'break keluar dari switch.' : 'Tidak ada break, jadi lanjut ke bawah.'}`, teks);
        if (henti) return c.daftar;
      }
      c.langkah(8, 'def', v, 'Cetak Tidak dikenal.', 'Tidak dikenal');
      return c.daftar;
    },
    petunjuk: ({ henti, pilihan }) => !henti && (pilihan === 1 || pilihan === 2)
      ? 'Apa yang terjadi setelah perintah cetak jika tidak ada break?'
      : 'Cocokkan isi variabel pilihan dengan setiap case. Ke mana program pergi jika tidak ada yang cocok?',
    diagram: ({ henti }) => ({ w: 400, h: 330,
      simpul: [simpul('mulai', 'ujung', 95, 25, 'Mulai', 90), simpul('switch', 'kondisi', 95, 95, 'pilihan', 140),
        simpul('c1', 'proses', 285, 95, 'Cetak Tambah'), simpul('c2', 'proses', 285, 165, 'Cetak Kurang'),
        simpul('def', 'proses', 285, 235, 'Cetak Tidak dikenal', 150), simpul('selesai', 'ujung', 285, 305, 'Selesai', 90)],
      garis: [garis([[95, 41], [95, 67]]), garis([[165, 95], [220, 95]], '1', 188, 89),
        garis([[95, 123], [95, 165], [220, 165]], '2', 188, 159), garis([[95, 165], [95, 235], [210, 235]], 'lainnya', 150, 229),
        garis([[285, 251], [285, 289]]),
        ...(henti ? [garis([[350, 95], [385, 95], [385, 305], [330, 305]], 'break', 352, 88), garis([[350, 165], [385, 165], [385, 305], [330, 305]], 'break', 352, 158)]
          : [garis([[285, 111], [285, 149]]), garis([[285, 181], [285, 219]])])] }),
    latihan: ['Buat menu 1 sampai 3 untuk tambah, kurang, dan keluar.', 'Ubah nama hari dari nomor 1 sampai 7.', 'Gabungkan dua case yang menjalankan aksi yang sama.'],
    uji: 'Uji juga angka 0 dan angka di luar menu supaya cabang default terlihat.',
  },
  {
    id: 'for', bagian: 'Perulangan', nama: 'for',
    teks: `
      <p><code>for</code> cocok jika jumlah putaran sudah diketahui. Bagiannya ada tiga, yaitu nilai awal, kondisi, dan perubahan pencacah.</p>
      <ul><li>Nilai awal dijalankan satu kali.</li>
      <li>Kondisi diperiksa sebelum setiap putaran.</li>
      <li>Pencacah berubah setelah isi perulangan selesai.</li></ul>
      <p>Jika kondisi tidak pernah menjadi salah, perulangan tidak akan berhenti.</p>`,
    kontrol: [{ id: 'n', label: 'n', min: 0, max: 8, nilai: 4 }],
    kode: ({ n }) => [`int n = ${n};`, 'int total = 0;', 'for (int i = 1; i <= n; i++) {', '    total += i;', '}', 'printf("Jumlah = %d", total);'],
    telusur({ n }) {
      const c = catat(); const v = { n, total: 0 };
      c.langkah(2, 'mulai', v, 'Variabel total diawali 0.');
      v.i = 1;
      c.langkah(3, 'awal', v, 'Pencacah i diawali 1.');
      for (;;) {
        const benar = v.i <= n;
        c.langkah(3, 'kondisi', v, `${v.i} <= ${n} bernilai ${benar ? 'benar, jadi isi perulangan dijalankan' : 'salah, jadi perulangan berhenti'}.`);
        if (!benar) break;
        v.total += v.i;
        c.langkah(4, 'isi', v, `total bertambah ${v.i} menjadi ${v.total}.`);
        v.i += 1;
        c.langkah(3, 'ubah', v, `i naik menjadi ${v.i}.`);
      }
      delete v.i;
      c.langkah(6, 'cetak', v, 'Cetak hasil akhir.', `Jumlah = ${v.total}`);
      return c.daftar;
    },
    petunjuk: () => 'Tulis nilai i dan total pada setiap putaran. Apakah putaran terakhir ikut dihitung?',
    diagram: { w: 400, h: 400,
      simpul: [simpul('mulai', 'ujung', 170, 25, 'Mulai, total = 0', 150), simpul('awal', 'proses', 170, 85, 'i = 1'),
        simpul('kondisi', 'kondisi', 170, 155, 'i <= n', 130), simpul('isi', 'proses', 170, 235, 'total += i'),
        simpul('ubah', 'proses', 170, 295, 'i++'), simpul('cetak', 'proses', 320, 235, 'Cetak total', 120), simpul('selesai', 'ujung', 320, 295, 'Selesai', 90)],
      garis: [garis([[170, 41], [170, 69]]), garis([[170, 101], [170, 127]]), garis([[170, 183], [170, 219]], 'ya', 177, 205),
        garis([[170, 251], [170, 279]]), garis([[170, 311], [170, 340], [60, 340], [60, 155], [105, 155]]),
        garis([[235, 155], [320, 155], [320, 219]], 'tidak', 255, 149), garis([[320, 251], [320, 279]])] },
    latihan: ['Tampilkan bilangan 1 sampai n.', 'Hitung faktorial n dengan variabel hasil yang diawali 1.', 'Tampilkan tabel perkalian dengan dua perulangan bersarang.'],
    uji: 'Uji n = 0 dan n = 1 sebelum mencoba angka yang lebih besar.',
  },
  {
    id: 'while', bagian: 'Perulangan', nama: 'while dan do-while',
    teks: `
      <p><code>while</code> memeriksa kondisi sebelum isi perulangan, jadi isinya bisa saja tidak pernah dijalankan. <code>do-while</code> memeriksa kondisi setelahnya, jadi isinya pasti berjalan minimal satu kali.</p>
      <ul><li>Variabel pada kondisi harus berubah di dalam perulangan.</li>
      <li>Pada do-while, ada titik koma setelah <code>while (kondisi)</code>.</li>
      <li><code>do-while</code> cocok untuk menu yang harus tampil dulu sebelum bertanya lagi.</li></ul>`,
    kontrol: [{ id: 'angka', label: 'angka awal', min: 1, max: 8, nilai: 3 }, { id: 'dulu', label: 'Pakai do-while', jenis: 'cek', nilai: false }],
    kode: ({ angka, dulu }) => dulu
      ? [`int angka = ${angka};`, 'do {', '    printf("%d ", angka);', '    angka++;', '} while (angka <= 5);']
      : [`int angka = ${angka};`, 'while (angka <= 5) {', '    printf("%d ", angka);', '    angka++;', '}'],
    telusur({ angka, dulu }) {
      const c = catat(); const v = { angka };
      const barisKondisi = dulu ? 5 : 2;
      c.langkah(1, 'mulai', v, `Variabel angka berisi ${angka}.`);
      const periksa = () => {
        const benar = v.angka <= 5;
        c.langkah(barisKondisi, 'kondisi', v, `${v.angka} <= 5 bernilai ${benar ? 'benar, jadi isi dijalankan' : 'salah, jadi perulangan berhenti'}.`);
        return benar;
      };
      const isi = () => {
        c.langkah(3, 'cetak', v, `Cetak ${v.angka}.`, `${v.angka} `);
        v.angka += 1;
        c.langkah(4, 'ubah', v, `angka naik menjadi ${v.angka}.`);
      };
      if (dulu) do isi(); while (periksa());
      else while (periksa()) isi();
      return c.daftar;
    },
    petunjuk: ({ angka, dulu }) => angka > 5
      ? (dulu ? 'Kapan do-while memeriksa kondisinya, sebelum atau setelah isi dijalankan?' : 'Apakah isi while dijalankan jika kondisinya sudah salah sejak awal?')
      : 'Catat nilai angka pada setiap putaran. Apakah 5 ikut dicetak?',
    diagram: ({ dulu }) => (dulu ? { w: 400, h: 330,
      simpul: [simpul('mulai', 'ujung', 170, 25, 'Mulai', 90), simpul('cetak', 'proses', 170, 95, 'Cetak angka'), simpul('ubah', 'proses', 170, 160, 'angka++'),
        simpul('kondisi', 'kondisi', 170, 235, 'angka <= 5', 150), simpul('selesai', 'ujung', 170, 305, 'Selesai', 90)],
      garis: [garis([[170, 41], [170, 79]]), garis([[170, 111], [170, 144]]), garis([[170, 176], [170, 207]]),
        garis([[95, 235], [45, 235], [45, 95], [105, 95]], 'ya', 68, 229), garis([[170, 263], [170, 289]], 'tidak', 177, 281)] }
      : { w: 400, h: 330,
        simpul: [simpul('mulai', 'ujung', 170, 25, 'Mulai', 90), simpul('kondisi', 'kondisi', 170, 95, 'angka <= 5', 150), simpul('cetak', 'proses', 170, 175, 'Cetak angka'),
          simpul('ubah', 'proses', 170, 235, 'angka++'), simpul('selesai', 'ujung', 330, 175, 'Selesai', 90)],
        garis: [garis([[170, 41], [170, 67]]), garis([[170, 123], [170, 159]], 'ya', 177, 145), garis([[170, 191], [170, 219]]),
          garis([[170, 251], [170, 285], [45, 285], [45, 95], [95, 95]]), garis([[245, 95], [330, 95], [330, 159]], 'tidak', 262, 89)] }),
    latihan: ['Cetak bilangan dari 10 turun sampai 1.', 'Baca nilai berulang sampai pengguna memasukkan -1.', 'Buat menu yang tampil lagi sampai pengguna memilih 0.'],
    uji: 'Uji keadaan ketika kondisi sudah salah sejak awal.',
  },
];

export const programC = (topik, v) =>
  `#include <stdio.h>\n\nint main(void) {\n${topik.kode(v).map((b) => `    ${b}`).join('\n')}\n    return 0;\n}\n`;
