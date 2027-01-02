// Pemutar animasi 3D langkah demi langkah. Isi animasinya ada di adegan.js.
import { ADEGAN, hitungKeadaan } from './adegan.js';
import { THREE, garisTepi, panggung } from './umum.js';
import { warna } from '../warna.js';

const WARNA = {
  muda: '3d-muda', utama: '3d-utama', kedua: '3d-kedua', selesai: '3d-selesai', sorot: '3d-sorot', bola: '3d-bola', putih: '3d-lembaran',
  gelap: 'logam-gelap', baja: 'logam-baja', susu: 'minuman-susu', teh: 'minuman-teh', kopi: 'minuman-kopi', air: 'minuman-air',
};
const rona = (w) => new THREE.Color(warna(WARNA[w]));
const TULISAN_TERANG = ['gelap', 'kopi'];
const LAMA_GERAK = 700; // milidetik untuk satu perubahan
const halus = (f) => f * f * (3 - 2 * f);
const campur = (a, b, f) => a.map((x, i) => x + (b[i] - x) * f);
const aman = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

// Bidang datar berisi tulisan. Ukuran huruf menyesuaikan lebar bidang.
function papan(induk, [lebar, tinggi], [x, y, z]) {
  const k = document.createElement('canvas');
  k.height = 128;
  k.width = Math.min(1024, Math.round((128 * lebar) / tinggi));
  const peta = new THREE.CanvasTexture(k);
  peta.colorSpace = THREE.SRGBColorSpace;
  peta.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(lebar, tinggi), new THREE.MeshBasicMaterial({ map: peta, transparent: true, depthWrite: false }));
  m.position.set(x, y, z);
  m.renderOrder = 2;
  induk.add(m);
  let lama = null;
  return (teks, terang) => {
    if (lama === teks + terang) return;
    lama = teks + terang;
    const c = k.getContext('2d');
    c.clearRect(0, 0, k.width, k.height);
    let besar = 92;
    c.font = `600 ${besar}px "Segoe UI", system-ui, sans-serif`;
    const w = c.measureText(teks).width;
    if (w > k.width - 8) { besar *= (k.width - 8) / w; c.font = `600 ${besar}px "Segoe UI", system-ui, sans-serif`; }
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = terang ? warna('kode-teks') : warna('teks');
    c.fillText(teks, k.width / 2, 68);
    peta.needsUpdate = true;
  };
}

const jalurTitik = (titik, f) => {
  const jarak = titik.slice(1).map((p, i) => Math.hypot(...p.map((x, k) => x - titik[i][k])));
  let sisa = f * jarak.reduce((a, b) => a + b, 0);
  for (let i = 0; i < jarak.length; i += 1) {
    if (sisa <= jarak[i] || i === jarak.length - 1) return campur(titik[i], titik[i + 1], jarak[i] ? Math.min(1, sisa / jarak[i]) : 1);
    sisa -= jarak[i];
  }
  return titik.at(-1);
};

