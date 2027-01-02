// Animasi 3D di dashboard. Tiap adegan: { kode, nama, lama (detik), lebar (ruang yang harus terlihat), pandang, buat(grup) }.
// buat() mengembalikan ubah(t) dengan t dari 0 sampai 1, sehingga adegan bisa digambar di titik mana pun.
import { THREE, garisTepi } from './praktikum/umum.js';
import { warna } from './warna.js';

const W = {
  toska: warna('3d-utama'), kedua: warna('3d-kedua'), muda: warna('3d-muda'), selesai: warna('3d-selesai'), kuning: warna('3d-sorot'),
  tutup: warna('3d-tutup'), bola: warna('3d-bola'), putih: warna('3d-lembaran'),
  abu: warna('logam-baja'), kikir: warna('logam-kikir'), gelap: warna('logam-gelap'), logam: warna('logam-cair'), kayu: warna('bahan-kayu'), karet: warna('ban-mobil'), kaca: warna('kaca-mobil'), surya: warna('panel-surya'), bahaya: warna('kabel-tegangan-tinggi'),
  simpul: warna('alir-3d-kotak'), jalur: warna('alir-3d-jalur'), penanda: warna('alir-3d-penanda'), langkah: warna('alir-aktif'),
};
const jepit = (x) => Math.min(1, Math.max(0, x));
// Kemajuan halus dari a ke b.
const antara = (t, a, b) => { const x = jepit((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const bahan = (warna, lain) => new THREE.MeshStandardMaterial({ color: warna, roughness: 0.6, ...lain });

function benda(induk, geo, warna, [x, y, z] = [0, 0, 0], lain) {
  const m = garisTepi(new THREE.Mesh(geo, bahan(warna, lain)));
  m.position.set(x, y, z);
  induk.add(m);
  return m;
}
const kotak = (induk, [p, t, l], warna, pos, lain) => benda(induk, new THREE.BoxGeometry(p, t, l), warna, pos, lain);

function tulisan(induk, teks, [x, y, z], tinggi = 16) {
  const k = document.createElement('canvas');
  k.width = 512; k.height = 128;
  const c = k.getContext('2d');
  c.font = '600 72px "Segoe UI", system-ui, sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#0f172a';
  c.fillText(teks, 256, 66);
  const peta = new THREE.CanvasTexture(k);
  peta.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Mesh(new THREE.PlaneGeometry(tinggi * 4, tinggi), new THREE.MeshBasicMaterial({ map: peta, transparent: true }));
  s.position.set(x, y, z);
  induk.add(s);
}

function diagramAlir(g) {
  const simpul = [
    benda(g, new THREE.CapsuleGeometry(14, 44, 6, 24).rotateZ(Math.PI / 2), W.simpul, [0, 90, 0]),
    benda(g, new THREE.CylinderGeometry(50, 50, 24, 4).rotateX(Math.PI / 2).scale(1.3, 0.72, 1), W.simpul, [0, 30, 0]),
    kotak(g, [84, 28, 24], W.simpul, [-88, -32, 0]),
    kotak(g, [84, 28, 24], W.simpul, [88, -32, 0]),
    benda(g, new THREE.CapsuleGeometry(14, 44, 6, 24).rotateZ(Math.PI / 2), W.simpul, [0, -92, 0]),
  ];
  [['Mulai', 0, 90, 15], ['n > 5?', 0, 30, 13], ['Ya', -88, -32, 13], ['Tidak', 88, -32, 13], ['Selesai', 0, -92, 15]].forEach(([s, x, y, z]) => tulisan(g, s, [x, y, z], 17));
  const jalur = (sisi) => [[0, 90], [0, 30], [sisi * 88, 30], [sisi * 88, -32], [sisi * 88, -92], [0, -92]];
  for (const s of [-1, 1]) {
    const j = jalur(s);
    for (let i = 1; i < j.length; i++) {
      const [a, b] = [j[i - 1], j[i]];
      kotak(g, [Math.abs(a[0] - b[0]) + 3, Math.abs(a[1] - b[1]) + 3, 3], W.jalur, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -4]);
    }
  }
  const bola = benda(g, new THREE.SphereGeometry(8, 24, 16), W.penanda);
  g.rotation.x = -0.27; // hadapkan ke kamera
  return (t) => {
    const sisi = t < 0.5 ? -1 : 1;
    const j = jalur(sisi);
    const u = jepit(((t * 2) % 1) * 1.1) * (j.length - 1);
    const i = Math.min(j.length - 2, Math.floor(u));
    const f = antara(u - i, 0, 1);
    bola.position.set(j[i][0] + (j[i + 1][0] - j[i][0]) * f, j[i][1] + (j[i + 1][1] - j[i][1]) * f, 26);
    const dilewati = [0, 1, null, sisi < 0 ? 2 : 3, null, 4][Math.round(u)];
    simpul.forEach((s, k) => s.material.color.set(k === dilewati ? W.langkah : W.simpul));
  };
}

function bubbleSort(g) {
  const awal = [5, 2, 6, 1, 4, 3];
  const x = (i) => (i - 2.5) * 42;
  const batang = awal.map((n) => {
    const b = new THREE.Group();
    kotak(b, [30, n * 24, 30], W.toska, [0, n * 12, 0]);
    tulisan(b, String(n), [0, n * 24 + 14, 0], 20);
    g.add(b);
    return b;
  });
  kotak(g, [270, 6, 50], W.abu, [0, -3, 0]);
  // Rekam urutan perbandingan bubble sort yang sebenarnya.
  const isi = awal.map((_, i) => i);
  const langkah = [];
  for (let a = isi.length - 1; a > 0; a--) for (let i = 0; i < a; i++) {
    const tukar = awal[isi[i]] > awal[isi[i + 1]];
    langkah.push({ susunan: [...isi], i, tukar, tetap: isi.length - 1 - a });
    if (tukar) [isi[i], isi[i + 1]] = [isi[i + 1], isi[i]];
  }
  const akhir = [...isi];
  g.position.y = -70;
  return (t) => {
    const u = jepit(t / 0.9) * langkah.length;
    const l = langkah[Math.floor(u)];
    (l ? l.susunan : akhir).forEach((b, i) => {
      batang[b].position.set(x(i), 0, 0);
      batang[b].children[0].material.color.set(!l || i >= akhir.length - l.tetap ? W.selesai : W.toska);
    });
    if (!l) return;
    const f = antara(u % 1, 0.25, 0.9);
    const [kiri, kanan] = [batang[l.susunan[l.i]], batang[l.susunan[l.i + 1]]];
    for (const b of [kiri, kanan]) b.children[0].material.color.set(W.kuning);
    if (l.tukar) {
      kiri.position.set(x(l.i) + 42 * f, 0, 40 * Math.sin(Math.PI * f));
      kanan.position.set(x(l.i + 1) - 42 * f, 0, -40 * Math.sin(Math.PI * f));
    }
  };
}

function kubusLembaran(g) {
  const s = 70;
  const sisi = (induk, warna, z) => kotak(induk, [s, 2, s], warna, [0, 0, z]);
  const isi = new THREE.Group();
  g.add(isi);
  sisi(isi, W.toska, 0);
  const engsel = [0, 1, 2, 3].map((i) => {
    const arah = new THREE.Group();
    arah.rotation.y = (i * Math.PI) / 2;
    const e = new THREE.Group();
    e.position.z = s / 2;
    sisi(e, [W.kedua, W.kuning, W.kedua, W.kuning][i], s / 2);
    arah.add(e); isi.add(arah);
    return e;
  });
  const tutup = new THREE.Group();
  tutup.position.z = s;
  sisi(tutup, W.tutup, s / 2);
  engsel[1].add(tutup);
  g.position.y = 30;
  const lembar = kotak(g, [s * 4 + 24, 2, s * 3 + 24], W.putih, [s / 2, -42, 0], { transparent: true, opacity: 0.75 });
  return (t) => {
    const buka = antara(t, 0.1, 0.45) - antara(t, 0.72, 0.97);
    const sudut = (-(1 - buka) * Math.PI) / 2;
    [...engsel, tutup].forEach((e) => { e.rotation.x = sudut; });
    isi.position.set(-(s / 2) * buka, -38, 0);
    lembar.position.set(0, -42, 0);
    lembar.material.opacity = 0.75 * buka;
    lembar.visible = buka > 0.02;
  };
}

function kubusBola(g) {
  const a = 60; const r = 44;
  kotak(g, [2 * a, 2, 2 * a], W.toska, [0, -a, 0]);
  for (let i = 0; i < 4; i++) {
    const p = new THREE.Group();
    p.rotation.y = (i * Math.PI) / 2;
    kotak(p, [2 * a, 2 * a, 0.5], W.toska, [0, 0, a]);
    g.add(p);
  }
  const atas = new THREE.Mesh(new THREE.BufferGeometry(), bahan(W.toska, { side: THREE.DoubleSide }));
  const cekung = new THREE.Mesh(new THREE.BufferGeometry(), bahan(W.kuning, { side: THREE.DoubleSide }));
  const bola = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 24), bahan(W.bola, { transparent: true, opacity: 0.45, depthWrite: false }));
  g.add(atas, cekung, bola);
  let dalamLama = -1;
  // Bola memotong kubus sedalam `dalam` dari sisi atas. Lubang dan cekungannya dihitung dari bola itu.
  function potong(dalam) {
    if (dalam === dalamLama) return;
    dalamLama = dalam;
    const bentuk = new THREE.Shape([[-a, -a], [a, -a], [a, a], [-a, a]].map((p) => new THREE.Vector2(...p)));
    const naik = r - dalam;
    cekung.visible = dalam > 0.5;
    if (cekung.visible) {
      bentuk.holes.push(new THREE.Path().absarc(0, 0, Math.sqrt(r * r - naik * naik), 0, Math.PI * 2, true));
      const mulai = Math.PI - Math.acos(naik / r);
      cekung.geometry.dispose();
      cekung.geometry = new THREE.SphereGeometry(r, 48, 20, 0, Math.PI * 2, mulai, Math.PI - mulai);
      cekung.position.y = a + naik;
    }
    atas.geometry.dispose();
    atas.geometry = new THREE.ShapeGeometry(bentuk, 48).rotateX(-Math.PI / 2);
    atas.position.y = a;
  }
  g.position.y = -30;
  g.scale.setScalar(0.85);
  return (t) => {
    const turun = antara(t, 0.1, 0.5);
    const naik = antara(t, 0.6, 0.8);
    const jarak = 95 * (1 - turun) + 95 * naik;
    bola.position.y = a + jarak;
    bola.material.opacity = 0.45 * (1 - antara(t, 0.72, 0.8));
    potong(naik > 0 ? r : Math.max(0, r - jarak));
  };
}

