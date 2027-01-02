import { THREE, angka, kerangka, panggung, garisTepi } from './umum.js';
import { miring } from '../hitung.js';
import { warna } from '../warna.js';

export function pasang(wadah) {
  const ui = kerangka(wadah, {
    tujuan: 'Beri kemiringan pada sisi tegak pola, lalu angkat pola dari cetakan pasir.',
    kontrol: [
      { id: 't', label: 'Tinggi pola', min: 20, max: 150, langkah: 5, nilai: 80, satuan: 'mm' },
      { id: 'l', label: 'Lebar dasar pola', min: 40, max: 120, langkah: 5, nilai: 60, satuan: 'mm' },
      { id: 'sudut', label: 'Sudut kemiringan', min: 0.5, max: 5, langkah: 0.5, nilai: 2, satuan: '°' },
      { id: 'angkat', label: 'Angkat pola', min: 0, max: 100, langkah: 1, nilai: 0, satuan: '%' },
    ],
    tanya: 'Berapa tambahan ukuran pada satu sisi di bagian atas pola?',
    satuan: 'mm',
    catatan: 'Sudut awal hanya contoh. Ambil sudut dari standar yang dipakai di laboratorium, karena nilainya bergantung pada tinggi, bahan pola, dan jenis cetakan. Jawaban boleh dibulatkan satu desimal.',
  });
  const pg = panggung(ui.kanvas, [170, 190, 260]);
  const grup = new THREE.Group();
  pg.scene.add(grup);
  // Prisma terpancung: lebar a di bawah, b di atas.
  const pancung = (a, b, t, opsi, balik) => {
    const g = new THREE.CylinderGeometry(b / Math.SQRT2, a / Math.SQRT2, t, 4, 1, balik).rotateY(Math.PI / 4).toNonIndexed();
    g.computeVertexNormals();
    return garisTepi(new THREE.Mesh(g, new THREE.MeshStandardMaterial(opsi)));
  };
  function bangun(v) {
    pg.kosongkan(grup);
    const atas = v.l + 2 * miring(v);
    const rongga = pancung(v.l + 0.8, atas + 0.8, v.t, { color: warna('bahan-pasir'), side: THREE.DoubleSide }, true);
    rongga.position.y = -v.t / 2;
    grup.add(rongga);
    const s = atas / 2;
    const L = atas + 70;
    const bidang = new THREE.Shape([[-L / 2, -L / 2], [L / 2, -L / 2], [L / 2, L / 2], [-L / 2, L / 2]].map(([x, y]) => new THREE.Vector2(x, y)));
    bidang.holes.push(new THREE.Path([[-s, -s], [-s, s], [s, s], [s, -s]].map(([x, y]) => new THREE.Vector2(x, y))));
    const pasir = garisTepi(new THREE.Mesh(new THREE.ShapeGeometry(bidang), new THREE.MeshStandardMaterial({ color: warna('bahan-pasir-potong'), side: THREE.DoubleSide })));
    pasir.rotation.x = -Math.PI / 2;
    grup.add(pasir);
    const pola = pancung(v.l, atas, v.t, { color: warna('3d-alat') });
    pola.position.y = -v.t / 2 + 0.3 + (v.angkat / 100) * (v.t + 15);
    grup.add(pola);
    pg.gambar();
  }
  ui.saatBerubah((nama) => { bangun(ui.baca()); if (nama !== 'angkat') ui.kosongkan(); });
  ui.saatPeriksa((jawab) => {
    const v = ui.baca();
    const r = miring(v);
    if (Math.abs(jawab - r) <= 0.051) {
      return { benar: true, pesan: 'Benar.', hasil: `<dl>
        <dt>Tambahan satu sisi</dt><dd>${angka(r, 2)} mm</dd>
        <dt>Lebar atas pola</dt><dd>${angka(v.l + 2 * r, 2)} mm</dd></dl>
        <p>Naikkan tinggi pola dua kali lipat, lalu prediksi tambahannya.</p>` };
    }
    let pesan = 'Belum tepat. Gambar segitiga siku-siku dari tinggi pola dan sudut kemiringannya.';
    if (Math.abs(jawab - 2 * r) <= 0.1) pesan = 'Itu untuk berapa sisi?';
    else if (Math.abs(jawab - v.l - 2 * r) <= 0.1) pesan = 'Itu lebar atas pola. Berapa selisihnya dari dasar untuk satu sisi?';
    else if (Math.abs(jawab - v.t * Math.cos((v.sudut * Math.PI) / 180)) <= 0.1) pesan = 'Fungsi sudut mana yang menghubungkan tinggi dengan pergeseran ke samping?';
    return { benar: false, pesan };
  });
  bangun(ui.baca());
  return () => pg.hapus();
}