// Membuat satu benda, lalu mengembalikan fungsi yang menggambarnya di antara dua keadaan.
function buatBenda(scene, awal) {
  const g = new THREE.Group();
  scene.add(g);
  const [pj, tg, lb] = awal.u || [1, 1, 1];
  const bahan = new THREE.MeshStandardMaterial({ roughness: 0.6 });
  let isi = null;
  let panah = null;
  let tulis = null;
  if (awal.j === 'kotak') g.add(garisTepi(new THREE.Mesh(new THREE.BoxGeometry(pj, tg, lb), bahan)));
  if (awal.j === 'bola') g.add(new THREE.Mesh(new THREE.SphereGeometry(pj / 2, 28, 18), bahan));
  if (awal.j === 'belah') g.add(garisTepi(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1, 4).rotateX(Math.PI / 2).scale(pj, tg, lb), bahan)));
  if (awal.j === 'gelas') {
    const kaca = new THREE.MeshStandardMaterial({ color: warna('gelas'), transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false });
    const dinding = new THREE.Mesh(new THREE.CylinderGeometry(pj / 2, pj / 2, tg, 40, 1, true), kaca);
    dinding.renderOrder = 1;
    g.add(dinding);
    for (const y of [-tg / 2, tg / 2]) {
      const bibir = new THREE.Mesh(new THREE.TorusGeometry(pj / 2, 0.035, 10, 48).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: warna('3d-garis-tepi') }));
      bibir.position.y = y;
      g.add(bibir);
    }
    // Cairan dipotong bidang mendatar, sehingga permukaannya tetap rata saat gelas dimiringkan.
    isi = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
    bahan.clippingPlanes = [isi];
    bahan.side = THREE.DoubleSide;
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(pj / 2 - 0.07, pj / 2 - 0.07, tg - 0.06, 40), bahan));
  }
  if (awal.j === 'panah') {
    const batang = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 12).translate(0, 0.5, 0), bahan);
    const ujung = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.42, 20).translate(0, -0.21, 0), bahan);
    g.add(batang, ujung);
    panah = (a, b) => {
      const A = new THREE.Vector3(...a);
      const arah = new THREE.Vector3(...b).sub(A);
      const panjang = arah.length();
      g.position.copy(A);
      g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), arah.normalize());
      batang.scale.y = Math.max(0.01, panjang - 0.4);
      ujung.position.y = panjang;
    };
  } else if (awal.j === 'teks') tulis = papan(g, [pj, tg], [0, 0, 0]);
  else if (awal.j !== 'bola' && awal.j !== 'gelas') {
    tulis = papan(g, awal.j === 'belah' ? [pj * 0.68, Math.min(0.62, tg * 0.5)] : [pj * 0.92, Math.min(0.66, tg * 0.8)], [0, 0, lb / 2 + 0.02]);
  }
  const nama = awal.n !== undefined && papan(g, [Math.max(2.1, pj), 0.46], [0, -tg / 2 - 0.34, lb / 2]);
  if (awal.na) papan(g, [Math.max(1.6, pj), 0.5], [0, tg / 2 + 0.34, 0])(awal.na, false);
  return (a, b, f) => {
    const v = awal.kilat ? b.v : a.v + (b.v - a.v) * f;
    g.visible = v > 0.01;
    if (!g.visible) return;
    bahan.color.lerpColors(rona(a.w), rona(b.w), f);
    const s = f < 0.5 ? a : b;
    if (tulis) tulis(String(s.t), TULISAN_TERANG.includes(s.w) && s.j !== 'teks');
    if (nama) nama(s.n, false);
    if (panah) { panah(campur(a.a, b.a, f), campur(a.a, campur(a.b, b.b, f), 1)); g.scale.setScalar(Math.max(0.01, v)); return; }
    g.position.set(...(b.lewat ? jalurTitik([a.p, ...b.lewat, b.p], f) : campur(a.p, b.p, f)));
    g.rotation.z = a.r + (b.r - a.r) * f;
    g.scale.setScalar(Math.max(0.01, v));
    if (isi) {
      const penuh = a.isi + (b.isi - a.isi) * f;
      const setengah = (Math.abs(Math.cos(g.rotation.z)) * tg + Math.abs(Math.sin(g.rotation.z)) * pj) / 2;
      isi.constant = penuh < 0.01 ? -1e4 : g.position.y - setengah + 2 * setengah * penuh;
    }
  };
}

function gambarGaris(scene, garis = []) {
  const bahan = new THREE.MeshStandardMaterial({ color: warna('alir-3d-jalur'), roughness: 0.6 });
  for (const { titik, label, di } of garis) {
    titik.slice(1).forEach(([x, y], i) => {
      const [x0, y0] = titik[i];
      const m = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x - x0) + 0.07, Math.abs(y - y0) + 0.07, 0.07), bahan);
      m.position.set((x + x0) / 2, (y + y0) / 2, 0);
      scene.add(m);
    });
    const [p, q] = titik.slice(-2);
    const ujung = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.32, 18).translate(0, -0.16, 0), bahan);
    ujung.position.set(...q, 0);
    ujung.rotation.z = Math.atan2(q[1] - p[1], q[0] - p[0]) - Math.PI / 2;
    scene.add(ujung);
    if (label) papan(scene, [1.1, 0.46], [...di, 0.1])(label, false);
  }
}

// Kotak pembatas semua keadaan, supaya tidak ada benda yang keluar dari gambar.
function batas(adegan, langkah) {
  const b = new THREE.Box3();
  const v = new THREE.Vector3();
  for (const l of langkah) for (const s of l.fase) for (const x of Object.values(s)) {
    if (!x.v) continue;
    if (x.j === 'panah') { b.expandByPoint(v.set(...x.a)); b.expandByPoint(v.set(...x.b)); continue; }
    const [p, t, z] = x.u;
    b.expandByPoint(v.set(x.p[0] - p / 2, x.p[1] - t / 2 - (x.n ? 0.6 : 0), x.p[2] - z / 2));
    b.expandByPoint(v.set(x.p[0] + p / 2, x.p[1] + t / 2 + (x.na ? 0.6 : 0), x.p[2] + z / 2));
  }
  for (const g of adegan.garis || []) for (const [x, y] of g.titik) b.expandByPoint(v.set(x, y, 0));
  return b;
}

