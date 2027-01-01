// Jalankan: node tests/ae.mjs (perlu gcc). Mencocokkan penelusuran dengan keluaran program C.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { TOPIK, programC } from '../js/praktikum/ae-materi.js';

const dir = mkdtempSync(join(tmpdir(), 'ae-'));
const pilihan = { if: [0, 59, 60, 69, 70, 79, 80, 100] };
let jumlah = 0;
try {
  for (const t of TOPIK) {
    const [angka, cek] = t.kontrol;
    const daftar = pilihan[t.id] || Array.from({ length: angka.max - angka.min + 1 }, (_, i) => angka.min + i);
    for (const a of daftar) for (const c of cek ? [true, false] : [null]) {
      const v = { [angka.id]: a, ...(cek && { [cek.id]: c }) };
      writeFileSync(join(dir, 'a.c'), programC(t, v));
      execFileSync('gcc', ['-o', join(dir, 'a'), join(dir, 'a.c')]);
      const langkah = t.telusur(v);
      assert.equal(langkah.at(-1).o, execFileSync(join(dir, 'a')).toString(), `${t.id} ${JSON.stringify(v)}`);
      const d = typeof t.diagram === 'function' ? t.diagram(v) : t.diagram;
      const baris = t.kode(v).length;
      for (const l of langkah) assert.ok(d.simpul.some((s) => s.id === l.n) && l.b >= 1 && l.b <= baris, `${t.id} ${l.n}`);
      jumlah += 1;
    }
  }
} finally { rmSync(dir, { recursive: true, force: true }); }
console.log(`${jumlah} program C cocok dengan penelusuran`);