function mengikir(g) {
  kotak(g, [200, 14, 120], W.kayu, [0, -75, 0]);
  kotak(g, [110, 24, 60], W.gelap, [0, -56, 0]);
  kotak(g, [110, 62, 16], W.gelap, [0, -25, 27]);
  kotak(g, [110, 62, 16], W.gelap, [0, -25, -27]);
  const ulir = benda(g, new THREE.CylinderGeometry(5, 5, 60, 20).rotateX(Math.PI / 2), W.abu, [0, -36, 62]);
  const tuas = benda(ulir, new THREE.CylinderGeometry(3, 3, 54, 16), W.abu, [0, 0, 26]);
  tuas.rotation.z = 0.6;
  const kerja = benda(g, new THREE.BoxGeometry(80, 1, 38).translate(0, 0.5, 0), W.muda, [0, -36, 0]);
  const kikir = new THREE.Group();
  kotak(kikir, [26, 7, 130], W.kikir, [0, 3.5, 0]);
  benda(kikir, new THREE.CylinderGeometry(8, 6, 52, 20).rotateX(Math.PI / 2), W.kayu, [0, 4, 92]);
  g.add(kikir);
  const serbuk = Array.from({ length: 26 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, 2.4), bahan(W.gelap));
    g.add(m);
    return { m, x: ((i * 37) % 80) - 40, mulai: 0.06 + i * 0.033 };
  });
  g.scale.setScalar(1.1);
  g.position.y = 16;
  return (t) => {
    const maju = Math.sin(t * Math.PI * 2 * 7);
    const tinggi = 62 - 14 * jepit(t / 0.92);
    kerja.scale.y = tinggi;
    kikir.position.set(24 * Math.sin(t * Math.PI * 2), -36 + tinggi, 10 - 38 * maju);
    for (const s of serbuk) {
      const f = jepit((t - s.mulai) / 0.06);
      s.m.visible = t > s.mulai;
      s.m.position.set(s.x, -36 + tinggi + (-67 + 36 - tinggi) * f * f, -20 - 24 * f);
    }
  };
}