function bukaPanggung(kanvas, adegan, langkah) {
  const p = panggung(kanvas, [0, 0, 20]);
  p.renderer.localClippingEnabled = true;
  const k = p.kendali;
  const kamera = k.object;
  kamera.fov = 22; // sudut sempit supaya tulisan tidak tampak miring
  kamera.updateProjectionMatrix();
  k.enableZoom = false;
  k.enablePan = false;
  p.renderer.domElement.style.touchAction = 'pan-y';
  gambarGaris(p.scene, adegan.garis);
  const benda = Object.entries(adegan.benda).map(([id]) => [id, buatBenda(p.scene, langkah[0].fase[0][id])]);
  const kotak = batas(adegan, langkah);
  const tengah = kotak.getCenter(new THREE.Vector3());
  const samping = adegan.miring ?? (adegan.garis ? 0.16 : 0.3);
  const arah = new THREE.Vector3(Math.sin(samping) * Math.cos(0.24), Math.sin(0.24), Math.cos(samping) * Math.cos(0.24));
  const kanan = new THREE.Vector3(Math.cos(samping), 0, -Math.sin(samping));
  const atas = new THREE.Vector3().crossVectors(arah, kanan);
  function paskan() {
    if (!kanvas.clientHeight) return;
    const ty = Math.tan(THREE.MathUtils.degToRad(kamera.fov / 2)) * 0.95;
    const tx = ty * (kanvas.clientWidth / kanvas.clientHeight);
    let jarak = 1;
    for (const x of ['min', 'max']) for (const y of ['min', 'max']) for (const z of ['min', 'max']) {
      const c = new THREE.Vector3(kotak[x].x, kotak[y].y, kotak[z].z).sub(tengah);
      jarak = Math.max(jarak, c.dot(arah) + Math.max(Math.abs(c.dot(kanan)) / tx, Math.abs(c.dot(atas)) / ty));
    }
    k.target.copy(tengah);
    kamera.position.copy(tengah).addScaledVector(arah, jarak);
    k.minAzimuthAngle = -1.1; k.maxAzimuthAngle = 1.1;
    k.minPolarAngle = 0.7; k.maxPolarAngle = 1.7;
    k.update();
    p.gambar();
  }
  const ukuran = new ResizeObserver(paskan);
  ukuran.observe(kanvas);
  paskan();
  return {
    lukis(a, b, f) { for (const [id, ubah] of benda) ubah(a[id], b[id], f); p.gambar(); },
    hapus() {
      ukuran.disconnect();
      p.scene.traverse((o) => o.material?.map?.dispose());
      p.hapus();
    },
  };
}

