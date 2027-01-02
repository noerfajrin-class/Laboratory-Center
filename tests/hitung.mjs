// Jalankan: node tests/hitung.mjs
import { readFileSync } from 'node:fs';
import { denganVersi } from '../versi.mjs';
import assert from 'node:assert/strict';
import { bentangan, borTap, bubut, frais, jangkaSorong, miring, penambah, pola, saluran } from '../js/hitung.js';
import { JURUSAN } from '../js/data.js';

const b = bentangan({ p: 100, l: 60, t: 40, tutup: true }, { w: 600, h: 1200 });
assert.equal(b.luas, 24800);
assert.deepEqual([b.lebarPola, b.tinggiPola, b.jumlah], [180, 200, 18]);
assert.equal(bentangan({ p: 100, l: 60, t: 40, tutup: false }, { w: 600, h: 1200 }).luas, 18800);
const m = bubut({ d0: 50, d1: 40, panjang: 80, a: 1, f: 0.2, vc: 30 });
assert.equal(m.langkah, 5);
assert.equal(m.diameter(5), 40);
assert.ok(Math.abs(m.putaran - 190.986) < 0.01 && Math.abs(m.waktu - 10.472) < 0.01);
assert.equal(bubut({ d0: 50, d1: 40, panjang: 80, a: 1.5, f: 0.2, vc: 30 }).langkah, 4);
assert.ok(Math.abs(pola(120, { mesin: 3, susut: 1 }) - 127.26) < 1e-9);
assert.deepEqual(jangkaSorong(24.35), { ukuran: 24.35, utama: 24, nonius: 7 });
assert.deepEqual(jangkaSorong(23.999999), { ukuran: 24, utama: 24, nonius: 0 });
assert.equal(borTap({ ulir: '8', tebal: 15, vc: 25 }).bor, 6.75);
const hampir = (a, b) => assert.ok(Math.abs(a - b) < 0.01 * b, `${a} vs ${b}`);
hampir(borTap({ ulir: 10, tebal: 15, vc: 25 }).putaran, 936.2);
const fr = frais({ d: 50, z: 4, vc: 30, fz: 0.1, panjang: 120 });
hampir(fr.gerak, 76.39); hampir(fr.waktu, 2.225);
hampir(miring({ t: 80, sudut: 2 }), 2.794);
// Tuangan 120 x 80 x 40: V = 384000, A = 35200, M = 10,909, D = 78,55.
const pn = penambah({ p: 120, l: 80, t: 40 });
hampir(pn.modulus, 10.909); hampir(pn.diameter, 78.55);
// Modulus silinder H = D dihitung ulang dari isi dan luasnya.
hampir(pn.isi / (1.5 * Math.PI * pn.diameter ** 2), pn.perlu);
// 10 kg, 7 g/cm3 = 1428,6 cm3; v = 1,7155 m/detik; A = 130,1 mm2.
hampir(saluran({ massa: 10, rapat: 7, waktu: 8, tekan: 150, c: 0.8 }).luas, 130.1);
// Angka pada "contoh hitungan" di me.js, fe.js, dan de.js.
assert.equal(bubut({ d0: 60, d1: 52, panjang: 80, a: 2, f: 0.2, vc: 30 }).langkah, 2);
hampir(frais({ d: 80, z: 6, vc: 40, fz: 0.1, panjang: 100 }).gerak, 95.5);
hampir(pola(80, { mesin: 2, susut: 2 }), 85.68);
hampir(miring({ t: 100, sudut: 1 }), 1.7455);
hampir(saluran({ massa: 4, rapat: 2.4, waktu: 5, tekan: 100, c: 0.8 }).luas, 297.5);
hampir(penambah({ p: 100, l: 100, t: 50 }).diameter, 90);
assert.equal(bentangan({ p: 80, l: 50, t: 30, tutup: true }, { w: 600, h: 1200 }).luas, 15800);
assert.deepEqual(JURUSAN.map((j) => j.kode), ['AE', 'DE', 'FE', 'ME']);
for (const j of JURUSAN) assert.equal(j.lab.flatMap((l) => l.praktikum || []).length, 1, j.kode);
for (const j of JURUSAN) for (const l of j.lab) for (const p of l.praktikum || []) assert.ok(p.berkas && p.modul.length, p.id);
const index = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const tanpaWarna = (h) => h.replace(/warna\.css[^"]*/, 'warna.css');
assert.equal(tanpaWarna(index), tanpaWarna(denganVersi(index)), 'Jalankan `node versi.mjs` dulu');
console.log('Semua uji lulus');
