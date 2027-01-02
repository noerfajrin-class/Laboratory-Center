// Isi animasi 3D untuk materi algoritma. Tampilannya diatur di pemutar.js.
//
// Satu adegan: { judul, kode: [baris program], garis: [...], benda: { id: {...} }, langkah: [...] }
// Benda  : j bentuk (kotak, bola, belah, gelas, teks, panah), p posisi, u ukuran, w warna, t tulisan,
//          n nama di bawah benda (na: di atas), v 1 tampil / 0 sembunyi, r putaran,
//          kilat 1 muncul dan hilang seketika.
//          Panah memakai a (pangkal) dan b (ujung).
// Langkah: { k: keterangan, b: nomor baris kode (boleh [4, 5, 6]), f: [perubahan, ...] }. Tiap perubahan dijalankan berurutan.
// Nama warna (w) diterjemahkan ke css/warna.css oleh pemutar.js.
//
// Untuk memasang animasi di materi, tulis <div class="animasi" data-adegan="nama"></div>.

const kotak = (p, t = '', lain = {}) => ({ j: 'kotak', p: [p[0], p[1], p[2] || 0], u: [1.5, 1, 0.8], w: 'muda', t: String(t), v: 1, ...lain });
const panah = (a, b, lain = {}) => ({ j: 'panah', a: [...a, 0].slice(0, 3), b: [...b, 0].slice(0, 3), w: 'gelap', v: 1, ...lain });
const layar = (p, u = [3.4, 1, 0.4]) => kotak(p, '', { u, w: 'gelap', n: 'Layar' });
const peta = (n, f) => Object.assign({}, ...Array.from({ length: n }, (_, i) => f(i)));

// Keadaan semua benda setelah tiap perubahan. Dipakai pemutar dan tests/adegan.mjs.
export function hitungKeadaan(a) {
  let s = Object.fromEntries(Object.entries(a.benda).map(([id, b]) => [id, { v: 1, w: 'muda', t: '', r: 0, isi: 0, ...b }]));
  return a.langkah.map((l) => ({
    k: l.k,
    b: l.b,
    fase: (l.f?.length ? l.f : [{}]).map((ubah) => {
      s = { ...s };
      for (const [id, x] of Object.entries(ubah)) {
        if (!s[id]) throw new Error(`Benda ${id} tidak ada di adegan ${a.judul}`);
        s[id] = { ...s[id], lewat: undefined, ...x };
      }
      for (const id of Object.keys(s)) if (!ubah[id] && s[id].lewat) s[id] = { ...s[id], lewat: undefined };
      return s;
    }),
  }));
}

// ---------- Diagram alir 3D: bola berjalan dari simpul ke simpul ----------

const UKURAN = { ujung: [2.6, 0.75, 0.5], proses: [3.4, 0.8, 0.5], kondisi: [3.6, 1.5, 0.5] };

function alir({ judul, kode, simpul, sisi, benda = {}, rute }) {
  const s = {};
  for (const [id, [j, x, y, t, lebar]] of Object.entries(simpul)) {
    const u = [...UKURAN[j]];
    if (lebar) u[0] = lebar;
    s[id] = { j: j === 'kondisi' ? 'belah' : 'kotak', p: [x, y, 0], u, w: j === 'ujung' ? 'kedua' : 'muda', t, v: 1 };
  }
  const tepi = (b, [x, y]) => {
    const dx = x - b.p[0];
    const dy = y - b.p[1];
    return Math.abs(dx) > Math.abs(dy) ? [b.p[0] + Math.sign(dx) * b.u[0] / 2, b.p[1]] : [b.p[0], b.p[1] + Math.sign(dy) * b.u[1] / 2];
  };
  const jalur = {};
  const garis = Object.entries(sisi).map(([k, [label, ...belok]]) => {
    const [dari, ke] = k.split('>');
    const A = s[dari];
    const B = s[ke];
    const titik = [tepi(A, belok[0] || B.p), ...belok, tepi(B, belok.at(-1) || A.p)];
    jalur[k] = titik;
    const [p, q] = titik;
    const datar = p[1] === q[1];
    return { titik, label, di: datar ? [p[0] + Math.sign(q[0] - p[0]) * 0.55, p[1] + 0.32] : [p[0] + 0.6, p[1] - 0.3] };
  });
  const singgah = (id) => [s[id].p[0] - s[id].u[0] / 2, s[id].p[1], 0.5];
  let lalu = null;
  const langkah = rute.map(([id, k, b, ubah = {}]) => {
    const f = { [id]: { w: 'sorot' } };
    if (lalu && lalu !== id) f[lalu] = { w: s[lalu].w };
    const lewat = jalur[`${lalu}>${id}`];
    if (lalu && lalu !== id && !lewat && id !== rute[0][0]) throw new Error(`${judul}: tidak ada garis ${lalu}>${id}`);
    f.bola = { p: singgah(id), lewat: lewat?.map(([x, y]) => [x, y, 0.5]) };
    lalu = id;
    return { k, b, f: Object.keys(ubah).length ? [f, ubah] : [f] };
  });
  return { judul, kode, garis, benda: { ...s, ...benda, bola: { j: 'bola', p: singgah(rute[0][0]), u: [0.5, 0.5, 0.5], w: 'bola', v: 1 } }, langkah };
}

// ---------- Bab 1 ----------

const gelas = (x, n, cair, isi) => ({ j: 'gelas', p: [x, 0, 0], u: [1.7, 2, 1.7], w: cair, isi, v: 1, n });
// Menuang dari satu gelas ke gelas lain, lalu mengembalikan gelasnya ke tempat semula.
function tuang(dari, xDari, ke, xKe, warna) {
  const arah = Math.sign(xKe - xDari);
  const atas = [xKe - arah * 0.95, 2.75, 0];
  return [
    { [dari]: { p: [xDari, 2.75, 0] } },
    { [dari]: { p: atas } },
    { [dari]: { r: -arah * 0.8 }, [ke]: { w: warna }, pancuran: { p: [xKe, 0.5, 0], w: warna } },
    { [dari]: { isi: 0, r: -arah * 1.75 }, [ke]: { isi: 0.75 }, pancuran: { p: [xKe, 0.5, 0], v: 1, w: warna } },
    { [dari]: { r: 0 }, pancuran: { v: 0 } },
    { [dari]: { p: [xDari, 2.75, 0] } },
    { [dari]: { p: [xDari, 0, 0] } },
  ];
}
const pancuran = (w) => ({ j: 'kotak', p: [0, 0.5, 0], u: [0.16, 2.6, 0.16], w, v: 0, kilat: 1 });

const tukarGelas = {
  judul: 'Menukar isi dua gelas',
  benda: { a: gelas(-3.4, 'Gelas A', 'susu', 0.75), b: gelas(0, 'Gelas B', 'teh', 0.75), c: gelas(3.4, 'Gelas C', 'teh', 0), pancuran: pancuran('teh') },
  langkah: [
    { k: 'Gelas A berisi susu, gelas B berisi teh, dan gelas C kosong. Isi gelas A dan B akan ditukar.' },
    { k: 'Langkah 1: tuang teh dari gelas B ke gelas C. Sekarang gelas B kosong.', f: tuang('b', 0, 'c', 3.4, 'teh') },
    { k: 'Langkah 2: tuang susu dari gelas A ke gelas B. Sekarang gelas A kosong.', f: tuang('a', -3.4, 'b', 0, 'susu') },
    { k: 'Langkah 3: tuang teh dari gelas C ke gelas A.', f: tuang('c', 3.4, 'a', -3.4, 'teh') },
    { k: 'Selesai. Gelas A berisi teh dan gelas B berisi susu. Tanpa gelas C, kedua minuman akan tercampur.' },
  ],
};

const buatKopi = {
  judul: 'Input, proses, dan output saat membuat kopi',
  benda: {
    kopi: kotak([-5, 2], 'Kopi 10 g', { u: [2.2, 0.8, 0.8], w: 'kopi' }),
    gula: kotak([-5, 0.8], 'Gula 15 g', { u: [2.2, 0.8, 0.8], w: 'putih' }),
    air: kotak([-5, -0.4], 'Air 200 mL', { u: [2.2, 0.8, 0.8], w: 'air' }),
    cangkir: gelas(0, 'Gelas', 'kopi', 0),
    sendok: { j: 'kotak', p: [0.3, 1.3, 0], u: [0.14, 2.4, 0.14], w: 'gelap', v: 0 },
    hasil: { j: 'teks', p: [5, 1.5, 0], u: [2.6, 0.5, 0.1], t: 'Kopi siap', v: 0 },
    l1: { j: 'teks', p: [-5, 3.3, 0], u: [2.4, 0.6, 0.1], t: 'INPUT' },
    l2: { j: 'teks', p: [0, 3.3, 0], u: [2.4, 0.6, 0.1], t: 'PROSES' },
    l3: { j: 'teks', p: [5, 3.3, 0], u: [2.4, 0.6, 0.1], t: 'OUTPUT' },
  },
  langkah: [
    { k: 'Input adalah bahan yang disiapkan: kopi, gula, dan air.' },
    { k: 'Proses dimulai. Air dipanaskan hingga 90°C.', f: [{ air: { w: 'sorot', t: 'Air 90°C' } }] },
    { k: 'Masukkan kopi ke dalam gelas.', f: [{ kopi: { p: [0, 2.2, 0] } }, { kopi: { p: [0, 0, 0], v: 0 }, cangkir: { isi: 0.12 } }] },
    { k: 'Masukkan gula ke dalam gelas.', f: [{ gula: { p: [0, 2.2, 0] } }, { gula: { p: [0, 0, 0], v: 0 }, cangkir: { isi: 0.2 } }] },
    { k: 'Tuangkan air panas ke dalam gelas.', f: [{ air: { p: [0, 2.2, 0] } }, { air: { p: [0, 0, 0], v: 0 }, cangkir: { isi: 0.8 } }] },
    { k: 'Aduk selama 30 detik, lalu diamkan 2 menit.', f: [{ sendok: { v: 1, p: [0.3, 1, 0] } }, { sendok: { p: [-0.3, 1, 0] } }, { sendok: { p: [0.3, 1, 0] } }, { sendok: { p: [-0.3, 1, 0] } }, { sendok: { v: 0, p: [0.3, 1.3, 0] } }] },
    { k: 'Output adalah hasil akhirnya: kopi siap disajikan.', f: [{ cangkir: { p: [5, 0, 0], n: '' }, hasil: { v: 1 } }] },
  ],
};

