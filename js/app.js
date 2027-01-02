import { JURUSAN } from './data.js';

const $ = (id) => document.getElementById(id);
const content = $('content');
const sidebar = $('sidebar');
const toggle = $('menu-toggle');
const CEK = '<span class="cek" role="img" aria-label="Sudah bisa diakses" title="Sudah bisa diakses">✓</span>';

const url = (...bagian) => '#/' + bagian.join('/');
const modulLab = (lab) => lab.modul || [];
let bersihkan = null;
let urutan = 0;

// Isi modul hanya tampil di sidebar saat modulnya sedang dibuka.
function gambarMenu(j, l, m, b) {
  document.body.classList.toggle('tanpa-menu', !j);
  $('nav-jurusan').innerHTML = JURUSAN.map((x) =>
    `<a href="${url(x.id)}" title="${x.nama}"${x === j ? ' aria-current="true"' : ''}>${x.kode}</a>`).join('');
  const tanda = (ya) => (ya ? ' aria-current="page"' : '');
  const menuIsi = (x, y) => (y !== m ? '' : `<ul>${y.isi.map((z) =>
    `<li><a class="nav-isi" href="${url(j.id, x.id, y.id, z.id)}"${tanda(z === b)}>${z.nama}</a></li>`).join('')}</ul>`);
  sidebar.innerHTML = !j ? '' : `<p class="judul-menu">${j.nama}</p><ul>${j.lab.map((x) => {
    const daftar = modulLab(x).map((y) => `<li><a class="nav-modul" href="${url(j.id, x.id, y.id)}"${tanda(y === m && !b)}>${CEK}<span>${y.nama}</span></a>${menuIsi(x, y)}</li>`).join('');
    return `<li><a class="nav-lab" href="${url(j.id, x.id)}"${tanda(x === l && !m)}>${x.nama}</a>${daftar ? `<ul>${daftar}</ul>` : ''}</li>`;
  }).join('')}</ul>`;
}

const remah = (...item) =>
  `<p class="remah"><a href="#/">Dashboard</a>${item.map(([t, h]) => ` / ${h ? `<a href="${h}">${t}</a>` : t}`).join('')}</p>`;

async function dashboard(nomor) {
  content.innerHTML = `
    <h1 class="tersembunyi">Laboratorium virtual untuk mahasiswa tingkat 1</h1>
    <section class="panggung-utama" aria-label="Animasi 3D isi laboratorium">
      <div class="petak-animasi"></div>
      <button type="button" class="jeda" hidden>Jeda animasi</button>
    </section>
    <div class="kartu-jurusan">${JURUSAN.map((j) => `<a href="${url(j.id)}"><strong>Jurusan ${j.kode}</strong><span>${j.nama}</span></a>`).join('')}</div>`;
  try {
    const { pasangAnimasi } = await import('./animasi.js');
    if (nomor === urutan) bersihkan = pasangAnimasi(content.querySelector('.panggung-utama'));
  } catch (e) {
    console.error(e);
    if (nomor === urutan) content.querySelector('.panggung-utama').innerHTML = '<p>Animasi 3D tidak bisa ditampilkan di peramban ini. Pilih jurusan di bawah untuk membuka modulnya.</p>';
  }
}

function halamanJurusan(j) {
  content.innerHTML = `${remah([j.kode])}<h1>${j.nama}</h1>
    <ul class="kisi">${j.lab.map((l) => {
      const n = modulLab(l).length;
      return `<li><a class="kotak${n ? '' : ' kosong'}" href="${url(j.id, l.id)}"><strong>${l.nama}</strong><span>${n ? `${CEK}${n} modul` : 'Belum ada modul'}</span></a></li>`;
    }).join('')}</ul>`;
}