function mengecor(g) {
  const pasir = { transparent: true, opacity: 0.32, depthWrite: false };
  const T = 64;
  const cetakan = kotak(g, [170, 84, 90], W.kayu, [20, -50, 0], pasir);
  // Rongga berbentuk roda bertingkat, terisi dari bawah.
  const isi = (jari, bawah, tinggi) => {
    const m = benda(g, new THREE.CylinderGeometry(jari, jari, 1, 40).translate(0, 0.5, 0), W.logam, [45, bawah, 0]);
    return (penuh) => { const h = jepit((penuh - (bawah + 82) / T) / (tinggi / T)) * tinggi; m.visible = h > 0.3; m.scale.y = Math.max(h, 0.01); };
  };
  const bagian = [isi(38, -82, 30), isi(20, -52, 34)];
  const logam = g.children.slice(1);
  const saluran = [benda(g, new THREE.CylinderGeometry(7, 7, 74, 24), W.logam, [-40, -45, 0]), kotak(g, [56, 8, 12], W.logam, [-14, -78, 0]), benda(g, new THREE.CylinderGeometry(17, 8, 16, 28), W.logam, [-40, 0, 0])];
  const ladel = new THREE.Group();
  const panci = benda(ladel, new THREE.CylinderGeometry(30, 24, 46, 32, 1, true), W.gelap, [30, -23, 0], { side: THREE.DoubleSide });
  benda(panci, new THREE.CylinderGeometry(24, 24, 2, 32), W.gelap, [0, -23, 0]);
  const cair = benda(panci, new THREE.CylinderGeometry(27, 27, 2, 32), W.logam, [0, 12, 0]);
  kotak(panci, [90, 6, 6], W.gelap, [70, 14, 0]);
  ladel.position.set(-38, 88, 0);
  g.add(ladel);
  const alir = new THREE.Mesh(new THREE.CylinderGeometry(4, 3, 1, 16).translate(0, -0.5, 0), bahan(W.logam, { emissive: W.logam, emissiveIntensity: 0.5 }));
  alir.position.set(-40, 88, 0);
  g.add(alir);
  g.position.y = -8;
  g.scale.setScalar(0.85);
  const panas = new THREE.Color(W.logam); const dingin = new THREE.Color(W.abu);
  return (t) => {
    const miring = antara(t, 0.04, 0.18) - antara(t, 0.58, 0.68);
    const penuh = jepit((t - 0.2) / 0.4);
    ladel.rotation.z = 1.05 * miring;
    cair.position.y = 12 - 28 * penuh;
    cair.scale.setScalar(1 - 0.1 * penuh);
    alir.visible = t > 0.16 && t < 0.6;
    alir.scale.y = Math.max(1, 84 * antara(t, 0.16, 0.2));
    bagian.forEach((f) => f(penuh));
    const ada = t > 0.19;
    saluran.forEach((m) => { m.visible = ada; });
    const suhu = antara(t, 0.64, 0.82);
    for (const m of [...logam, ...saluran]) {
      m.material.color.lerpColors(panas, dingin, suhu);
      m.material.emissive.set(W.logam); m.material.emissiveIntensity = 0.45 * (1 - suhu);
    }
    cetakan.material.opacity = 0.32 * (1 - antara(t, 0.82, 0.92));
    cetakan.children[0].visible = t < 0.9;
  };
}