// ---------- Bab 2 ----------

const urutan = alir({
  judul: 'Sequence: langkah dijalankan berurutan',
  simpul: { mulai: ['ujung', 0, 3.6, 'Mulai'], p: ['proses', 0, 2.2, 'Input p'], l: ['proses', 0, 0.8, 'Input l'], luas: ['proses', 0, -0.6, 'luas = p * l'], tampil: ['proses', 0, -2, 'Tampilkan luas'], selesai: ['ujung', 0, -3.4, 'Selesai'] },
  sisi: { 'mulai>p': [''], 'p>l': [''], 'l>luas': [''], 'luas>tampil': [''], 'tampil>selesai': [''] },
  benda: { vp: kotak([4, 2.2], '?', { n: 'p' }), vl: kotak([6, 2.2], '?', { n: 'l' }), vluas: kotak([5, -0.2], '?', { n: 'luas' }), layar: layar([5, -2.6]) },
  rute: [
    ['mulai', 'Program berjalan dari atas ke bawah, satu langkah setiap kali.'],
    ['p', 'Panjang dimasukkan. Variabel p berisi 5.', 0, { vp: { t: '5', w: 'sorot' } }],
    ['l', 'Lebar dimasukkan. Variabel l berisi 4.', 0, { vl: { t: '4', w: 'sorot' }, vp: { w: 'muda' } }],
    ['luas', 'Luas dihitung: 5 × 4 = 20.', 0, { vluas: { t: '20', w: 'sorot' }, vl: { w: 'muda' } }],
    ['tampil', 'Nilai luas ditampilkan di layar.', 0, { layar: { t: '20' }, vluas: { w: 'muda' } }],
    ['selesai', 'Selesai. Semua langkah dijalankan tepat satu kali.'],
  ],
});

const percabangan = alir({
  judul: 'Selection: hanya satu jalur yang dipilih',
  simpul: { mulai: ['ujung', 0, 3.6, 'Mulai'], n: ['proses', 0, 2.2, 'Input n'], cek: ['kondisi', 0, 0.3, 'n >= 60'], ya: ['proses', -3.4, -1.7, 'Lulus', 2.8], tidak: ['proses', 3.4, -1.7, 'Tidak lulus', 2.8], selesai: ['ujung', 0, -3.3, 'Selesai'] },
  sisi: { 'mulai>n': [''], 'n>cek': [''], 'cek>ya': ['ya', [-3.4, 0.3]], 'cek>tidak': ['tidak', [3.4, 0.3]], 'ya>selesai': ['', [-3.4, -3.3]], 'tidak>selesai': ['', [3.4, -3.3]] },
  benda: { vn: kotak([6, 2.6], '?', { n: 'n' }), layar: layar([7.4, -3.3]) },
  rute: [
    ['mulai', 'Percobaan pertama dengan nilai 75.'],
    ['n', 'Variabel n berisi 75.', 0, { vn: { t: '75', w: 'sorot' } }],
    ['cek', 'Apakah 75 >= 60? Ya.'],
    ['ya', 'Bola masuk ke jalur ya. Jalur tidak dilewati.', 0, { layar: { t: 'Lulus' } }],
    ['selesai', 'Selesai dengan hasil Lulus.'],
    ['mulai', 'Percobaan kedua dengan nilai 45.', 0, { layar: { t: '' }, vn: { t: '?', w: 'muda' } }],
    ['n', 'Variabel n berisi 45.', 0, { vn: { t: '45', w: 'sorot' } }],
    ['cek', 'Apakah 45 >= 60? Tidak.'],
    ['tidak', 'Sekarang bola masuk ke jalur tidak.', 0, { layar: { t: 'Tidak lulus' } }],
    ['selesai', 'Selesai. Program yang sama memberi hasil berbeda karena kondisinya berbeda.'],
  ],
});

// Perulangan dengan pencacah: dipakai untuk repetition (Bab 2), for, while, dan do while (Bab 5).
function ruteUlang({ n, teks, akhir, baris = {} }) {
  const r = [['awal', `Pencacah i diawali 1.`, baris.awal, { vi: { t: '1', w: 'sorot' } }]];
  let keluar = '';
  for (let i = 1; ; i += 1) {
    const benar = i <= n;
    r.push(['cek', `Apakah ${i} <= ${n}? ${benar ? 'Ya, isi perulangan dijalankan.' : 'Tidak, perulangan berhenti.'}`, baris.cek]);
    if (!benar) break;
    keluar += `${i} `;
    r.push(['isi', `${teks} ${i}.`, baris.isi, { layar: { t: keluar.trim() }, vi: { w: 'muda' } }]);
    r.push(['ubah', `i bertambah 1 menjadi ${i + 1}.`, baris.ubah, { vi: { t: String(i + 1), w: 'sorot' } }]);
  }
  r.push(['selesai', akhir, baris.selesai]);
  return r;
}
const simpulUlang = (tulisan) => ({
  simpul: { awal: ['proses', 0, 3.4, 'i = 1'], cek: ['kondisi', 0, 1.5, tulisan], isi: ['proses', 0, -0.5, 'Tampilkan i'], ubah: ['proses', 0, -1.9, 'i = i + 1'], selesai: ['ujung', 4.2, -3.2, 'Selesai'] },
  sisi: { 'awal>cek': [''], 'cek>isi': ['ya'], 'isi>ubah': [''], 'ubah>cek': ['', [0, -3], [-3, -3], [-3, 1.5]], 'cek>selesai': ['tidak', [4.2, 1.5]] },
  benda: { vi: kotak([7, 2.6], '?', { n: 'i' }), layar: layar([7.2, 0]) },
});

const perulangan = alir({
  judul: 'Repetition: langkah yang sama diulang',
  ...simpulUlang('i <= 5'),
  rute: ruteUlang({ n: 5, teks: 'Layar menampilkan', akhir: 'Selesai. Isi perulangan dijalankan lima kali.' }),
});

// ---------- Bab 3 ----------

const variabel = {
  judul: 'Variabel sebagai kotak penyimpan nilai',
  kode: ['int A, B, T;', 'scanf("%d", &A);', 'scanf("%d", &B);', 'T = A + B;', 'printf("%d", T);'],
  benda: {
    ketik: kotak([-5, 2.4], '', { u: [1.6, 0.9, 0.8], w: 'putih', n: 'Keyboard' }),
    A: kotak([-2, 0], '?', { n: 'A', v: 0 }), B: kotak([0.4, 0], '?', { n: 'B', v: 0 }), T: kotak([2.8, 0], '?', { n: 'T', v: 0 }),
    x: kotak([-5, 2.4, 0.6], '', { u: [0.9, 0.7, 0.5], w: 'sorot', v: 0 }), y: kotak([-5, 2.4, 0.6], '', { u: [0.9, 0.7, 0.5], w: 'sorot', v: 0 }),
    layar: layar([5.4, 2.4], [2.4, 1, 0.4]),
  },
  langkah: [
    { k: 'Komputer menyiapkan tiga kotak di memori dengan nama A, B, dan T. Isinya belum ditentukan.', b: 1, f: [{ A: { v: 1 }, B: { v: 1 }, T: { v: 1 } }] },
    { k: 'Pengguna mengetik 5. Nilainya masuk ke kotak A.', b: 2, f: [{ x: { v: 1, t: '5' } }, { x: { p: [-2, 1.6, 0.6] } }, { x: { p: [-2, 0, 0.2], v: 0 }, A: { t: '5' } }] },
    { k: 'Pengguna mengetik 7. Nilainya masuk ke kotak B.', b: 3, f: [{ x: { v: 1, t: '7', p: [-5, 2.4, 0.6] } }, { x: { p: [0.4, 1.6, 0.6] } }, { x: { p: [0.4, 0, 0.2], v: 0 }, B: { t: '7' } }] },
    { k: 'Salinan isi A dan B dijumlahkan, lalu hasilnya disimpan di T. Isi A dan B tidak berubah.', b: 4, f: [{ x: { v: 1, t: '5', p: [-2, 1.4, 0.6] }, y: { v: 1, t: '7', p: [0.4, 1.4, 0.6] } }, { x: { p: [2.3, 1.6, 0.6] }, y: { p: [3.3, 1.6, 0.6] } }, { x: { p: [2.8, 0, 0.2], v: 0 }, y: { p: [2.8, 0, 0.2], v: 0 }, T: { t: '12', w: 'sorot' } }] },
    { k: 'printf() menampilkan isi T di layar.', b: 5, f: [{ x: { v: 1, t: '12', p: [2.8, 1.4, 0.6] } }, { x: { p: [5.4, 2.4, 0.4], v: 0 }, layar: { t: '12' } }] },
  ],
};

