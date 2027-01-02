import * as THREE from 'three';
import { OrbitControls } from '../../vendor/three/OrbitControls.js';

export { THREE };

export const angka = (n, d = 0) => n.toLocaleString('id-ID', { maximumFractionDigits: d });
// Menerima 24800, 24.800, dan 24.800,5 (format Indonesia). Titik tunggal yang
// tidak diikuti tepat tiga angka dibaca sebagai desimal, misalnya 40.4.
export function bacaAngka(teks) {
  let s = teks.trim().replace(/\s/g, '');
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return s === '' ? NaN : Number(s);
}

// Tombol topik di atas praktikum. buka(topik, wadahIsi) boleh mengembalikan fungsi pembersih.
export function pasangTopik(wadah, pengantar, topik, buka) {
  const bagian = [...new Set(topik.map((t) => t.bagian))];
  wadah.innerHTML = `
    <p class="pengantar">${pengantar}</p>
    <div class="topik">${bagian.map((b) => `<div>${b ? `<span>${b}</span>` : ''}${topik.filter((t) => t.bagian === b).map((t) =>
      `<button type="button" data-topik="${t.id}" aria-pressed="false">${t.nama}</button>`).join('')}</div>`).join('')}</div>
    <div class="isi-topik"></div>`;
  const isi = wadah.querySelector('.isi-topik');
  let lepas = null;
  const pilih = (t) => {
    lepas?.();
    wadah.querySelectorAll('[data-topik]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.topik === t.id)));
    lepas = buka(t, isi);
  };
  wadah.querySelector('.topik').addEventListener('click', (e) => {
    const b = e.target.closest('[data-topik]');
    if (b) pilih(topik.find((t) => t.id === b.dataset.topik));
  });
  pilih(topik[0]);
  return () => lepas?.();
}

// Topik berisi bacaan, simulasi, lalu latihan: { id, nama, teks, contoh, simulasi(wadah), latihan: [], uji }
export function topikSimulasi(t, isi) {
  isi.innerHTML = `<section class="bacaan">${t.pelajaran ? `<p class="pelajaran">${t.pelajaran}</p>` : ''}<h2>${t.nama}</h2>${t.teks}${t.contoh ? `<details><summary>Lihat contoh hitungan</summary><p>${t.contoh}</p></details>` : ''}</section><div class="simulasi"></div>
    ${t.latihan ? `<section class="coba"><h2>Latihan</h2><ol>${t.latihan.map((l) => `<li>${l}</li>`).join('')}</ol>${t.uji ? `<p>${t.uji}</p>` : ''}</section>` : ''}`;
  return t.simulasi(isi.querySelector('.simulasi'));
}

export function kerangka(wadah, { tujuan, kontrol, tanya, satuan, catatan, datar = false }) {
  wadah.innerHTML = `
    <p class="pengantar">${tujuan}</p>
    <div class="praktikum">
      <div class="kanvas" role="img" aria-label="${datar ? 'Gambar simulasi' : 'Simulasi 3D'}">${datar ? '' : '<span class="petunjuk-kanvas">Geser untuk memutar, gulir untuk memperbesar</span>'}</div>
      <form class="panel" novalidate>${kontrol.map((k) => k.jenis === 'cek'
        ? `<label class="baris-cek"><input type="checkbox" name="${k.id}" ${k.nilai ? 'checked' : ''}> ${k.label}</label>`
        : k.jenis === 'pilih'
          ? `<label class="baris"><span>${k.label}</span><select name="${k.id}">${k.opsi.map(([n, x]) => `<option value="${n}"${n === k.nilai ? ' selected' : ''}>${x}</option>`).join('')}</select></label>`
        : `<label class="baris"><span>${k.label}</span><output data-untuk="${k.id}"></output>
           <input type="range" name="${k.id}" min="${k.min}" max="${k.max}" step="${k.langkah}" value="${k.nilai}"></label>`).join('')}
      </form>
    </div>
    <form class="soal" novalidate>
      <h2>Prediksi dulu, lalu periksa</h2>
      <label>${tanya}<span class="jawab"><input name="jawaban" inputmode="decimal" autocomplete="off"> ${satuan}</span></label>
      <button type="submit">Periksa jawaban</button>
      <div class="umpan" aria-live="polite" hidden></div>
      <div class="hasil" hidden></div>
    </form>
    <p class="catatan">${catatan}</p>`;
  const panel = wadah.querySelector('.panel');
  const soal = wadah.querySelector('.soal');
  return {
    kanvas: wadah.querySelector('.kanvas'),
    baca() {
      const v = {};
      for (const k of kontrol) {
        const el = panel.elements[k.id];
        v[k.id] = k.jenis === 'cek' ? el.checked : Number(el.value);
        if (!k.jenis) panel.querySelector(`[data-untuk="${k.id}"]`).textContent = k.rahasia ? '' : `${angka(v[k.id], 2)} ${k.satuan || ''}`;
      }
      return v;
    },
    setel(id, nilai) { panel.elements[id].value = nilai; },
    saatBerubah(fn) { panel.addEventListener('input', (e) => fn(e.target.name)); panel.addEventListener('submit', (e) => e.preventDefault()); },
    kosongkan() {
      soal.querySelector('.umpan').hidden = true;
      soal.querySelector('.hasil').hidden = true;
      soal.elements.jawaban.value = '';
    },
    // periksa(nilai) mengembalikan { benar, pesan, hasil }
    saatPeriksa(periksa) {
      soal.addEventListener('submit', (e) => {
        e.preventDefault();
        const nilai = bacaAngka(soal.elements.jawaban.value);
        const umpan = soal.querySelector('.umpan');
        const hasil = soal.querySelector('.hasil');
        const r = Number.isFinite(nilai) ? periksa(nilai) : { benar: false, pesan: 'Isi jawaban dengan angka.' };
        umpan.hidden = false;
        umpan.className = `umpan ${r.benar ? 'benar' : 'salah'}`;
        umpan.textContent = r.pesan;
        hasil.hidden = !r.benar;
        hasil.innerHTML = r.benar ? r.hasil : '';
      });
    },
  };
}

export function panggung(kanvas, posisi) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xeaf3f2);
  const kamera = new THREE.PerspectiveCamera(40, 1, 1, 8000);
  kamera.position.set(...posisi);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  kanvas.prepend(renderer.domElement);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8aa3a0, 2));
  const lampu = new THREE.DirectionalLight(0xffffff, 2);
  lampu.position.set(300, 500, 400);
  scene.add(lampu);
  const kendali = new OrbitControls(kamera, renderer.domElement);
  const gambar = () => renderer.render(scene, kamera);
  kendali.addEventListener('change', gambar);
  const ukur = () => {
    const { clientWidth: w, clientHeight: h } = kanvas;
    if (!w || !h) return;
    renderer.setSize(w, h);
    kamera.aspect = w / h;
    kamera.updateProjectionMatrix();
    gambar();
  };
  const pengamat = new ResizeObserver(ukur);
  pengamat.observe(kanvas);
  ukur();
  const kosongkan = (grup) => {
    grup.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
    grup.clear();
  };
  return {
    scene, gambar, kosongkan, kendali,
    hapus() { pengamat.disconnect(); kendali.dispose(); kosongkan(scene); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); },
  };
}

export function garisTepi(mesh, warna = 0x134e4a) {
  mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 30), new THREE.LineBasicMaterial({ color: warna })));
  return mesh;
}
