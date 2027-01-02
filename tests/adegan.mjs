// Memeriksa animasi 3D di materi: node tests/adegan.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { ADEGAN, hitungKeadaan } from '../js/praktikum/adegan.js';

const akar = new URL('../', import.meta.url);
const akhir = (id) => hitungKeadaan(ADEGAN[id]).at(-1).fase.at(-1);

// Setiap animasi dipasang tepat satu kali, dan setiap bab punya animasi.
const dipasang = [];
for (const f of readdirSync(new URL('materi/algoritma/', akar)).filter((x) => /^bab-.*html$/.test(x))) {
  const ada = [...readFileSync(new URL(`materi/algoritma/${f}`, akar), 'utf8').matchAll(/data-adegan="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(ada.length, `${f} belum punya animasi`);
  dipasang.push(...ada);
}
assert.deepEqual([...dipasang].sort(), Object.keys(ADEGAN).sort());

// Baris kode yang ditunjuk ada, dan angka di semua posisi benar-benar angka.
for (const [id, a] of Object.entries(ADEGAN)) for (const l of hitungKeadaan(a)) {
  assert.ok(l.k, `${id}: langkah tanpa keterangan`);
  for (const b of [l.b ?? []].flat()) assert.ok(!a.kode || b === 0 || a.kode[b - 1], `${id}: baris ${b}`);
  for (const s of l.fase) for (const x of Object.values(s)) assert.ok((x.p || [...x.a, ...x.b]).every(Number.isFinite), id);
}

// Hasil akhir sama dengan hasil programnya.
assert.deepEqual([akhir('tukar-gelas').a.w, akhir('tukar-gelas').b.w, akhir('tukar-gelas').c.isi], ['teh', 'susu', 0]);
assert.deepEqual(ADEGAN['bubble-sort'].hasil, [5, 17, 21, 22, 32]);
const hasil = { urutan: '20', perulangan: '1 2 3 4 5', variabel: '12', 'sisa-bagi': String(14 % 4), for: '1 2 3 4', while: '1 2 3', 'do-while': '6', break: '120', array: '80 75 90 65 85', 'pointer-array': '1 5 7 2 10', 'pointer-ganda': '175', stack: '30', queue: '10', 'linked-list': '10 20 30', 'double-linked-list': '30 20 10' };
for (const [id, t] of Object.entries(hasil)) assert.equal(akhir(id).layar.t, t, id);
assert.equal(akhir('nilai-maksimum').max.t, '55');
assert.equal(akhir('fungsi').h.t, String(2 ** 3));
assert.equal(akhir('continue').r.t, String((70 + 80 + 60 + 90 + 75) / 5));
assert.deepEqual([akhir('pointer').x.t, akhir('pointer').y.t], ['123', '89']);
console.log(`${dipasang.length} animasi di 12 bab sesuai`);
