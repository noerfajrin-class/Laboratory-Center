// Jalankan: node tests/materi.mjs (perlu gcc). Memastikan semua program C di materi bisa dikompilasi.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { JURUSAN } from '../js/data.js';

const akar = new URL('../', import.meta.url);
const dir = new URL('materi/algoritma/', akar);
const modul = JURUSAN[0].lab[0].praktikum[0].modul.filter((m) => m.bagian === 'Materi').map((m) => `${m.id}.html`);
assert.deepEqual(readdirSync(dir).filter((n) => n.endsWith('.html')).sort(), [...modul].sort(), 'daftar bab di js/data.js harus sama dengan berkasnya');
let jumlah = 0;
for (const berkas of modul) {
  const html = readFileSync(new URL(berkas, dir), 'utf8');
  for (const [, gambar] of html.matchAll(/src="([^"]+)"/g)) assert.ok(existsSync(new URL(gambar, akar)), gambar);
  for (const [, isi] of html.matchAll(/data-program><code>([\s\S]*?)<\/code>/g)) {
    const kode = isi.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    try { execFileSync('gcc', ['-std=c11', '-Werror=format', '-Werror=implicit-function-declaration', '-x', 'c', '-', '-o', '/dev/null', '-lm'], { input: kode, stdio: ['pipe', 'ignore', 'pipe'] }); }
    catch (e) { assert.fail(`${berkas}:\n${kode}\n${e.stderr}`); }
    jumlah += 1;
  }
}
console.log(`${jumlah} program C di materi lolos kompilasi`);