const DATA = [['char', 1, "'A'"], ['int', 4, '25'], ['float', 4, '3.14'], ['double', 8, '3.141592']];
const tipeData = {
  judul: 'Ukuran tipe data di memori',
  benda: {
    ...Object.assign({}, ...DATA.map(([n, byte, t], r) => ({
      [`n${n}`]: { j: 'teks', p: [-5.6, 2.4 - r * 1.5, 0], u: [1.8, 0.55, 0.1], t: n },
      ...peta(byte, (i) => ({ [`${n}${i}`]: kotak([-3.9 + i * 0.95, 2.4 - r * 1.5], '', { u: [0.85, 0.85, 0.8], v: 0, w: 'utama' }) })),
      [`t${n}`]: { j: 'teks', p: [-3.9 + byte * 0.95 + 0.7, 2.4 - r * 1.5, 0], u: [2, 0.5, 0.1], t, v: 0 },
    }))),
  },
  langkah: [
    { k: 'Setiap tipe data memakai jumlah byte yang berbeda. Satu kubus mewakili 1 byte. Ukuran ini berlaku pada compiler modern.' },
    ...DATA.map(([n, byte]) => ({
      k: { char: 'char memakai 1 byte, cukup untuk satu karakter.', int: 'int memakai 4 byte, untuk bilangan bulat.', float: 'float juga 4 byte, tetapi untuk bilangan pecahan.', double: 'double memakai 8 byte, jadi angka di belakang koma lebih teliti daripada float.' }[n],
      f: [{ ...peta(byte, (i) => ({ [`${n}${i}`]: { v: 1 } })), [`t${n}`]: { v: 1 } }],
    })),
  ],
};

const sisaBagi = {
  judul: 'Arti 14 / 4 dan 14 % 4',
  kode: ['int a = 14, d = 4;', 'printf("%d", a / d);', 'printf("%d", a % d);'],
  benda: {
    ...peta(14, (i) => ({ [`b${i}`]: { j: 'bola', p: [-4.55 + (i % 14) * 0.7, 2.6, 0], u: [0.6, 0.6, 0.6], w: 'utama', v: 1 } })),
    ...peta(3, (i) => ({ [`w${i}`]: kotak([-3.6 + i * 2.4, -0.6], '', { u: [1.9, 0.25, 1.4], w: 'gelap', n: `Kelompok ${i + 1}` }) })),
    sisa: kotak([3.9, -0.6], '', { u: [1.9, 0.25, 1.4], w: 'sorot', n: 'Sisa' }),
    layar: layar([0, -3.2], [4.4, 0.9, 0.4]),
  },
  langkah: [
    { k: 'Ada 14 bola yang akan dibagi ke dalam kelompok berisi 4.', b: 1 },
    ...[0, 1, 2].map((g) => ({ k: `Kelompok ${g + 1} terisi 4 bola. Sisa ${14 - 4 * (g + 1)} bola.`, b: 1, f: [peta(4, (i) => ({ [`b${g * 4 + i}`]: { p: [-3.95 + g * 2.4 + (i % 2) * 0.7, -0.15 + Math.floor(i / 2) * 0.62, 0] } }))] })),
    { k: 'Terbentuk 3 kelompok penuh, jadi 14 / 4 pada bilangan bulat adalah 3.', b: 2, f: [{ layar: { t: '3' } }] },
    { k: 'Dua bola tidak cukup untuk satu kelompok. Itulah sisa bagi, jadi 14 % 4 adalah 2.', b: 3, f: [{ b12: { p: [3.55, -0.15, 0], w: 'bola' }, b13: { p: [4.25, -0.15, 0], w: 'bola' } }, { layar: { t: '2' } }] },
  ],
};

// ---------- Bab 4 ----------

const ifElse = alir({
  judul: 'if dan else',
  kode: ['scanf("%d", &nilai);', 'if (nilai < 70) {', '    printf("Nilai Anda Jelek");', '} else {', '    printf("Nilai Anda Bagus");', '}'],
  simpul: { baca: ['proses', 0, 3, 'Input nilai'], cek: ['kondisi', 0, 1.1, 'nilai < 70', 4], jelek: ['proses', -3.3, -0.9, 'Jelek', 2.6], bagus: ['proses', 3.3, -0.9, 'Bagus', 2.6], selesai: ['ujung', 0, -2.5, 'Selesai'] },
  sisi: { 'baca>cek': [''], 'cek>jelek': ['benar', [-3.3, 1.1]], 'cek>bagus': ['salah', [3.3, 1.1]], 'jelek>selesai': ['', [-3.3, -2.5]], 'bagus>selesai': ['', [3.3, -2.5]] },
  benda: { v: kotak([3.9, 3.1], '?', { n: 'nilai' }), layar: layar([0, -4.1], [5, 0.9, 0.4]) },
  rute: [
    ['baca', 'Pengguna memasukkan nilai 50.', 1, { v: { t: '50', w: 'sorot' } }],
    ['cek', 'Apakah 50 < 70? Benar.', 2],
    ['jelek', 'Blok if dijalankan dan blok else dilewati.', 3, { layar: { t: 'Nilai Anda Jelek' } }],
    ['selesai', 'Program lanjut ke bawah.', 6],
    ['baca', 'Dijalankan lagi dengan nilai 85.', 1, { v: { t: '85' }, layar: { t: '' } }],
    ['cek', 'Apakah 85 < 70? Salah.', 2],
    ['bagus', 'Blok if dilewati dan blok else dijalankan.', 5, { layar: { t: 'Nilai Anda Bagus' } }],
    ['selesai', 'Selesai.', 6],
    ['baca', 'Bagaimana jika nilainya tepat 70?', 1, { v: { t: '70' }, layar: { t: '' } }],
    ['cek', 'Apakah 70 < 70? Salah, karena 70 tidak lebih kecil dari 70.', 2],
    ['bagus', 'Jadi blok else yang dijalankan. Nilai batas seperti ini perlu selalu diuji.', 5, { layar: { t: 'Nilai Anda Bagus' } }],
    ['selesai', 'Selesai.', 6],
  ],
});

const pilihSwitch = alir({
  judul: 'switch case',
  kode: ['switch (a) {', '    case 1: printf("angka 1"); break;', '    case 2: printf("angka 2"); break;', '    case 3: printf("angka 3"); break;', '    default: printf("selain 1, 2, 3");', '}'],
  simpul: { s: ['kondisi', -3.2, 2.7, 'a', 2.4], c1: ['proses', 1, 2.7, 'case 1'], c2: ['proses', 1, 1.2, 'case 2'], c3: ['proses', 1, -0.3, 'case 3'], d: ['proses', 1, -1.8, 'default'], selesai: ['ujung', 1, -3.5, 'Selesai'] },
  sisi: { 's>c1': ['1'], 's>c2': ['', [-3.2, 1.2]], 's>c3': ['', [-3.2, -0.3]], 's>d': ['', [-3.2, -1.8]], 'c1>selesai': ['break', [3.9, 2.7], [3.9, -3.5]], 'c2>selesai': ['break', [3.9, 1.2], [3.9, -3.5]], 'c3>selesai': ['break', [3.9, -0.3], [3.9, -3.5]], 'd>selesai': [''] },
  benda: { va: kotak([-5.8, 2.7], '?', { n: 'a' }), layar: layar([-4, -3.4], [4.2, 0.9, 0.4]) },
  rute: [
    ['s', 'Nilai a adalah 2. switch mencari case yang cocok.', 1, { va: { t: '2', w: 'sorot' } }],
    ['c2', 'case 2 cocok, jadi program langsung masuk ke sana.', 3, { layar: { t: 'angka 2' } }],
    ['selesai', 'break membuat program keluar dari switch. case 3 dan default tidak dijalankan.', 6],
    ['s', 'Sekarang nilai a adalah 9.', 1, { va: { t: '9' }, layar: { t: '' } }],
    ['d', 'Tidak ada case yang cocok, jadi default dijalankan.', 5, { layar: { t: 'selain 1, 2, 3' } }],
    ['selesai', 'Selesai.', 6],
  ],
});

// ---------- Bab 5 ----------

const ulangFor = alir({
  judul: 'Perulangan for',
  kode: ['for (i = 1; i <= 4; i++) {', '    printf("%d ", i);', '}'],
  ...simpulUlang('i <= 4'),
  rute: ruteUlang({ n: 4, teks: 'Layar menampilkan', akhir: 'Selesai. Nilai awal dijalankan sekali, sedangkan kondisi diperiksa lima kali.', baris: { awal: 1, cek: 1, isi: 2, ubah: 1, selesai: 3 } }),
});

const ulangWhile = alir({
  judul: 'Perulangan while',
  kode: ['i = 1;', 'while (i <= 3) {', '    printf("%d ", i);', '    i++;', '}'],
  ...simpulUlang('i <= 3'),
  rute: ruteUlang({ n: 3, teks: 'Layar menampilkan', akhir: 'Selesai. Jika i++ lupa ditulis, i tetap 1 dan perulangan tidak pernah berhenti.', baris: { awal: 1, cek: 2, isi: 3, ubah: 4, selesai: 5 } }),
});