function halamanLab(j, l) {
  const daftar = modulLab(l);
  content.innerHTML = `${remah([j.kode, url(j.id)], [l.nama])}<h1>${l.nama}</h1>
    ${daftar.length ? `<ul class="kisi">${daftar.map((m) => `<li><a class="kotak" href="${url(j.id, l.id, m.id)}"><strong>${m.nama}</strong><span>${CEK}Modul</span></a></li>`).join('')}</ul>`
      : `<p>Modul untuk laboratorium ini belum diisi.</p><p><a href="${url(j.id)}">Lihat laboratorium lain di ${j.kode}</a></p>`}`;
}

function halamanModul(j, l, m) {
  content.innerHTML = `${remah([j.kode, url(j.id)], [l.nama, url(j.id, l.id)], [m.nama])}<h1>${m.nama}</h1>
    <ol class="daftar-bab">${m.isi.map((b) => `<li><a href="${url(j.id, l.id, m.id, b.id)}"><strong>${b.nama}</strong><span>${b.bagian}</span></a></li>`).join('')}</ol>`;
}

async function halamanIsi(j, l, m, b, nomor) {
  const ke = m.isi.indexOf(b);
  const pindah = (x, teks) => (x ? `<a href="${url(j.id, l.id, m.id, x.id)}">${teks}: ${x.nama}</a>` : '<span></span>');
  content.innerHTML = `${remah([j.kode, url(j.id)], [l.nama, url(j.id, l.id)], [m.nama, url(j.id, l.id, m.id)], [b.nama])}<h1>${m.nama}</h1><div id="modul"><p>Memuat modul…</p></div>
    <nav class="pindah" aria-label="Bagian lain">${pindah(m.isi[ke - 1], 'Sebelumnya')}${pindah(m.isi[ke + 1], 'Berikutnya')}</nav>`;
  const wadah = $('modul');
  try {
    const berkas = await import(`./praktikum/${m.berkas}.js`);
    if (nomor !== urutan) return;
    wadah.innerHTML = '';
    bersihkan = berkas.pasang(wadah, b.id) || null;
  } catch (e) {
    console.error(e);
    if (nomor === urutan) wadah.innerHTML = '<p class="umpan salah">Modul gagal dimuat. Muat ulang halaman, atau coba peramban lain yang mendukung WebGL.</p>';
  }
}

function tutupMenu() {
  document.body.classList.remove('menu-buka');
  toggle.setAttribute('aria-expanded', 'false');
}

function rute() {
  const nomor = ++urutan;
  if (bersihkan) { bersihkan(); bersihkan = null; }
  const [idJ, idL, idM, idB] = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const j = JURUSAN.find((x) => x.id === idJ);
  const l = j?.lab.find((x) => x.id === idL);
  const m = l && modulLab(l).find((x) => x.id === idM);
  // Alamat lama belum memuat nama modul, misalnya #/ae/komputer-informatika/if.
  const lama = l && !m && modulLab(l).find((x) => x.isi.some((y) => y.id === idM));
  if (lama) { location.replace(url(j.id, l.id, lama.id, idM)); return; }
  const b = m?.isi.find((x) => x.id === idB);
  gambarMenu(j, l, m, b);
  if (!idJ) dashboard(nomor);
  else if (!j || (idL && !l) || (idM && !m) || (idB && !b)) content.innerHTML = '<h1>Halaman tidak ditemukan</h1><p><a href="#/">Kembali ke dashboard</a></p>';
  else if (b) halamanIsi(j, l, m, b, nomor);
  else if (m) halamanModul(j, l, m);
  else if (l) halamanLab(j, l);
  else halamanJurusan(j);
  const judul = b?.nama || m?.nama || l?.nama || j?.kode;
  document.title = judul ? `${judul} | Laboratory Center` : 'Laboratory Center';
  tutupMenu();
  window.scrollTo(0, 0);
}

toggle.addEventListener('click', () => {
  const buka = document.body.classList.toggle('menu-buka');
  toggle.setAttribute('aria-expanded', String(buka));
});
$('backdrop').addEventListener('click', tutupMenu);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') tutupMenu(); });
window.addEventListener('hashchange', rute);
rute();
