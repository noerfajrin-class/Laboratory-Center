// Menampilkan bab dari materi/algoritma/. Isi bab cukup diubah di berkas HTML-nya.
// <div class="animasi" data-adegan="nama"> menjadi animasi 3D dari adegan.js.
// Blok <pre class="kode" data-program> otomatis mendapat tombol untuk menyalin dan mencoba kodenya.
import { pasangEditor } from './editor.js';
import { pasangAnimasiMateri } from './pemutar.js';

const aman = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const POLA = /(\/\/.*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|\b(auto|break|case|char|const|continue|default|do|double|else|enum|extern|float|for|goto|if|int|long|register|return|short|signed|sizeof|static|struct|switch|typedef|union|unsigned|void|volatile|while|bool)\b/g;

// Memberi warna pada komentar, teks dalam tanda kutip, dan kata kunci.
function warnai(kode) {
  let hasil = '';
  let akhir = 0;
  for (const m of kode.matchAll(POLA)) {
    const kelas = m[1] ? 'komentar' : m[2] ? 'kutip' : 'kunci';
    hasil += `${aman(kode.slice(akhir, m.index))}<span class="${kelas}">${aman(m[0])}</span>`;
    akhir = m.index + m[0].length;
  }
  return hasil + aman(kode.slice(akhir));
}

export function pasangMateri(wadah, berkas) {
  let batal = false;
  let hapusAnimasi = () => {};
  wadah.innerHTML = '<p>Memuat materi…</p>';
  (async () => {
    const r = await fetch(berkas, { cache: 'no-cache' });
    if (!r.ok) throw new Error(`${berkas}: ${r.status}`);
    const teks = await r.text();
    if (batal) return;
    wadah.innerHTML = `<article class="bacaan materi">${teks}</article>`;
    hias(wadah.firstElementChild);
    hapusAnimasi = pasangAnimasiMateri(wadah);
  })().catch((e) => {
    console.error(e);
    if (!batal) wadah.innerHTML = '<p class="umpan salah">Materi gagal dimuat. Periksa sambungan internet, lalu muat ulang halaman.</p>';
  });
  wadah.onclick = klik;
  return () => { batal = true; wadah.onclick = null; hapusAnimasi(); };
}

function hias(artikel) {
  artikel.querySelectorAll('.kode code').forEach((c) => { c.innerHTML = warnai(c.textContent); });
  artikel.querySelectorAll('.kode, .keluaran-program, .tabel').forEach((x) => { x.tabIndex = 0; });
  artikel.querySelectorAll('[data-program]').forEach((p) => {
    p.insertAdjacentHTML('afterend', `<div class="tombol"><button type="button" class="sekunder" data-aksi="coba">Coba di editor</button><button type="button" class="sekunder" data-aksi="salin">Salin kode</button></div>`);
  });
  artikel.querySelector('textarea')?.insertAdjacentHTML('beforebegin', '<p class="catatan">Jawaban di halaman ini tidak tersimpan. Salin jawaban Anda, lalu kumpulkan lewat Classroom.</p>');
  const sub = [...artikel.querySelectorAll('h3')];
  if (sub.length < 3) return;
  const isi = document.createElement('details');
  isi.className = 'daftar-isi';
  isi.innerHTML = '<summary>Isi bab ini</summary><ul></ul>';
  sub.forEach((h, i) => {
    h.tabIndex = -1;
    const li = document.createElement('li');
    li.innerHTML = `<button type="button" data-ke="${i}"></button>`;
    li.firstChild.textContent = h.textContent;
    isi.lastChild.append(li);
  });
  artikel.querySelector('h2').after(isi);
}

async function klik(e) {
  const t = e.target.closest('[data-ke], [data-aksi]');
  if (!t) return;
  if (t.dataset.ke) {
    const h = e.currentTarget.querySelectorAll('h3')[t.dataset.ke];
    h.scrollIntoView();
    h.focus({ preventScroll: true });
    return;
  }
  const baris = t.parentElement;
  const kode = baris.previousElementSibling.textContent;
  if (t.dataset.aksi === 'salin') {
    try { await navigator.clipboard.writeText(kode); t.textContent = 'Kode tersalin'; }
    catch { t.textContent = 'Gagal menyalin'; }
    setTimeout(() => { t.textContent = 'Salin kode'; }, 2000);
    return;
  }
  // Hanya satu editor yang terbuka, supaya halaman tetap ringan.
  const lama = e.currentTarget.querySelector('.editor');
  const sama = lama?.previousElementSibling === baris;
  lama?.remove();
  e.currentTarget.querySelectorAll('[data-aksi=coba]').forEach((b) => { b.textContent = 'Coba di editor'; });
  if (sama) return;
  const wadah = document.createElement('div');
  wadah.className = 'editor';
  wadah.innerHTML = `<p class="catatan">Editor memakai layanan OneCompiler, jadi perlu sambungan internet.${/\bscanf\(/.test(kode) ? ' Setelah menekan Run, ketik masukan di Console, lalu tekan Enter.' : ''}</p>`;
  baris.after(wadah);
  pasangEditor(wadah)(kode);
  t.textContent = 'Tutup editor';
}