const ulangDoWhile = alir({
  judul: 'do while menjalankan isi minimal satu kali',
  kode: ['i = 6;', 'do {', '    printf("%d ", i);', '    i++;', '} while (i <= 5);'],
  simpul: { awal: ['proses', 0, 3.2, 'i = 6'], isi: ['proses', 0, 1.7, 'Tampilkan i'], ubah: ['proses', 0, 0.3, 'i = i + 1'], cek: ['kondisi', 0, -1.5, 'i <= 5'], selesai: ['ujung', 0, -3.3, 'Selesai'] },
  sisi: { 'awal>isi': [''], 'isi>ubah': [''], 'ubah>cek': [''], 'cek>isi': ['ya', [-3.2, -1.5], [-3.2, 1.7]], 'cek>selesai': ['tidak'] },
  benda: { vi: kotak([4.6, 2.2], '?', { n: 'i' }), layar: layar([4.8, -0.6]) },
  rute: [
    ['awal', 'Nilai awal i sengaja dibuat 6, padahal syaratnya i <= 5.', 1, { vi: { t: '6', w: 'sorot' } }],
    ['isi', 'Isi perulangan dijalankan dulu, tanpa memeriksa kondisi.', 3, { layar: { t: '6' } }],
    ['ubah', 'i bertambah menjadi 7.', 4, { vi: { t: '7' } }],
    ['cek', 'Kondisi baru diperiksa di akhir. Apakah 7 <= 5? Tidak.', 5],
    ['selesai', 'Perulangan berhenti setelah satu kali jalan. Dengan while, angka 6 tidak akan pernah tampil.', 5],
  ],
});

const masukan = [40, 50, 30, 20, 10];
const pakaiBreak = {
  judul: 'break menghentikan perulangan',
  kode: ['for (i = 1; i <= 10; i++) {', '    scanf("%d", &n);', '    t = t + n;', '    if (t > 100)', '        break;', '}', 'printf("%d", t);'],
  benda: {
    ...Object.assign({}, ...masukan.map((n, i) => ({ [`n${i}`]: kotak([-4.4 + i * 1.5, 2.6], n, { u: [1.2, 0.8, 0.8], ...(i > 2 && { w: 'putih' }) }) }))),
    t: kotak([-1.4, -0.4], '0', { u: [2.2, 1.2, 1], w: 'utama', n: 't' }),
    layar: layar([3.6, -0.4], [2.6, 1, 0.4]),
  },
  langkah: [
    { k: 'Nilai t diawali 0. Setiap angka yang dimasukkan akan ditambahkan ke t.', b: 1 },
    ...[40, 90, 120].flatMap((t, i) => [
      { k: `Masukan ${masukan[i]} ditambahkan, sehingga t menjadi ${t}.`, b: 3, f: [{ [`n${i}`]: { p: [-1.4, 1.1, 0], w: 'sorot' } }, { [`n${i}`]: { p: [-1.4, -0.4, 0], v: 0 }, t: { t: String(t) } }] },
      { k: t > 100 ? 'Apakah 120 > 100? Ya, jadi break dijalankan.' : `Apakah ${t} > 100? Tidak, perulangan berlanjut.`, b: t > 100 ? 5 : 4, f: t > 100 ? [{ t: { w: 'sorot' } }] : [] },
    ]),
    { k: 'Program langsung keluar dari perulangan. Sisa putaran tidak dijalankan, walaupun i belum mencapai 10.', b: 7, f: [{ layar: { t: '120' } }] },
  ],
};

const nilaiContinue = [70, 50, 80, 60, 90, 75];
const pakaiContinue = (() => {
  let t = 0;
  let count = 0;
  return {
    judul: 'continue melewati sisa putaran',
    kode: ['while (i <= 5) {', '    scanf("%d", &n);', '    if (n < 60)', '        continue;', '    t = t + n;', '    count++;', '    i++;', '}', 'r = t / count;'],
    benda: {
      ...Object.assign({}, ...nilaiContinue.map((n, i) => ({ [`n${i}`]: kotak([-4.2 + i * 1.5, 2.8], n, { u: [1.2, 0.8, 0.8] }) }))),
      lewati: kotak([-3.6, -1.1], '', { u: [2.2, 0.25, 1.2], w: 'gelap', n: 'Dilewati' }),
      t: kotak([0, -0.5], '0', { u: [1.9, 1.1, 1], w: 'utama', n: 't' }),
      count: kotak([2.4, -0.5], '0', { u: [1.4, 1.1, 1], w: 'utama', n: 'count' }),
      r: kotak([4.5, -0.5], '?', { u: [1.5, 1.1, 1], w: 'selesai', n: 'r' }),
    },
    langkah: [
      { k: 'Program menghitung rata-rata lima nilai. Nilai di bawah 60 tidak ikut dihitung.', b: 1 },
      ...nilaiContinue.map((n, i) => {
        if (n < 60) return { k: `Apakah ${n} < 60? Ya. continue melewati baris di bawahnya, lalu kembali ke awal perulangan. i tidak bertambah.`, b: 4, f: [{ [`n${i}`]: { p: [-3.6, 1, 0], w: 'bola' } }, { [`n${i}`]: { p: [-3.6, -0.55, 0] } }] };
        t += n;
        count += 1;
        return { k: `${n} tidak kurang dari 60, jadi dihitung. t menjadi ${t} dan count menjadi ${count}.`, b: 5, f: [{ [`n${i}`]: { p: [0, 1, 0], w: 'sorot' } }, { [`n${i}`]: { p: [0, -0.5, 0], v: 0 }, t: { t: String(t) }, count: { t: String(count) } }] };
      }),
      { k: `Lima nilai sudah terkumpul. Rata-ratanya ${t} / ${count} = ${Math.floor(t / count)}.`, b: 9, f: [{ r: { t: String(Math.floor(t / count)), w: 'sorot' } }] },
    ],
  };
})();

// ---------- Bab 6 ----------

const bersarang = {
  judul: 'Perulangan bersarang mengisi baris dan kolom',
  kode: ['for (i = 1; i <= 3; i++) {', '    for (j = 1; j <= 5; j++) {', '        printf("%3d", j);', '    }', '    printf("\\n");', '}'],
  benda: {
    i: kotak([-5, 1.2], '?', { n: 'i (baris)', w: 'utama' }), j: kotak([-5, -1.3], '?', { n: 'j (kolom)', w: 'kedua' }),
    ...Object.assign({}, ...[1, 2, 3].map((i) => peta(5, (k) => ({ [`c${i}${k + 1}`]: kotak([-2 + k * 1.25, 1.6 - (i - 1) * 1.25], k + 1, { u: [1.1, 1.1, 0.8], v: 0 }) })))),
  },
  langkah: [
    { k: 'Perulangan luar (i) mengatur baris. Perulangan dalam (j) mengatur kolom.', b: 1 },
    ...[1, 2, 3].flatMap((i) => [
      { k: `i = ${i}. Baris ke-${i} dimulai, dan j kembali ke 1.`, b: 1, f: [{ i: { t: String(i) }, j: { t: '1' }, ...(i > 1 && { [`c${i - 1}5`]: { w: 'muda' } }) }] },
      ...[1, 2, 3, 4, 5].map((j) => ({ k: `i = ${i}, j = ${j}. Angka ${j} ditampilkan di baris ${i} kolom ${j}.`, b: 3, f: [{ j: { t: String(j) }, [`c${i}${j}`]: { v: 1, w: 'sorot' }, ...(j > 1 && { [`c${i}${j - 1}`]: { w: 'muda' } }) }] })),
      { k: `Perulangan dalam selesai. \\n memindahkan kursor ke baris berikutnya.`, b: 5 },
    ]),
    { k: 'Selesai. Isi perulangan dalam dijalankan 3 × 5 = 15 kali.', b: 6, f: [{ c35: { w: 'muda' } }] },
  ],
};

// ---------- Bab 7 ----------

const aksesArray = (() => {
  const isi = [80, 75, 90, 65, 85];
  const x = (i) => -3.2 + i * 1.6;
  return {
    judul: 'Membaca array dengan indeks',
    kode: ['int nilai[5] = {80, 75, 90, 65, 85};', 'for (int i = 0; i < 5; i++) {', '    printf("%d\\n", nilai[i]);', '}'],
    benda: {
      ...peta(5, (i) => ({ [`a${i}`]: kotak([x(i), 0], isi[i], { n: `[${i}]` }) })),
      i: kotak([x(0), 3], 'i = 0', { u: [1.5, 0.7, 0.5], w: 'kedua', v: 0 }), pi: panah([x(0), 2.6], [x(0), 0.65], { v: 0 }),
      layar: layar([0, -2.6], [6, 0.9, 0.4]),
    },
    langkah: [
      { k: 'Lima nilai disimpan berdampingan. Nomor indeksnya dimulai dari 0.', b: 1 },
      ...isi.map((n, i) => ({ k: `i = ${i}, jadi nilai[${i}] dibaca. Isinya ${n}.`, b: 3, f: [{ i: { v: 1, t: `i = ${i}`, p: [x(i), 3, 0] }, pi: { v: 1, a: [x(i), 2.6, 0], b: [x(i), 0.65, 0] } }, { [`a${i}`]: { w: 'sorot' }, ...(i && { [`a${i - 1}`]: { w: 'muda' } }), layar: { t: isi.slice(0, i + 1).join(' ') } }] })),
      { k: 'i menjadi 5 dan kondisi i < 5 salah, jadi perulangan berhenti. nilai[5] tidak ada.', b: 4, f: [{ a4: { w: 'muda' }, i: { v: 0 }, pi: { v: 0 } }] },
    ],
  };
})();