// Matahari dan angin mengisi baterai pada siang hari, lalu baterai menyalakan rumah pada malam hari.
function energiTerbarukan(g) {
  const siang = new THREE.Color(W.bola);
  kotak(g, [330, 8, 130], W.selesai, [0, -84, 0]);
  // Turbin angin
  benda(g, new THREE.CylinderGeometry(3.5, 7, 150, 20), W.putih, [-112, -5, -20]);
  kotak(g, [14, 14, 30], W.abu, [-112, 72, -14]);
  const rotor = new THREE.Group();
  rotor.position.set(-112, 72, 5);
  benda(rotor, new THREE.SphereGeometry(8, 20, 14), W.abu);
  for (let i = 0; i < 3; i++) {
    const bilah = new THREE.Group();
    bilah.rotation.z = (i * Math.PI * 2) / 3;
    kotak(bilah, [10, 62, 3], W.putih, [0, 36, 0]);
    rotor.add(bilah);
  }
  g.add(rotor);
  // Panel surya
  const panel = new THREE.Group();
  panel.position.set(-18, -38, 0);
  panel.rotation.x = 0.75;
  kotak(panel, [92, 62, 4], W.abu);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) kotak(panel, [20, 17, 2], W.surya, [-33 + i * 22, -19 + j * 19, 3]);
  g.add(panel);
  kotak(g, [6, 42, 6], W.gelap, [-18, -60, -8]);
  // Baterai dengan lima ruas penunjuk isi
  kotak(g, [34, 62, 30], W.gelap, [62, -49, 0]);
  const ruas = [0, 1, 2, 3, 4].map((i) => kotak(g, [26, 8, 3], W.putih, [62, -72 + i * 11.5, 16]));
  // Rumah
  kotak(g, [56, 46, 50], W.muda, [122, -57, 0]);
  const atap = benda(g, new THREE.ConeGeometry(46, 30, 4).rotateY(Math.PI / 4), W.tutup, [122, -19, 0]);
  atap.scale.set(1, 1, 0.9);
  const jendela = [-13, 13].map((x) => kotak(g, [15, 17, 2], W.gelap, [122 + x, -54, 26]));
  const matahari = new THREE.Mesh(new THREE.SphereGeometry(15, 28, 18), bahan(W.kuning, { emissive: W.kuning, emissiveIntensity: 0.6 }));
  g.add(matahari);
  // Kabel dan butir arus listrik di depan benda
  const kabel = [[[-112, -76], [62, -76]], [[62, -76], [122, -76]]];
  kabel.forEach(([a, b]) => kotak(g, [b[0] - a[0], 3, 3], W.gelap, [(a[0] + b[0]) / 2, -78, 42]));
  const butir = (n) => Array.from({ length: n }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(4.5, 14, 10), bahan(siang)); g.add(m); return m; });
  const masuk = butir(5); const keluar = butir(2);
  const kosong = new THREE.Color(W.putih); const penuh = new THREE.Color(W.kedua);
  return (t) => {
    rotor.rotation.z = -t * Math.PI * 2 * 5;
    const hari = jepit(t / 0.56);
    matahari.position.set(-150 + 300 * hari, 30 + 78 * Math.sin(Math.PI * hari), -60);
    matahari.visible = t < 0.56;
    const isi = 5 * (antara(t, 0.05, 0.52) - antara(t, 0.6, 0.97));
    ruas.forEach((r, i) => r.material.color.lerpColors(kosong, penuh, jepit(isi - i)));
    const malam = t > 0.58 && t < 0.97;
    jendela.forEach((j) => { j.material.color.set(malam ? W.kuning : W.gelap); j.material.emissive.set(W.kuning); j.material.emissiveIntensity = malam ? 0.6 : 0; });
    masuk.forEach((m, i) => { m.visible = t > 0.05 && t < 0.54; m.position.set(-112 + 174 * ((t * 7 + i / 5) % 1), -78, 46); });
    keluar.forEach((m, i) => { m.visible = malam; m.position.set(62 + 60 * ((t * 9 + i / 2) % 1), -78, 46); });
  };
}

