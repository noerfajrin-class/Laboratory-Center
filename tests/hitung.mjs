// Jalankan: node tests/hitung.mjs
import assert from 'node:assert/strict';
import { bentangan, bubut, pola } from '../js/hitung.js';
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
assert.deepEqual(JURUSAN.map((j) => j.kode), ['AE', 'DE', 'ME', 'FE']);
for (const j of JURUSAN) assert.equal(j.lab.flatMap((l) => l.praktikum || []).filter((p) => p.modul).length, 1, j.kode);
console.log('Semua uji lulus');
