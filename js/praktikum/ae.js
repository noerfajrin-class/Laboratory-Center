import { TOPIK, programC } from './ae-materi.js';

const ASAL = 'https://onecompiler.com';
const aman = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const rapikan = (s) => s.trim().replace(/\s+/g, ' ').toLowerCase();

function gambarDiagram(d, aktif) {
  const bentuk = ({ id, jenis, x, y, teks, w }) => {
    const h = jenis === 'kondisi' ? 56 : 32;
    const isi = jenis === 'kondisi'
      ? `<polygon points="${x},${y - h / 2} ${x + w / 2},${y} ${x},${y + h / 2} ${x - w / 2},${y}"/>`
      : `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${jenis === 'ujung' ? 16 : 4}"/>`;
    return `<g class="simpul${id === aktif ? ' aktif' : ''}">${isi}<text x="${x}" y="${y + 4.5}" text-anchor="middle">${aman(teks)}</text></g>`;
  };
  return `<svg viewBox="0 0 ${d.w} ${d.h}" role="img" aria-label="Diagram alir program">
    <defs><marker id="panah" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 8 4 0 8z"/></marker></defs>
    ${d.garis.map((g) => `<polyline points="${g.titik.map((t) => t.join(',')).join(' ')}" marker-end="url(#panah)"/>${g.label ? `<text class="label" x="${g.lx}" y="${g.ly}">${g.label}</text>` : ''}`).join('')}
    ${d.simpul.map(bentuk).join('')}</svg>`;
}