const batang = (x, n, skala, lain = {}) => kotak([x, n * skala / 2], '', { u: [0.85, n * skala, 0.8], na: String(n), ...lain });

const nilaiMaksimum = (() => {
  const a = [22, 32, 5, 17, 21, 26, 29, 55, 19, 20];
  const x = (i) => -4.5 + i;
  const S = 0.07;
  let maks = 0;
  const langkah = [{ k: 'Nilai pertama dianggap terbesar untuk sementara. max = 22.', b: 2, f: [{ b0: { w: 'selesai' } }] }];
  for (let i = 1; i < a.length; i += 1) {
    const f = { [`b${i}`]: { w: 'sorot' } };
    if (i - 1 !== maks) f[`b${i - 1}`] = { w: 'muda' };
    if (a[i] > a[maks]) {
      langkah.push({ k: `Apakah ${a[i]} > ${a[maks]}? Ya, jadi max berubah menjadi ${a[i]}.`, b: 6, f: [f, { [`b${maks}`]: { w: 'muda' }, [`b${i}`]: { w: 'selesai' }, max: { t: String(a[i]) }, batas: { p: [0, a[i] * S, 0.45] } }] });
      maks = i;
    } else langkah.push({ k: `Apakah ${a[i]} > ${a[maks]}? Tidak, max tetap ${a[maks]}.`, b: 5, f: [f] });
  }
  langkah.push({ k: `Semua nilai sudah diperiksa. Nilai terbesarnya ${a[maks]}.`, b: 10, f: [{ b9: { w: 'muda' }, max: { w: 'sorot' } }] });
  return {
    judul: 'Mencari nilai maksimum',
    kode: ['int a[10] = {22, 32, 5, 17, 21, 26, 29, 55, 19, 20};', 'max = a[0];', 'i = 1;', 'while (i < 10) {', '    if (a[i] > max) {', '        max = a[i];', '    }', '    i++;', '}', 'printf("%d", max);'],
    benda: { ...peta(10, (i) => ({ [`b${i}`]: batang(x(i), a[i], S, { n: `[${i}]` }) })), batas: { j: 'kotak', p: [0, 22 * S, 0.45], u: [10.2, 0.06, 0.06], w: 'bola', v: 1 }, max: kotak([6.6, 1.6], '22', { n: 'max', w: 'selesai' }) },
    langkah,
  };
})();

const bubbleSort = (() => {
  const a = [22, 32, 5, 17, 21];
  const x = (i) => -3 + i * 1.5;
  const S = 0.1;
  const urut = a.map((_, i) => i); // urut[posisi] = nomor batang
  const langkah = [{ k: 'Lima nilai akan diurutkan dari kecil ke besar. Nilai yang bersebelahan dibandingkan satu per satu.', b: 1 }];
  for (let i = 0; i < a.length - 1; i += 1) {
    for (let j = 0; j < a.length - 1 - i; j += 1) {
      const [p, q] = [urut[j], urut[j + 1]];
      const sorot = { ...peta(a.length, (k) => (urut.indexOf(k) < a.length - i ? { [`b${k}`]: { w: 'muda' } } : {})), [`b${p}`]: { w: 'sorot' }, [`b${q}`]: { w: 'sorot' } };
      if (a[p] > a[q]) {
        langkah.push({ k: `Putaran ${i + 1}: ${a[p]} > ${a[q]}, jadi keduanya ditukar.`, b: [4, 5, 6], f: [sorot,
          { [`b${p}`]: { p: [x(j), a[p] * S / 2, 1.6] }, [`b${q}`]: { p: [x(j + 1), a[q] * S / 2, -1.2] } },
          { [`b${p}`]: { p: [x(j + 1), a[p] * S / 2, 1.6] }, [`b${q}`]: { p: [x(j), a[q] * S / 2, -1.2] } },
          { [`b${p}`]: { p: [x(j + 1), a[p] * S / 2, 0] }, [`b${q}`]: { p: [x(j), a[q] * S / 2, 0] } }] });
        [urut[j], urut[j + 1]] = [q, p];
      } else langkah.push({ k: `Putaran ${i + 1}: ${a[p]} tidak lebih besar dari ${a[q]}, jadi posisinya tetap.`, b: 3, f: [sorot] });
    }
    const akhir = a.length - 1 - i;
    langkah.push({ k: `Putaran ${i + 1} selesai. ${a[urut[akhir]]} sudah di tempat yang benar.`, b: 2, f: [{ [`b${urut[akhir]}`]: { w: 'selesai' }, [`b${urut[akhir - 1]}`]: { w: 'muda' } }] });
  }
  langkah.push({ k: `Selesai: ${urut.map((k) => a[k]).join(', ')}.`, b: 9, f: [{ [`b${urut[0]}`]: { w: 'selesai' } }] });
  return {
    judul: 'Bubble sort',
    kode: ['for (i = 0; i <= n - 2; i++) {', '    for (j = 0; j <= n - 2 - i; j++) {', '        if (a[j] > a[j + 1]) {', '            x = a[j];', '            a[j] = a[j + 1];', '            a[j + 1] = x;', '        }', '    }', '}'],
    benda: { ...peta(5, (i) => ({ [`b${i}`]: batang(x(i), a[i], S, { u: [1.1, a[i] * S, 0.9] }) })), ...peta(5, (i) => ({ [`i${i}`]: { j: 'teks', p: [x(i), -0.4, 0], u: [1, 0.45, 0.1], t: `[${i}]` } })) },
    langkah,
    hasil: urut.map((k) => a[k]),
  };
})();

const array2d = (() => {
  const a = [[10, 20, 30], [40, 50, 60], [70, 80, 90]];
  const id = (i, j) => `c${i}${j}`;
  const langkah = [{ k: 'Array 3 × 3 memiliki indeks baris i dan indeks kolom j.', b: 1 }];
  const keluar = [];
  a.forEach((baris, i) => baris.forEach((n, j) => {
    const lama = j ? id(i, j - 1) : i ? id(i - 1, 2) : null;
    keluar.push(n);
    langkah.push({ k: `i = ${i}, j = ${j}, jadi angka[${i}][${j}] dibaca. Isinya ${n}.`, b: 4, f: [{ [id(i, j)]: { w: 'sorot', p: [-1.6 + j * 1.6, 1.6 - i * 1.4, 0.7] }, ...(lama && { [lama]: { w: 'muda', p: [-1.6 + (j ? j - 1 : 2) * 1.6, 1.6 - (j ? i : i - 1) * 1.4, 0] } }), vi: { t: `i = ${i}`, p: [-4.2, 1.6 - i * 1.4, 0] }, vj: { t: `j = ${j}`, p: [-1.6 + j * 1.6, 3.5, 0] }, layar: { t: keluar.slice(i * 3).join(' ') } }] });
  }));
  langkah.push({ k: 'Selesai. Semua 9 elemen dibaca baris demi baris.', b: 7, f: [{ c22: { w: 'muda', p: [1.6, -1.2, 0] } }] });
  return {
    judul: 'Membaca array 2 dimensi',
    kode: ['int angka[3][3] = {{10, 20, 30}, {40, 50, 60}, {70, 80, 90}};', 'for (int i = 0; i < 3; i++) {', '    for (int j = 0; j < 3; j++) {', '        printf("%d ", angka[i][j]);', '    }', '    printf("\\n");', '}'],
    benda: {
      ...Object.assign({}, ...a.map((baris, i) => Object.assign({}, ...baris.map((n, j) => ({ [id(i, j)]: kotak([-1.6 + j * 1.6, 1.6 - i * 1.4], n, { u: [1.4, 1.2, 0.8] }) }))))),
      vi: kotak([-4.2, 1.6], 'i', { w: 'utama', u: [1.5, 0.8, 0.5] }), vj: kotak([-1.6, 3.5], 'j', { w: 'kedua', u: [1.4, 0.7, 0.5] }),
      layar: layar([0, -3.2], [4.8, 0.9, 0.4]),
    },
    langkah,
  };
})();

const array3d = (() => {
  const id = (k, i, j) => `c${k}${i}${j}`;
  const semua = [];
  for (let k = 0; k < 3; k += 1) for (let i = 0; i < 3; i += 1) for (let j = 0; j < 4; j += 1) semua.push([k, i, j]);
  const tampil = (saring, indeks = 3) => Object.assign({}, ...semua.filter(saring).map((x) => ({ [id(...x)]: { v: 1, t: x.slice(-indeks).join('') } })));
  return {
    judul: 'Dari array 1 dimensi sampai 3 dimensi',
    miring: 0.75,
    benda: Object.assign({}, ...semua.map(([k, i, j]) => ({ [id(k, i, j)]: kotak([-1.8 + j * 1.2, 1.2 - i * 1.2, -k * 1.9], k ? `${k}${i}${j}` : `${j}`, { u: [1.05, 1.05, 1.05], w: ['muda', 'kedua', 'utama'][k], v: k === 0 && i === 0 ? 1 : 0 }) }))),
    langkah: [
      { k: 'Array 1 dimensi: satu baris data. Cukup satu indeks untuk memilih elemennya.' },
      { k: 'Array 2 dimensi: beberapa baris. Perlu dua indeks, yaitu baris dan kolom.', f: [tampil(([k]) => k === 0, 2)] },
      { k: 'Array 3 dimensi: beberapa lapisan tabel. Perlu tiga indeks: lapisan, baris, dan kolom.', f: [tampil(([k]) => k <= 1), tampil(() => true)] },
      { k: 'Jumlah elemennya 3 × 3 × 4 = 36. Tulisan 012 berarti lapisan 0, baris 1, kolom 2. Geser gambar untuk melihat lapisan di belakang.', f: [{ c012: { w: 'sorot', p: [0.6, 0, 0.8] } }] },
    ],
  };
})();

