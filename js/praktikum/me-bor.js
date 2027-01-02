import { THREE, angka, kerangka, panggung, garisTepi } from './umum.js';
import { ULIR, borTap } from '../hitung.js';
import { warna } from '../warna.js';

export function pasang(wadah) {
  const ui = kerangka(wadah, {
    tujuan: 'Siapkan lubang untuk ulir dalam. Tentukan diameter bor, lalu turunkan bor sampai menembus pelat.',
    kontrol: [
      { id: 'ulir', label: 'Ulir metrik', jenis: 'pilih', nilai: '8', opsi: Object.entries(ULIR).map(([d, j]) => [d, `M${d} × ${angka(j, 2)}`]) },
      { id: 'tebal', label: 'Tebal pelat', min: 5, max: 30, langkah: 1, nilai: 15, satuan: 'mm' },
      { id: 'vc', label: 'Kecepatan potong', min: 10, max: 60, langkah: 5, nilai: 25, satuan: 'm/menit' },
      { id: 'turun', label: 'Turunkan bor', min: 0, max: 100, langkah: 1, nilai: 20, satuan: '%' },
    ],
    tanya: 'Berapa diameter bor sebelum lubang ditap?',
    satuan: 'mm',
    catatan: 'Diameter bor dihitung dari diameter ulir dikurangi jarak ulir. Di bengkel, pilih mata bor terdekat dari tabel. Kedalaman tembus memperhitungkan ujung bor bersudut 118° sebesar 0,3 kali diameter.',
  });
  const pg = panggung(ui.kanvas, [55, 45, 80]);
  const grup = new THREE.Group();
  pg.scene.add(grup);
  const tambah = (geo, opsi, y) => { const m = garisTepi(new THREE.Mesh(geo, new THREE.MeshStandardMaterial(opsi))); m.position.y = y; grup.add(m); return m; };
  const baca = () => { const v = ui.baca(); return { ...v, r: borTap(v) }; };
  function bangun({ tebal, turun, r }) {
    pg.kosongkan(grup);
    const jari = r.bor / 2;
    const ujung = 0.3 * r.bor;
    tambah(new THREE.BoxGeometry(50, tebal, 40), { color: warna('logam-baja'), transparent: true, opacity: 0.4, depthWrite: false }, -tebal / 2);
    const y = 12 - (turun / 100) * (12 + r.dalam); // posisi ujung bor, 0 = permukaan pelat
    const dalam = Math.min(tebal, -y - ujung);
    if (dalam > 0.1) tambah(new THREE.CylinderGeometry(jari + 0.05, jari + 0.05, dalam, 40, 1, true), { color: warna('3d-utama'), side: THREE.DoubleSide }, -dalam / 2);
    tambah(new THREE.ConeGeometry(jari, ujung, 40), { color: warna('3d-alat') }, y + ujung / 2).rotation.x = Math.PI;
    tambah(new THREE.CylinderGeometry(jari, jari, 45, 40), { color: warna('3d-alat'), metalness: 0.3 }, y + ujung + 22.5);
    pg.gambar();
  }
  ui.saatBerubah((nama) => { bangun(baca()); if (nama !== 'turun') ui.kosongkan(); });
  ui.saatPeriksa((jawab) => {
    const { ulir, tebal, r } = baca();
    if (Math.abs(jawab - r.bor) <= 0.06) {
      return { benar: true, pesan: 'Benar.', hasil: `<dl>
        <dt>Diameter bor</dt><dd>${angka(r.bor, 2)} mm</dd>
        <dt>Putaran spindel</dt><dd>${angka(r.putaran)} putaran/menit</dd>
        <dt>Gerak turun sampai tembus</dt><dd>${angka(r.dalam, 1)} mm</dd></dl>
        <p>Ganti ukuran ulirnya, lalu prediksi apakah putaran spindel naik atau turun.</p>` };
    }
    let pesan = 'Belum tepat. Cari diameter ulir dan jarak ulir dari kodenya.';
    if (jawab === ulir) pesan = 'Jika lubang dibuat sebesar diameter ulir, apakah masih ada bahan untuk dipotong tap?';
    else if (Math.abs(jawab - (ulir - 2 * r.jarak)) < 0.01) pesan = 'Berapa kali jarak ulir yang perlu dikurangkan?';
    else if (jawab === tebal) pesan = 'Itu tebal pelat. Ukuran bor ditentukan oleh ulirnya.';
    return { benar: false, pesan };
  });
  bangun(baca());
  return () => pg.hapus();
}
