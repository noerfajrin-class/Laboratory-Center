// Memberi nomor versi pada CSS dan JavaScript di index.html berdasarkan isinya.
// Jalankan `node versi.mjs` sebelum commit setiap kali berkas di css/ atau js/ berubah.
// css/warna.css boleh diubah tanpa menjalankan perintah ini; warnanya tampil paling lama 10 menit kemudian.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const akar = new URL('./', import.meta.url);
const v = (berkas) => `${berkas}?v=${createHash('sha256').update(readFileSync(new URL(berkas, akar))).digest('hex').slice(0, 8)}`;

export function denganVersi(html) {
  const js = ['js', 'js/praktikum'].flatMap((d) => readdirSync(new URL(d, akar)).filter((n) => n.endsWith('.js')).sort().map((n) => `${d}/${n}`));
  const imports = { three: './vendor/three/three.module.min.js', ...Object.fromEntries(js.map((b) => [`./${b}`, `./${v(b)}`])) };
  return html
    .replace(/<script type="importmap">[\s\S]*?<\/script>/, `<script type="importmap">\n${JSON.stringify({ imports }, null, 2)}\n  </script>`)
    .replace(/(href=")(css\/[\w-]+\.css)[^"]*/g, (_, a, b) => a + v(b))
    .replace(/(<script type="module" src=")[^"]*/, `$1${v('js/app.js')}`);
}

if (process.argv[1]?.endsWith('versi.mjs')) {
  const index = new URL('index.html', akar);
  writeFileSync(index, denganVersi(readFileSync(index, 'utf8')));
}