// ---------- Bab 8 ----------

const fungsi = (() => {
  const langkah = [
    { k: 'main() memanggil pangkat(2, 3). Nilai 2 dan 3 adalah parameter aktual.', b: 9, f: [{ panggil: { w: 'sorot' } }] },
    { k: 'Salinan kedua nilai dikirim ke fungsi, lalu diterima parameter formal n dan m.', b: 1, f: [{ a: { v: 1 }, b: { v: 1 } }, { a: { p: [1.3, 2.2, 0.6] }, b: { p: [3.9, 2.2, 0.6] } }, { a: { v: 0, p: [1.3, 0.9, 0.6] }, b: { v: 0, p: [3.9, 0.9, 0.6] }, x: { t: '2' }, n: { t: '3' } }] },
    { k: 'Di dalam fungsi, pkt diawali 1.', b: 2, f: [{ hasil: { t: '1', w: 'sorot' } }] },
  ];
  let h = 1;
  for (let i = 1; i <= 3; i += 1) { langkah.push({ k: `Putaran ${i}: pkt = ${h} × 2 = ${h * 2}.`, b: 4, f: [{ hasil: { t: String(h * 2) } }] }); h *= 2; }
  langkah.push({ k: 'return mengirim nilai 8 kembali ke main().', b: 5, f: [{ c: { v: 1, t: '8' } }, { c: { p: [-4.2, -2.6, 0.6] } }, { c: { p: [-4.2, -1.2, 0.6], v: 0 }, h: { t: '8', w: 'sorot' } }] });
  langkah.push({ k: 'main() melanjutkan pekerjaannya dengan nilai 8. Variabel di dalam fungsi sudah tidak dipakai lagi.', b: 9, f: [{ x: { t: '', w: 'baja' }, n: { t: '', w: 'baja' }, hasil: { t: '', w: 'baja' }, panggil: { w: 'muda' } }] });
  return {
    judul: 'Memanggil fungsi pangkat()',
    kode: ['int pangkat(int n, int m) {', '    int pkt = 1;', '    for (i = 1; i <= m; i = i + 1)', '        pkt = pkt * n;', '    return pkt;', '}', '', 'int main() {', '    int h = pangkat(2, 3);', '}'],
    benda: {
      utama: kotak([-4.2, -0.3, -0.7], '', { u: [3.8, 4.4, 0.3], w: 'putih', na: 'main()' }), fungsi: kotak([2.6, -0.3, -0.7], '', { u: [5.4, 4.4, 0.3], w: 'putih', na: 'pangkat()' }),
      panggil: kotak([-4.2, 0.9], 'pangkat(2, 3)', { u: [3.2, 0.8, 0.5] }), h: kotak([-4.2, -0.9], '?', { n: 'h', u: [1.3, 0.9, 0.5] }),
      x: kotak([1.3, 0.9], '?', { n: 'n', u: [1.2, 0.9, 0.5] }), n: kotak([3.9, 0.9], '?', { n: 'm', u: [1.2, 0.9, 0.5] }), hasil: kotak([2.6, -0.9], '?', { n: 'pkt', u: [1.5, 0.9, 0.5] }),
      a: kotak([-4.6, 0.9, 0.6], '2', { u: [0.8, 0.7, 0.4], w: 'sorot', v: 0 }), b: kotak([-3.6, 0.9, 0.6], '3', { u: [0.8, 0.7, 0.4], w: 'sorot', v: 0 }), c: kotak([2.6, -0.9, 0.6], '8', { u: [0.8, 0.7, 0.4], w: 'sorot', v: 0 }),
    },
    langkah,
  };
})();

// ---------- Bab 9 ----------

const ANGGOTA = [['nim', '23101'], ['nama', 'Andi'], ['nilaiAkhir', '82.50']];
const struktur = {
  judul: 'Structure menyatukan beberapa data',
  kode: ['struct Mahasiswa {', '    int nim;', '    char nama[30];', '    float nilaiAkhir;', '};', 'struct Mahasiswa mhs;', 'printf("%s", mhs.nama);'],
  benda: {
    bingkai: kotak([0, -0.2, -0.6], '', { u: [3.6, 5.6, 0.3], w: 'putih', na: 'mhs', v: 0 }),
    ...Object.assign({}, ...ANGGOTA.map(([n, t], i) => ({ [n]: kotak([-4.4 + i * 4.4, 2.6 - (i % 2) * 5], t, { u: [2.2, 0.85, 0.7], n }) }))),
    ambil: kotak([0, 0, 0.7], 'Andi', { u: [2, 0.8, 0.4], w: 'sorot', v: 0 }), layar: layar([5, 0], [3, 1, 0.4]),
  },
  langkah: [
    { k: 'Data seorang mahasiswa memiliki tipe yang berbeda: NIM, nama, dan nilai akhir. Awalnya terpisah-pisah.', b: 1 },
    { k: 'struct menyatukan ketiganya dalam satu variabel bernama mhs.', b: 6, f: [{ bingkai: { v: 1 } }, Object.fromEntries(ANGGOTA.map(([n], i) => [n, { p: [0, 1.7 - i * 1.7, 0] }]))] },
    { k: 'Anggotanya diambil dengan tanda titik. mhs.nama berarti anggota nama di dalam mhs.', b: 7, f: [{ nama: { w: 'sorot' } }] },
    { k: 'Isi mhs.nama ditampilkan di layar.', b: 7, f: [{ ambil: { v: 1, p: [0, 0, 0.7] } }, { ambil: { p: [5, 0, 0.4], v: 0 }, layar: { t: 'Andi' } }] },
  ],
};

const arrayStruct = (() => {
  const d = [['101', 'Andi', '3.50'], ['102', 'Budi', '3.75'], ['103', 'Citra', '3.90']];
  const x = (i) => -4 + i * 4;
  return {
    judul: 'Array of structure',
    kode: ['for (i = 0; i < 3; i++) {', '    printf("%d", mhs[i].npm);', '    printf("%s", mhs[i].nama);', '    printf("%.2f", mhs[i].ipk);', '}'],
    benda: {
      ...peta(3, (i) => ({ [`m${i}`]: kotak([x(i), -0.2, -0.6], '', { u: [3, 5, 0.3], w: 'putih', na: `mhs[${i}]` }), ...Object.assign({}, ...['npm', 'nama', 'ipk'].map((n, k) => ({ [`${n}${i}`]: kotak([x(i), 1.5 - k * 1.55], d[i][k], { u: [2.2, 0.75, 0.6], n }) }))) })),
      layar: layar([0, -3.9], [7, 0.9, 0.4]),
    },
    langkah: [
      { k: 'Setiap elemen array mhs adalah satu structure yang berisi NPM, nama, dan IPK.', b: 1 },
      ...d.map((m, i) => ({ k: `i = ${i}. Semua anggota mhs[${i}] ditampilkan: ${m.join(', ')}.`, b: 2, f: [{ ...(i && { [`m${i - 1}`]: { w: 'putih' } }), [`m${i}`]: { w: 'sorot' }, layar: { t: m.join('  ') } }] })),
      { k: 'Dengan array of structure, data banyak mahasiswa bisa diproses dengan satu perulangan.', b: 5, f: [{ m2: { w: 'putih' } }] },
    ],
  };
})();

// ---------- Bab 10 ----------

const penunjuk = {
  judul: 'Mengubah nilai melalui pointer',
  kode: ['int x, y, *px;', 'x = 89;', 'y = x;', 'px = &x;', '*px = 123;'],
  benda: {
    x: kotak([-3, 0], '?', { n: 'x', u: [2, 1.2, 0.9] }), y: kotak([3, 0], '?', { n: 'y', u: [2, 1.2, 0.9] }),
    px: kotak([0, 3], '?', { u: [2.2, 1, 0.9], w: 'kedua', na: 'px' }),
    ax: { j: 'teks', p: [-3, -1.6, 0], u: [2.4, 0.45, 0.1], t: 'alamat 1000' }, ay: { j: 'teks', p: [3, -1.6, 0], u: [2.4, 0.45, 0.1], t: 'alamat 1004' },
    salin: kotak([-3, 0, 0.7], '89', { u: [1.1, 0.8, 0.4], w: 'sorot', v: 0 }), tunjuk: panah([-0.9, 2.4], [-2.6, 0.75], { v: 0 }),
  },
  langkah: [
    { k: 'Variabel x dan y menyimpan bilangan. Variabel px adalah pointer, jadi isinya nanti berupa alamat.', b: 1 },
    { k: 'x diisi 89.', b: 2, f: [{ x: { t: '89' } }] },
    { k: 'y menerima salinan isi x.', b: 3, f: [{ salin: { v: 1 } }, { salin: { p: [3, 0, 0.7] } }, { salin: { v: 0 }, y: { t: '89' } }] },
    { k: 'px diisi alamat x, yaitu 1000. Sekarang px menunjuk ke x.', b: 4, f: [{ ax: { t: 'alamat 1000' }, px: { t: '1000', w: 'sorot' } }, { tunjuk: { v: 1 } }] },
    { k: '*px berarti isi tempat yang ditunjuk px. Mengisi *px dengan 123 mengubah x.', b: 5, f: [{ salin: { v: 1, t: '123', p: [0, 2.9, 0.7] }, px: { w: 'kedua' } }, { salin: { p: [-3, 0, 0.7] } }, { salin: { v: 0 }, x: { t: '123', w: 'sorot' } }] },
    { k: 'x berubah menjadi 123, tetapi y tetap 89 karena y hanya menyimpan salinan. Alamat di gambar ini hanya contoh.', b: 5, f: [{ x: { w: 'muda' }, y: { w: 'selesai' } }] },
  ],
};

