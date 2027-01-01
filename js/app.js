import { JURUSAN } from './data.js';

const content = document.getElementById('content');
const sidebar = document.getElementById('sidebar');
const toggle = document.getElementById('menu-toggle');
const CEK = '<span class="cek" role="img" aria-label="Sudah bisa diakses" title="Sudah bisa diakses">✓</span>';

const aktif = (lab) => (lab.praktikum || []).filter((p) => p.modul);
const url = (...bagian) => '#/' + bagian.join('/');
let bersihkan = null;
let urutan = 0;

function itemLab(j, lab) {
  const daftar = aktif(lab).map((p) =>
    `<li><a class="nav-praktikum" href="${url(j.id, lab.id, p.id)}">${CEK}<span>${p.nama}</span></a></li>`).join('');
  return `<li><a class="nav-lab" href="${url(j.id, lab.id)}">${lab.nama}</a>${daftar ? `<ul>${daftar}</ul>` : ''}</li>`;
}

function gambarMenu() {
  sidebar.innerHTML = `<a class="nav-home" href="#/">Dashboard</a>` + JURUSAN.map((j) => `
    <details data-jurusan="${j.id}">
      <summary><strong>${j.kode}</strong><span>${j.nama}</span></summary>
      <ul>${j.lab.map((l) => itemLab(j, l)).join('')}</ul>
    </details>`).join('');
}

function tandaiMenu(idJurusan) {
  const hash = location.hash || '#/';
  sidebar.querySelectorAll('a').forEach((a) => {
    if (a.getAttribute('href') === hash) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  const d = sidebar.querySelector(`details[data-jurusan="${idJurusan}"]`);
  if (d) d.open = true;
}

function remah(...item) {
  return `<p class="remah"><a href="#/">Dashboard</a>${item.map(([t, h]) => ` / ${h ? `<a href="${h}">${t}</a>` : t}`).join('')}</p>`;
}

function dashboard() {
  content.innerHTML = `
    <h1>Laboratorium virtual</h1>
    <p class="pengantar">Untuk mahasiswa semester 1 yang sedang membangun dasar di jurusannya. Baca konsepnya, amati modelnya, lalu uji pemahamanmu.</p>
    <p class="pengantar">Pilih jurusan untuk melihat laboratoriumnya. Tanda ${CEK} berarti praktikum sudah bisa diakses.</p>
    <div class="kartu-grid">${JURUSAN.map((j) => {
      const siap = j.lab.flatMap(aktif);
      return `<a class="kartu kartu-${j.id}" href="${url(j.id)}">
        <span class="kode">${j.kode}</span>
        <span class="nama">${j.nama}</span>
        ${siap.map((p) => `<span class="siap">${CEK}${p.nama}</span>`).join('')}
      </a>`;
    }).join('')}</div>`;
}

function halamanJurusan(j) {
  content.innerHTML = `${remah([j.kode])}<h1>${j.kode}: ${j.nama}</h1>
    <ul class="daftar-lab">${j.lab.map((l) => {
      const siap = aktif(l);
      return `<li><a class="judul-lab" href="${url(j.id, l.id)}">${l.nama}</a>
        ${siap.length ? siap.map((p) => `<a class="tautan-praktikum" href="${url(j.id, l.id, p.id)}">${CEK}${p.nama}</a>`).join('')
          : '<span class="belum">Belum ada isi</span>'}</li>`;
    }).join('')}</ul>`;
}

function halamanLab(j, l) {
  const siap = aktif(l);
  content.innerHTML = `${remah([j.kode, url(j.id)], [l.nama])}<h1>${l.nama}</h1>
    ${siap.length ? `<ul class="daftar-lab">${siap.map((p) => `<li><a class="tautan-praktikum" href="${url(j.id, l.id, p.id)}">${CEK}${p.nama}</a></li>`).join('')}</ul>`
      : `<p>Praktikum untuk laboratorium ini belum diisi.</p><p><a href="${url(j.id)}">Lihat laboratorium lain di ${j.kode}</a></p>`}`;
}

async function halamanPraktikum(j, l, p, nomor) {
  content.innerHTML = `${remah([j.kode, url(j.id)], [l.nama, url(j.id, l.id)], [p.nama])}<h1>${p.nama}</h1><div id="modul"><p>Memuat praktikum…</p></div>`;
  const wadah = document.getElementById('modul');
  try {
    const modul = await import(`./praktikum/${p.modul}.js`);
    if (nomor !== urutan) return;
    wadah.innerHTML = '';
    bersihkan = modul.pasang(wadah) || null;
  } catch (e) {
    console.error(e);
    if (nomor === urutan) wadah.innerHTML = '<p class="umpan salah">Praktikum gagal dimuat. Muat ulang halaman, atau coba peramban lain yang mendukung WebGL.</p>';
  }
}

function tutupMenu() {
  document.body.classList.remove('menu-buka');
  toggle.setAttribute('aria-expanded', 'false');
}

function rute() {
  const nomor = ++urutan;
  if (bersihkan) { bersihkan(); bersihkan = null; }
  const [idJ, idL, idP] = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const j = JURUSAN.find((x) => x.id === idJ);
  const l = j?.lab.find((x) => x.id === idL);
  const p = l && aktif(l).find((x) => x.id === idP);
  if (!idJ) dashboard();
  else if ((idP && !p) || (idL && !l) || !j) content.innerHTML = '<h1>Halaman tidak ditemukan</h1><p><a href="#/">Kembali ke dashboard</a></p>';
  else if (p) halamanPraktikum(j, l, p, nomor);
  else if (l) halamanLab(j, l);
  else halamanJurusan(j);
  const judul = p?.nama || l?.nama || j?.kode;
  document.title = judul ? `${judul} | Laboratory Center` : 'Laboratory Center';
  tandaiMenu(idJ);
  tutupMenu();
  window.scrollTo(0, 0);
}

toggle.addEventListener('click', () => {
  const buka = document.body.classList.toggle('menu-buka');
  toggle.setAttribute('aria-expanded', String(buka));
});
document.getElementById('backdrop').addEventListener('click', tutupMenu);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') tutupMenu(); });
window.addEventListener('hashchange', rute);
gambarMenu();
rute();