function pasangSatu(el) {
  const adegan = ADEGAN[el.dataset.adegan];
  if (!adegan) throw new Error(`Animasi ${el.dataset.adegan} tidak ada di adegan.js`);
  const langkah = hitungKeadaan(adegan);
  el.setAttribute('role', 'group');
  el.setAttribute('aria-label', `Animasi: ${adegan.judul}`);
  el.classList.toggle('berkode', !!adegan.kode);
  el.innerHTML = `
    <p class="judul-animasi">${aman(adegan.judul)}</p>
    <div class="kanvas" aria-hidden="true"></div>
    ${adegan.kode ? `<ol class="baris-kode" tabindex="0" aria-label="Kode program">${adegan.kode.map((b) => `<li><code>${aman(b) || ' '}</code></li>`).join('')}</ol>` : ''}
    <div class="kendali-animasi">
      <p class="keterangan"><span class="nomor-langkah"></span> <span class="isi-keterangan" aria-live="polite"></span></p>
      <div class="tombol">
        <button type="button" data-putar="putar">Putar</button>
        <button type="button" class="sekunder" data-putar="mundur">Mundur</button>
        <button type="button" class="sekunder" data-putar="maju">Maju</button>
        <button type="button" class="sekunder" data-putar="ulang">Ulangi</button>
        <button type="button" class="sekunder" data-putar="penuh">Layar penuh</button>
      </div>
    </div>`;
  const kanvas = el.querySelector('.kanvas');
  const tombol = (n) => el.querySelector(`[data-putar="${n}"]`);
  const diam = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let p = null;
  let i = 0;
  let jalan = false;
  let bingkai = 0;
  let tunggu = 0;
  let sekarang = langkah[0].fase.at(-1);

  function tampilkan() {
    el.querySelector('.nomor-langkah').textContent = `${i + 1}/${langkah.length}`;
    el.querySelector('.isi-keterangan').textContent = langkah[i].k;
    el.querySelectorAll('.baris-kode li').forEach((li, n) => {
      const aktif = [langkah[i].b].flat().includes(n + 1);
      li.classList.toggle('aktif', aktif);
      if (aktif) li.parentElement.scrollTop = li.offsetTop - li.parentElement.offsetTop - li.parentElement.clientHeight / 2;
    });
    tombol('putar').textContent = jalan ? 'Jeda' : 'Putar';
    tombol('mundur').disabled = i === 0;
    tombol('maju').disabled = i === langkah.length - 1;
  }
  const berhenti = () => { cancelAnimationFrame(bingkai); clearTimeout(tunggu); };

  // Menjalankan perubahan satu per satu, lalu melanjutkan ke langkah berikutnya jika sedang diputar.
  function gerak(fase) {
    berhenti();
    const mulaiLangkah = performance.now();
    const berikut = (n) => {
      if (n === fase.length) {
        const baca = 900 + 45 * langkah[i].k.length;
        if (jalan) tunggu = setTimeout(() => ke(i + 1), Math.max(600, baca - (performance.now() - mulaiLangkah)));
        return;
      }
      const a = sekarang;
      const b = fase[n];
      let t0 = null;
      const lama = Object.values(b).some((x) => x.lewat) ? LAMA_GERAK * 1.5 : LAMA_GERAK;
      const bingkaiBaru = (t) => {
        t0 ??= t;
        const f = diam ? 1 : Math.min(1, (t - t0) / lama);
        p?.lukis(a, b, halus(f));
        if (f < 1) bingkai = requestAnimationFrame(bingkaiBaru);
        else { sekarang = b; berikut(n + 1); }
      };
      bingkai = requestAnimationFrame(bingkaiBaru);
    };
    berikut(0);
  }
  function ke(n, langsung) {
    berhenti();
    if (n >= langkah.length) { jalan = false; tampilkan(); return; }
    const maju = n === i + 1;
    if (maju) sekarang = langkah[i].fase.at(-1); // selesaikan gerakan yang terpotong
    i = n;
    if (i === langkah.length - 1) jalan = false;
    tampilkan();
    const akhir = langkah[i].fase.at(-1);
    if (langsung) { sekarang = akhir; p?.lukis(akhir, akhir, 1); return; }
    gerak(maju ? langkah[i].fase : [Object.fromEntries(Object.entries(akhir).map(([id, x]) => [id, { ...x, lewat: undefined }]))]);
  }
  const jeda = () => { jalan = false; berhenti(); sekarang = langkah[i].fase.at(-1); p?.lukis(sekarang, sekarang, 1); tampilkan(); };
  const putar = () => {
    jalan = true;
    if (i === langkah.length - 1) ke(0);
    else ke(i + 1);
  };
  function layarPenuh() {
    if (document.fullscreenElement === el) { document.exitFullscreen(); return; }
    if (el.classList.contains('penuh')) { el.classList.remove('penuh'); namaPenuh(); return; }
    const cadangan = () => { el.classList.add('penuh'); namaPenuh(); }; // iPhone tidak mendukung layar penuh untuk elemen
    if (el.requestFullscreen) el.requestFullscreen().catch(cadangan);
    else cadangan();
  }
  const namaPenuh = () => { tombol('penuh').textContent = document.fullscreenElement === el || el.classList.contains('penuh') ? 'Keluar layar penuh' : 'Layar penuh'; };
  document.addEventListener('fullscreenchange', namaPenuh);

  el.addEventListener('click', (e) => {
    const n = e.target.closest('[data-putar]')?.dataset.putar;
    if (n === 'putar') { if (jalan) jeda(); else putar(); }
    if (n === 'mundur') { jalan = false; ke(i - 1); }
    if (n === 'maju') { jalan = false; ke(i + 1); }
    if (n === 'ulang') { jalan = true; ke(0); }
    if (n === 'penuh') layarPenuh();
  });
  el.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' && i < langkah.length - 1) { e.preventDefault(); jalan = false; ke(i + 1); }
    if (e.key === 'ArrowLeft' && i > 0) { e.preventDefault(); jalan = false; ke(i - 1); }
  });

  // Gambar 3D hanya dibuat saat animasinya terlihat, karena browser membatasi jumlahnya.
  const layar = new IntersectionObserver((x) => {
    if (x.at(-1).isIntersecting && !p) {
      try {
        p = bukaPanggung(kanvas, adegan, langkah);
        p.lukis(sekarang, sekarang, 1);
      } catch (galat) {
        console.error(galat);
        kanvas.textContent = 'Browser ini tidak dapat menampilkan gambar 3D. Ikuti penjelasan tiap langkah di bawah.';
      }
    } else if (!x.at(-1).isIntersecting && p) {
      if (jalan) jeda();
      berhenti();
      sekarang = langkah[i].fase.at(-1);
      p.hapus();
      p = null;
    }
  }, { rootMargin: '150px' });
  layar.observe(el);
  tampilkan();
  el.keLangkah = (n) => { jalan = false; ke(n, true); }; // dipakai pengujian
  return () => { berhenti(); layar.disconnect(); document.removeEventListener('fullscreenchange', namaPenuh); p?.hapus(); p = null; };
}

// Memasang semua <div class="animasi" data-adegan="..."> di dalam wadah.
export function pasangAnimasiMateri(wadah) {
  const hapus = [...wadah.querySelectorAll('[data-adegan]')].map(pasangSatu);
  return () => hapus.forEach((f) => f());
}