export function pasang(wadah) {
  const bagian = [...new Set(TOPIK.map((t) => t.bagian))];
  wadah.innerHTML = `
    <p class="pengantar">Baca materinya, prediksi keluaran program, lalu telusuri alurnya langkah demi langkah.</p>
    <div class="topik">${bagian.map((b) => `<div><span>${b}</span>${TOPIK.filter((t) => t.bagian === b).map((t) =>
      `<button type="button" data-topik="${t.id}" aria-pressed="false">${t.nama}</button>`).join('')}</div>`).join('')}</div>
    <div class="isi-topik"></div>`;
  const isi = wadah.querySelector('.isi-topik');
  let lepas = null;

  function buka(t) {
    lepas?.();
    wadah.querySelectorAll('[data-topik]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.topik === t.id)));
    isi.innerHTML = `
      <section class="bacaan"><h2>${t.nama}</h2>${t.teks}</section>
      <form class="atur" novalidate>${t.kontrol.map((k) => (k.jenis === 'cek'
        ? `<label class="baris-cek"><input type="checkbox" name="${k.id}" ${k.nilai ? 'checked' : ''}> ${k.label}</label>`
        : `<label class="baris"><span>${k.label}</span><output data-untuk="${k.id}"></output><input type="range" name="${k.id}" min="${k.min}" max="${k.max}" value="${k.nilai}"></label>`)).join('')}</form>
      <form class="soal" novalidate>
        <h2>Prediksi dulu, lalu periksa</h2>
        <label>Apa keluaran program di bawah ini? Kosongkan jika menurutmu tidak ada keluaran.<span class="jawab"><input name="jawaban" autocomplete="off" spellcheck="false"></span></label>
        <button type="submit">Periksa jawaban</button>
        <div class="umpan" aria-live="polite" hidden></div>
      </form>
      <section class="telusur">
        <h2>Telusuri alur</h2>
        <div class="dua"><ol class="kode"></ol><div class="diagram"></div></div>
        <p class="keterangan" aria-live="polite"></p>
        <dl class="memori"></dl>
        <div class="tombol"><button type="button" class="sekunder" data-aksi="mundur">Mundur</button><button type="button" data-aksi="maju">Maju</button><button type="button" class="sekunder" data-aksi="ulang">Ulangi</button></div>
      </section>
      <section class="coba">
        <h2>Coba kodenya</h2>
        <p>Editor ini memakai layanan OneCompiler, jadi perlu sambungan internet.</p>
        <div class="tombol"><button type="button" data-aksi="editor">Buka kode ini di editor</button><button type="button" class="sekunder" data-aksi="salin">Salin kode</button></div>
        <p class="status" aria-live="polite"></p>
        <div class="editor"></div>
        <h3>Latihan</h3><ol>${t.latihan.map((l) => `<li>${l}</li>`).join('')}</ol><p>${t.uji}</p>
      </section>`;
    const $ = (s) => isi.querySelector(s);
    const atur = $('.atur');
    const soal = $('.soal');
    let langkah = [];
    let ke = 0;
    let bingkai = null;
    let kodeTerbuka = '';

    const nilai = () => Object.fromEntries(t.kontrol.map((k) => [k.id, k.jenis === 'cek' ? atur.elements[k.id].checked : Number(atur.elements[k.id].value)]));
    function tampil() {
      const v = nilai();
      const s = langkah[ke];
      $('.kode').innerHTML = t.kode(v).map((b, i) => `<li${i + 1 === s.b ? ' class="aktif"' : ''}><code>${aman(b)}</code></li>`).join('');
      $('.diagram').innerHTML = gambarDiagram(typeof t.diagram === 'function' ? t.diagram(v) : t.diagram, s.n);
      $('.keterangan').textContent = `Langkah ${ke + 1} dari ${langkah.length}: ${s.k}`;
      $('.memori').innerHTML = Object.entries(s.v).map(([n, x]) => `<div><dt>${n}</dt><dd>${x}</dd></div>`).join('') + `<div class="keluaran"><dt>Keluaran</dt><dd>${s.o ? aman(s.o) : 'belum ada'}</dd></div>`;
      $('[data-aksi=mundur]').disabled = ke === 0;
      $('[data-aksi=maju]').disabled = ke === langkah.length - 1;
    }
    function mulai() {
      const v = nilai();
      t.kontrol.forEach((k) => { if (k.jenis !== 'cek') atur.querySelector(`[data-untuk="${k.id}"]`).textContent = v[k.id]; });
      langkah = t.telusur(v);
      ke = 0;
      tampil();
    }
    const kirimKode = () => bingkai?.contentWindow.postMessage({ eventType: 'populateCode', language: 'c', files: [{ name: 'Main.c', content: kodeTerbuka }] }, ASAL);

    atur.addEventListener('submit', (e) => e.preventDefault());
    atur.addEventListener('input', () => { mulai(); soal.elements.jawaban.value = ''; $('.umpan').hidden = true; });
    soal.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = nilai();
      const benar = rapikan(soal.elements.jawaban.value) === rapikan(t.telusur(v).at(-1).o);
      const u = $('.umpan');
      u.hidden = false;
      u.className = `umpan ${benar ? 'benar' : 'salah'}`;
      u.textContent = benar ? 'Benar. Ubah nilainya, lalu coba prediksi lagi.' : t.petunjuk(v);
    });
    isi.onclick = async (e) => {
      const aksi = e.target.closest('[data-aksi]')?.dataset.aksi;
      if (!aksi) return;
      if (aksi === 'maju' && ke < langkah.length - 1) { ke += 1; tampil(); }
      if (aksi === 'mundur' && ke > 0) { ke -= 1; tampil(); }
      if (aksi === 'ulang') { ke = 0; tampil(); }
      if (aksi === 'editor') {
        kodeTerbuka = programC(t, nilai());
        if (bingkai) { kirimKode(); return; }
        bingkai = document.createElement('iframe');
        bingkai.title = 'Editor kode C';
        bingkai.src = `${ASAL}/embed/c?hideNew=true&hideTitle=true&hideLanguageSelection=true&listenToEvents=true`;
        bingkai.addEventListener('load', () => setTimeout(kirimKode, 800));
        $('.editor').append(bingkai);
        $('.status').textContent = 'Jika editor masih menampilkan kode lain, tekan tombol Buka kode ini di editor sekali lagi.';
      }
      if (aksi === 'salin') {
        try { await navigator.clipboard.writeText(programC(t, nilai())); $('.status').textContent = 'Kode sudah disalin.'; }
        catch { $('.status').textContent = 'Kode tidak bisa disalin otomatis. Pilih teks kodenya, lalu salin manual.'; }
      }
    };
    lepas = () => { isi.onclick = null; };
    mulai();
  }

  wadah.querySelector('.topik').addEventListener('click', (e) => {
    const b = e.target.closest('[data-topik]');
    if (b) buka(TOPIK.find((t) => t.id === b.dataset.topik));
  });
  buka(TOPIK[0]);
  return () => lepas?.();
}