const penunjukArray = (() => {
  const a = [1, 5, 7, 2, 10];
  const x = (i) => -3.4 + i * 1.7;
  return {
    judul: 'Pointer bergerak di dalam array',
    kode: ['int a[5] = {1, 5, 7, 2, 10};', 'p = a;', 'for (i = 1; i <= 5; i++) {', '    printf("%d\\n", *p);', '    p++;', '}'],
    benda: {
      ...peta(5, (i) => ({ [`a${i}`]: kotak([x(i), 0], a[i], { n: String(1000 + i * 4) }) })),
      p: kotak([x(0), 3], '?', { u: [1.6, 0.9, 0.7], w: 'kedua', na: 'p' }), tunjuk: panah([x(0), 2.5], [x(0), 0.65], { v: 0 }), layar: layar([0, -2.7], [5, 0.9, 0.4]),
    },
    langkah: [
      { k: 'Elemen array bertipe int berjarak 4 byte, jadi alamat contohnya 1000, 1004, 1008, dan seterusnya.', b: 1 },
      { k: 'p = a membuat p menunjuk ke elemen pertama.', b: 2, f: [{ p: { t: '1000' }, tunjuk: { v: 1 } }] },
      ...a.flatMap((n, i) => [
        { k: `*p membaca isi alamat ${1000 + i * 4}, yaitu ${n}.`, b: 4, f: [{ [`a${i}`]: { w: 'sorot' }, layar: { t: a.slice(0, i + 1).join(' ') } }] },
        i < 4 ? { k: 'p++ memindahkan pointer ke elemen berikutnya. Alamatnya bertambah 4 byte, bukan 1.', b: 5, f: [{ [`a${i}`]: { w: 'muda' }, p: { t: String(1004 + i * 4), p: [x(i + 1), 3, 0] }, tunjuk: { a: [x(i + 1), 2.5, 0], b: [x(i + 1), 0.65, 0] } }] }
          : { k: 'p++ terakhir melewati ujung array. Setelah ini *p tidak boleh dibaca lagi.', b: 5, f: [{ a4: { w: 'muda' }, p: { t: '1020', p: [x(5), 3, 0] }, tunjuk: { a: [x(5), 2.5, 0], b: [x(5), 0.65, 0] } }] },
      ]),
    ],
  };
})();

const penunjukGanda = {
  judul: 'Pointer yang menunjuk ke pointer',
  kode: ['int x = 175;', 'int *px = &x;', 'int **ppx = &px;', 'printf("%d", x);', 'printf("%d", *px);', 'printf("%d", **ppx);'],
  benda: {
    ppx: kotak([-4.4, 0], '?', { na: 'ppx', n: 'alamat 3000', u: [2, 1.1, 0.9], w: 'utama', v: 0 }), px: kotak([0, 0], '?', { na: 'px', n: 'alamat 2000', u: [2, 1.1, 0.9], w: 'kedua', v: 0 }), x: kotak([4.4, 0], '175', { na: 'x', n: 'alamat 1000', u: [2, 1.1, 0.9] }),
    s1: panah([1.05, 0], [3.3, 0], { v: 0 }), s2: panah([-3.35, 0], [-1.1, 0], { v: 0 }), layar: layar([0, -2.8], [3.4, 0.9, 0.4]),
  },
  langkah: [
    { k: 'x berisi 175 dan berada di alamat 1000.', b: 1 },
    { k: 'px berisi alamat x.', b: 2, f: [{ px: { v: 1, t: '1000' } }, { s1: { v: 1 } }] },
    { k: 'ppx berisi alamat px.', b: 3, f: [{ ppx: { v: 1, t: '2000' } }, { s2: { v: 1 } }] },
    { k: 'x dibaca langsung.', b: 4, f: [{ x: { w: 'sorot' }, layar: { t: '175' } }] },
    { k: '*px mengikuti satu panah, lalu sampai di x.', b: 5, f: [{ x: { w: 'muda' }, layar: { t: '' }, px: { w: 'sorot' } }, { s1: { w: 'bola' } }, { x: { w: 'sorot' }, layar: { t: '175' } }] },
    { k: '**ppx mengikuti dua panah: dari ppx ke px, lalu ke x.', b: 6, f: [{ x: { w: 'muda' }, px: { w: 'kedua' }, s1: { w: 'gelap' }, layar: { t: '' }, ppx: { w: 'sorot' } }, { s2: { w: 'bola' }, px: { w: 'sorot' } }, { s1: { w: 'bola' }, x: { w: 'sorot' }, layar: { t: '175' } }] },
  ],
};

// ---------- Bab 11 ----------

const tumpukan = {
  judul: 'Stack: terakhir masuk, pertama keluar',
  kode: ['int top = -1;', 'stack[++top] = 10;', 'stack[++top] = 20;', 'stack[++top] = 30;', 'printf("%d", stack[top]);', 'top--;'],
  benda: {
    alas: kotak([0, -0.15], '', { u: [3, 0.3, 1.6], w: 'gelap' }), kiri: kotak([-1.4, 2], '', { u: [0.15, 4, 1.6], w: 'gelap' }), kanan: kotak([1.4, 2], '', { u: [0.15, 4, 1.6], w: 'gelap' }),
    ...peta(3, (i) => ({ [`s${i}`]: kotak([-4.5, 0.6 + i * 1.3], (i + 1) * 10, { u: [2.2, 1, 1.1] }) })),
    top: { j: 'teks', p: [4.4, 0, 0], u: [2, 0.55, 0.1], t: 'top = -1' }, pt: panah([3.3, 0], [1.7, 0], { v: 0 }), layar: layar([5, 4.4], [2.6, 1, 0.4]),
  },
  langkah: [
    { k: 'Stack masih kosong, jadi top bernilai -1.', b: 1 },
    ...[0, 1, 2].map((i) => ({ k: `Push ${(i + 1) * 10}: top naik menjadi ${i}, lalu data disimpan di stack[${i}].`, b: i + 2, f: [{ [`s${i}`]: { p: [-4.5, 5.3, 0], w: 'sorot' }, ...(i && { [`s${i - 1}`]: { w: 'muda' } }) }, { [`s${i}`]: { p: [0, 5.3, 0] } }, { [`s${i}`]: { p: [0, 0.55 + i * 1.1, 0] }, top: { t: `top = ${i}`, p: [4.4, 0.55 + i * 1.1, 0] }, pt: { v: 1, a: [3.3, 0.55 + i * 1.1, 0], b: [1.7, 0.55 + i * 1.1, 0] } }] })),
    { k: 'Data yang bisa diambil hanya yang paling atas, yaitu 30.', b: 5, f: [{ layar: { t: '30' } }] },
    { k: 'Pop: 30 keluar lebih dulu, padahal masuknya paling akhir. top turun menjadi 1.', b: 6, f: [{ s2: { p: [0, 5.3, 0] } }, { s2: { p: [-4.5, 5.3, 0], v: 0 }, top: { t: 'top = 1', p: [4.4, 1.65, 0] }, pt: { a: [3.3, 1.65, 0], b: [1.7, 1.65, 0] } }, { s1: { w: 'sorot' } }] },
  ],
};