// Urutan perawatan: cabut pemutus tegangan tinggi, angkat mobil, turunkan baterai lama, pasang baterai baru.
function mobilListrik(g) {
  kotak(g, [330, 6, 150], W.abu, [0, -88, 0]);
  for (const s of [-1, 1]) kotak(g, [16, 172, 16], W.toska, [s * 20, 0, -66]);
  const mobil = new THREE.Group();
  g.add(mobil);
  for (const s of [-1, 1]) kotak(mobil, [12, 6, 120], W.gelap, [s * 20, -9, -8]); // lengan pengangkat
  const bodi = new THREE.Shape();
  [[-112, 4], [-112, 30], [-100, 38], [-62, 42], [-34, 68], [36, 68], [70, 42], [104, 36], [112, 26], [112, 4]].forEach(([x, y], i) => (i ? bodi.lineTo(x, y) : bodi.moveTo(x, y)));
  bodi.closePath();
  const pelat = (bentuk, tebal) => new THREE.ExtrudeGeometry(bentuk, { depth: tebal, bevelEnabled: false }).translate(0, 0, -tebal / 2);
  benda(mobil, pelat(bodi, 84), W.kedua);
  const kaca = (titik) => benda(mobil, pelat(new THREE.Shape(titik.map((p) => new THREE.Vector2(...p))), 86), W.kaca);
  kaca([[-52, 42], [-31, 62], [-3, 62], [-3, 42]]);
  kaca([[3, 42], [3, 62], [33, 62], [58, 42]]);
  for (const x of [-72, 72]) for (const z of [-38, 38]) {
    benda(mobil, new THREE.CylinderGeometry(20, 20, 14, 32).rotateX(Math.PI / 2), W.karet, [x, 4, z]);
    benda(mobil, new THREE.CylinderGeometry(10, 10, 16, 24).rotateX(Math.PI / 2), W.abu, [x, 4, z]);
  }
  kotak(mobil, [3, 7, 18], W.kuning, [113, 24, 26]);
  const colokan = kotak(mobil, [14, 10, 12], W.bahaya, [0, 24, 46]);
  const baterai = (rona) => {
    const b = new THREE.Group();
    kotak(b, [96, 11, 62], rona);
    for (let i = 0; i < 4; i++) kotak(b, [18, 3, 50], W.gelap, [-34 + i * 22.5, 6, 0]);
    g.add(b);
    return b;
  };
  const lama = baterai(W.bahaya); const baru = baterai(W.selesai);
  const meja = new THREE.Group();
  kotak(meja, [104, 5, 66], W.gelap);
  g.add(meja);
  const tiang = kotak(g, [14, 1, 14], W.gelap);
  const baut = [[-40, 24], [40, 24], [-40, -24], [40, -24]].map(([x, z]) => ({ x, z, m: benda(g, new THREE.CylinderGeometry(3.5, 3.5, 9, 12), W.abu) }));
  g.position.y = 10;
  g.scale.setScalar(0.88);
  return (t) => {
    const naik = antara(t, 0.1, 0.22) - antara(t, 0.88, 0.97);
    const y = -65 + 78 * naik;
    mobil.position.y = y;
    const cabut = antara(t, 0.03, 0.08) - antara(t, 0.82, 0.87);
    colokan.position.z = 46 + 34 * cabut;
    // Baut dilepas sebelum baterai lama turun, lalu dipasang lagi setelah baterai baru masuk.
    const lepas = antara(t, 0.3, 0.37) - antara(t, 0.74, 0.8);
    baut.forEach(({ x, z, m }) => { m.position.set(x, y - 8 - 26 * lepas, z); m.rotation.y = lepas * 12; m.visible = naik > 0.3 && lepas < 0.98; });
    const pasang = y - 2; const bawah = -58;
    const turun = antara(t, 0.38, 0.47); const geserLama = antara(t, 0.47, 0.56);
    const geserBaru = antara(t, 0.55, 0.64); const angkat = antara(t, 0.64, 0.73);
    lama.visible = geserLama < 1;
    lama.position.set(0, pasang + (bawah - pasang) * turun, 130 * geserLama);
    lama.scale.setScalar(1 - 0.999 * antara(t, 0.53, 0.56));
    baru.visible = t > 0.55;
    baru.position.set(0, bawah + (pasang - bawah) * angkat, 130 * (1 - geserBaru));
    baru.scale.setScalar(0.001 + 0.999 * antara(t, 0.55, 0.58));
    // Meja angkat menopang baterai selama dilepas dan dipasang.
    const topang = antara(t, 0.24, 0.3) * (1 - turun) + angkat * (1 - antara(t, 0.8, 0.86));
    const my = bawah - 9 + (pasang - bawah) * topang;
    meja.position.y = my;
    meja.visible = tiang.visible = naik > 0.6;
    tiang.scale.y = Math.max(1, my + 85); tiang.position.y = (my - 85) / 2;
  };
}