const antrean = {
  judul: 'Queue: pertama masuk, pertama keluar',
  kode: ['int front = 0, rear = -1;', 'queue[++rear] = 10;', 'queue[++rear] = 20;', 'queue[++rear] = 30;', 'printf("%d", queue[front]);', 'front++;'],
  benda: {
    ...peta(5, (i) => ({ [`r${i}`]: kotak([-3.4 + i * 1.7, -0.75], '', { u: [1.55, 0.2, 1.3], w: 'gelap', n: `[${i}]` }) })),
    ...peta(3, (i) => ({ [`q${i}`]: kotak([6.6, 0], (i + 1) * 10, { u: [1.3, 1, 1], v: 0 }) })),
    front: { j: 'teks', p: [-3.4, 2.9, 0], u: [1.8, 0.5, 0.1], t: 'front = 0' }, pf: panah([-3.4, 2.5], [-3.4, 0.7]),
    rear: { j: 'teks', p: [-5.2, -2.9, 0], u: [1.9, 0.5, 0.1], t: 'rear = -1' }, pr: panah([-3.4, -2.6], [-3.4, -1.7], { v: 0 }), layar: layar([-5.6, 3.9], [2.6, 0.9, 0.4]),
  },
  langkah: [
    { k: 'Queue masih kosong. Data akan masuk lewat belakang dan keluar lewat depan.', b: 1 },
    ...[0, 1, 2].map((i) => ({ k: `Enqueue ${(i + 1) * 10}: rear menjadi ${i}, lalu data disimpan di queue[${i}].`, b: i + 2, f: [{ [`q${i}`]: { v: 1, w: 'sorot' }, ...(i && { [`q${i - 1}`]: { w: 'muda' } }) }, { [`q${i}`]: { p: [-3.4 + i * 1.7, 0, 0] }, rear: { t: `rear = ${i}`, p: [-3.4 + i * 1.7, -2.95, 0] }, pr: { v: 1, a: [-3.4 + i * 1.7, -2.6, 0], b: [-3.4 + i * 1.7, -1.7, 0] } }] })),
    { k: 'Data yang dilayani adalah yang paling depan, yaitu 10.', b: 5, f: [{ q2: { w: 'muda' }, q0: { w: 'sorot' }, layar: { t: '10' } }] },
    { k: 'Dequeue: 10 keluar lebih dulu karena masuknya paling awal. front bergeser menjadi 1.', b: 6, f: [{ q0: { p: [-6.6, 0, 0], v: 0 } }, { front: { t: 'front = 1', p: [-1.7, 2.9, 0] }, pf: { a: [-1.7, 2.5, 0], b: [-1.7, 0.7, 0] }, q1: { w: 'sorot' } }] },
  ],
};

// ---------- Bab 12 ----------

// Node digambar tidak berurutan tingginya, karena letaknya di memori memang bisa di mana saja.
const senarai = (() => {
  const P = [[-5, 0.6], [0, -0.8], [5, 0.6]];
  const B = { ...peta(3, (i) => ({ [`d${i}`]: kotak([P[i][0] - 0.75, P[i][1]], (i + 1) * 10, { u: [1.4, 1.1, 0.9], n: `node${i + 1}`, v: 0 }), [`n${i}`]: kotak([P[i][0] + 0.75, P[i][1]], 'next', { u: [1.4, 1.1, 0.9], w: 'kedua', v: 0 }) })) };
  const ujung = (i) => [[P[i][0] + 1.5, P[i][1], 0], [P[i + 1][0] - 1.55, P[i + 1][1], 0]];
  return {
    judul: 'Single linked list',
    kode: ['node1.data = 10; node2.data = 20; node3.data = 30;', 'node1.next = &node2;', 'node2.next = &node3;', 'node3.next = NULL;', 'head = &node1;', 'while (head != NULL) {', '    printf("%d\\n", head->data);', '    head = head->next;', '}'],
    benda: {
      ...B, p0: panah(...ujung(0), { v: 0 }), p1: panah(...ujung(1), { v: 0 }),
      head: kotak([-5.75, 3.4], 'head', { u: [1.6, 0.8, 0.6], w: 'utama', v: 0 }), ph: panah([-5.75, 2.95], [-5.75, 1.25], { v: 0 }), layar: layar([0, -3.3], [4.4, 0.9, 0.4]),
    },
    langkah: [
      { k: 'Tiga node dibuat. Setiap node memiliki data dan pointer next. Letaknya di memori tidak harus berurutan.', b: 1, f: [0, 1, 2].map((i) => ({ [`d${i}`]: { v: 1 }, [`n${i}`]: { v: 1 } })) },
      { k: 'next pada node1 diisi alamat node2.', b: 2, f: [{ p0: { v: 1 } }] },
      { k: 'next pada node2 diisi alamat node3.', b: 3, f: [{ p1: { v: 1 } }] },
      { k: 'next pada node3 diisi NULL, artinya tidak ada node lagi setelahnya.', b: 4, f: [{ n2: { t: 'NULL' } }] },
      { k: 'head menunjuk ke node pertama. Dari head, semua data bisa dijangkau.', b: 5, f: [{ head: { v: 1 }, ph: { v: 1 } }] },
      ...[0, 1, 2].flatMap((i) => [
        { k: `head->data dibaca, hasilnya ${(i + 1) * 10}.`, b: 7, f: [{ [`d${i}`]: { w: 'sorot' }, layar: { t: [10, 20, 30].slice(0, i + 1).join(' ') } }] },
        i < 2 ? { k: `head mengikuti panah next ke node${i + 2}.`, b: 8, f: [{ [`d${i}`]: { w: 'muda' }, head: { p: [P[i + 1][0] - 0.75, 3.4, 0] }, ph: { a: [P[i + 1][0] - 0.75, 2.95, 0], b: [P[i + 1][0] - 0.75, P[i + 1][1] + 0.65, 0] } }] }
          : { k: 'next berisi NULL, jadi head menjadi NULL dan perulangan berhenti.', b: 9, f: [{ d2: { w: 'muda' }, head: { t: 'NULL' }, ph: { v: 0 } }] },
      ]),
    ],
  };
})();

const senaraiGanda = (() => {
  const x = (i) => -5.2 + i * 5.2;
  const pindah = (i, id, pn) => ({ [id]: { p: [x(i), 3.4, 0] }, [pn]: { a: [x(i), 2.95, 0], b: [x(i), 0.65, 0] } });
  return {
    judul: 'Double linked list',
    kode: ['while (head != NULL) {', '    printf("%d\\n", head->data);', '    head = head->next;', '}', 'while (tail != NULL) {', '    printf("%d\\n", tail->data);', '    tail = tail->prev;', '}'],
    benda: {
      ...peta(3, (i) => ({ [`v${i}`]: kotak([x(i) - 1.1, 0], i ? 'prev' : 'NULL', { u: [1.1, 1.1, 0.9], w: 'utama' }), [`d${i}`]: kotak([x(i), 0], (i + 1) * 10, { u: [1.1, 1.1, 0.9], n: `node${i + 1}` }), [`n${i}`]: kotak([x(i) + 1.1, 0], i < 2 ? 'next' : 'NULL', { u: [1.1, 1.1, 0.9], w: 'kedua' }) })),
      ...peta(2, (i) => ({ [`m${i}`]: panah([x(i) + 1.65, 0.28], [x(i + 1) - 1.7, 0.28]), [`k${i}`]: panah([x(i + 1) - 1.65, -0.28], [x(i) + 1.7, -0.28], { w: 'baja' }) })),
      head: kotak([x(0), 3.4], 'head', { u: [1.5, 0.8, 0.6], w: 'selesai' }), ph: panah([x(0), 2.95], [x(0), 0.65]),
      tail: kotak([x(2), 3.4], 'tail', { u: [1.5, 0.8, 0.6], w: 'selesai', v: 0 }), pt: panah([x(2), 2.95], [x(2), 0.65], { v: 0 }), layar: layar([0, -3], [4.4, 0.9, 0.4]),
    },
    langkah: [
      { k: 'Setiap node memiliki dua pointer: next ke node berikutnya dan prev ke node sebelumnya.', b: 1 },
      ...[0, 1, 2].map((i) => ({ k: `Dari depan: head berada di node${i + 1}, data ${(i + 1) * 10} ditampilkan.${i < 2 ? ' Setelah itu head mengikuti next.' : ' Setelah itu next berisi NULL.'}`, b: 2, f: [{ ...pindah(i, 'head', 'ph'), ...(i && { [`d${i - 1}`]: { w: 'muda' } }) }, { [`d${i}`]: { w: 'sorot' }, layar: { t: [10, 20, 30].slice(0, i + 1).join(' ') } }] })),
      { k: 'Sekarang dibaca dari belakang. tail menunjuk ke node terakhir.', b: 5, f: [{ d2: { w: 'muda' }, head: { v: 0 }, ph: { v: 0 }, layar: { t: '' } }, { tail: { v: 1 }, pt: { v: 1 } }] },
      ...[2, 1, 0].map((i) => ({ k: `Dari belakang: tail berada di node${i + 1}, data ${(i + 1) * 10} ditampilkan.${i ? ' Setelah itu tail mengikuti prev.' : ' Setelah itu prev berisi NULL, jadi berhenti.'}`, b: 6, f: [{ ...pindah(i, 'tail', 'pt'), ...(i < 2 && { [`d${i + 1}`]: { w: 'muda' } }) }, { [`d${i}`]: { w: 'sorot' }, layar: { t: [30, 20, 10].slice(0, 3 - i).join(' ') } }] })),
      { k: 'Single linked list hanya bisa dibaca maju. Double linked list bisa maju dan mundur, tetapi memakai memori lebih banyak.', b: 8, f: [{ d0: { w: 'muda' } }] },
    ],
  };
})();

export const ADEGAN = {
  'tukar-gelas': tukarGelas, 'buat-kopi': buatKopi,
  urutan, percabangan, perulangan,
  variabel, 'tipe-data': tipeData, 'sisa-bagi': sisaBagi,
  'if-else': ifElse, switch: pilihSwitch,
  for: ulangFor, while: ulangWhile, 'do-while': ulangDoWhile, break: pakaiBreak, continue: pakaiContinue,
  'perulangan-bersarang': bersarang,
  array: aksesArray, 'nilai-maksimum': nilaiMaksimum, 'bubble-sort': bubbleSort, 'array-2d': array2d, 'array-3d': array3d,
  fungsi,
  struct: struktur, 'array-struct': arrayStruct,
  pointer: penunjuk, 'pointer-array': penunjukArray, 'pointer-ganda': penunjukGanda,
  stack: tumpukan, queue: antrean,
  'linked-list': senarai, 'double-linked-list': senaraiGanda,
};