const ADEGAN = {
  lembar: { kode: 'DE', nama: 'Kubus dibuka menjadi lembaran', lama: 9, lebar: 410, pandang: -0.5, buat: kubusLembaran },
  urut: { kode: 'AE', nama: 'Bubble sort mengurutkan enam angka', lama: 14, lebar: 290, pandang: -0.25, buat: bubbleSort },
  cekung: { kode: 'DE', nama: 'Bola melubangi kubus', lama: 9, lebar: 190, pandang: -0.5, buat: kubusBola },
  kikir: { kode: 'ME', nama: 'Mengikir benda kerja di ragum', lama: 11, lebar: 370, pandang: -0.55, buat: mengikir },
  energi: { kode: 'AE', nama: 'Panel surya dan turbin angin mengisi baterai', lama: 14, lebar: 400, pandang: -0.25, buat: energiTerbarukan },
  mobil: { kode: 'AE', nama: 'Melepas dan memasang baterai mobil listrik', lama: 18, lebar: 340, pandang: -0.45, buat: mobilListrik },
  alir: { kode: 'AE', nama: 'Diagram alir dengan dua jalur', lama: 10, lebar: 270, buat: diagramAlir },
  cor: { kode: 'FE', nama: 'Logam cair mengisi cetakan', lama: 12, lebar: 230, buat: mengecor },
};
// Urutan petak di dashboard. Ubah di sini untuk mengganti animasinya.
const PETAK = ['lembar', 'urut', 'cekung', 'kikir', 'energi', 'mobil'];
const JARAK = 415;

// Semua petak digambar oleh satu renderer, masing-masing di daerah layarnya sendiri.
export function pasangAnimasi(wadah) {
  const kisi = wadah.querySelector('.petak-animasi');
  const jeda = wadah.querySelector('.jeda');
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setScissorTest(true);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  kisi.innerHTML = PETAK.map((id) => `<div class="petak" role="img" aria-label="${ADEGAN[id].kode}: ${ADEGAN[id].nama}"></div>`).join('');
  const petak = PETAK.map((id, i) => {
    const a = ADEGAN[id];
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8aa3a0, 2));
    const lampu = new THREE.DirectionalLight(0xffffff, 2);
    lampu.position.set(300, 500, 400);
    const grup = new THREE.Group();
    const putaran = new THREE.Group();
    putaran.add(grup);
    scene.add(lampu, putaran);
    const kamera = new THREE.PerspectiveCamera(40, 1, 1, 2000);
    kamera.position.set(0, 110, 400);
    kamera.lookAt(0, 0, 0);
    return { ...a, id, el: kisi.children[i], scene, putaran, kamera, ubah: a.buat(grup) };
  });
  kisi.append(renderer.domElement);
  let detik = 0; let lalu = null; let bingkai = 0; let terlihat = true;
  let jalan = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!jalan) detik = 4.7;

  function lukis(titik) {
    for (const p of petak) {
      const t = titik ?? (detik % p.lama) / p.lama;
      p.ubah(t);
      p.putaran.rotation.y = (p.pandang || 0) + 0.16 * Math.sin(t * Math.PI * 2);
      const { offsetLeft: x, offsetTop: y, clientWidth: w, clientHeight: h } = p.el;
      const bawah = kisi.clientHeight - y - h;
      renderer.setViewport(x, bawah, w, h);
      renderer.setScissor(x, bawah, w, h);
      renderer.render(p.scene, p.kamera);
    }
  }
  function ukur() {
    if (!kisi.clientWidth) return;
    renderer.setSize(kisi.clientWidth, kisi.clientHeight);
    for (const p of petak) {
      p.kamera.aspect = p.el.clientWidth / p.el.clientHeight;
      // Perlebar sudut pandang jika petak terlalu sempit untuk bendanya.
      const setengah = Math.max(150, p.lebar / 2 / p.kamera.aspect);
      p.kamera.fov = 2 * THREE.MathUtils.radToDeg(Math.atan(setengah / JARAK));
      p.kamera.updateProjectionMatrix();
    }
    lukis();
  }
  function putar(now) {
    detik += Math.min(0.1, (now - (lalu ?? now)) / 1000);
    lalu = now;
    lukis();
    bingkai = requestAnimationFrame(putar);
  }
  function atur() {
    cancelAnimationFrame(bingkai);
    lalu = null;
    jeda.textContent = jalan ? 'Jeda animasi' : 'Putar animasi';
    if (jalan && terlihat && !document.hidden) bingkai = requestAnimationFrame(putar);
  }
  jeda.addEventListener('click', () => { jalan = !jalan; atur(); });
  const layar = new IntersectionObserver(([x]) => { terlihat = x.isIntersecting; atur(); });
  layar.observe(kisi);
  const ukuran = new ResizeObserver(ukur);
  ukuran.observe(kisi);
  document.addEventListener('visibilitychange', atur);
  jeda.hidden = false;
  ukur();
  atur();
  // Dipakai pengujian untuk menggambar semua petak di titik tertentu.
  wadah.keTitik = (t) => { jalan = false; atur(); lukis(t); };
  return () => {
    cancelAnimationFrame(bingkai); layar.disconnect(); ukuran.disconnect();
    document.removeEventListener('visibilitychange', atur);
    for (const p of petak) p.scene.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); });
    renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
  };
}
