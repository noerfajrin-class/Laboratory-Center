import { THREE, angka, kerangka, panggung, garisTepi } from './umum.js';
import { dekat, frais } from '../hitung.js';
import { warna } from '../warna.js';

export function pasang(wadah) {
  const ui = kerangka(wadah, {
    tujuan: 'Ratakan permukaan balok dengan pisau frais muka. Hitung gerak meja mesin dari gerak makan per gigi.',
    kontrol: [
      { id: 'd', label: 'Diameter pisau', min: 40, max: 100, langkah: 10, nilai: 50, satuan: 'mm' },
      { id: 'z', label: 'Jumlah gigi', min: 2, max: 8, langkah: 1, nilai: 4 },
      { id: 'vc', label: 'Kecepatan potong', min: 10, max: 120, langkah: 5, nilai: 30, satuan: 'm/menit' },
      { id: 'fz', label: 'Gerak makan per gigi', min: 0.05, max: 0.3, langkah: 0.05, nilai: 0.1, satuan: 'mm' },
      { id: 'panjang', label: 'Panjang benda', min: 80, max: 200, langkah: 10, nilai: 120, satuan: 'mm' },
      { id: 'maju', label: 'Jalankan meja', min: 0, max: 100, langkah: 1, nilai: 30, satuan: '%' },
    ],
    tanya: 'Berapa gerak meja mesin?',
    satuan: 'mm/menit',
    catatan: 'Nilai awal hanya contoh. Ambil kecepatan potong dan gerak makan dari tabel bahan dan pisau. Jawaban boleh dibulatkan dengan selisih sampai 1%. Waktu dihitung untuk satu kali jalan, termasuk panjang masuk dan keluar sebesar diameter pisau.',
  });
  const pg = panggung(ui.kanvas, [140, 150, 210]);
  const grup = new THREE.Group();
  pg.scene.add(grup);
  const kotak = (x0, x1, t, rona) => {
    if (x1 - x0 < 0.01) return;
    const m = garisTepi(new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, t, 36), new THREE.MeshStandardMaterial({ color: rona, metalness: 0.2 })));
    m.position.set((x0 + x1) / 2, t / 2, 0);
    grup.add(m);
  };
  function bangun(v) {
    pg.kosongkan(grup);
    const ujung = v.panjang / 2;
    const x = -ujung - v.d / 2 + (v.maju / 100) * (v.panjang + v.d); // pusat pisau terhadap benda
    const batas = Math.max(-ujung, Math.min(ujung, x + v.d / 2));
    kotak(-ujung, batas, 36, warna('logam-potong'));
    kotak(batas, ujung, 40, warna('logam-baja'));
    const pisau = new THREE.Group();
    pisau.position.set(x, 36, 0);
    const badan = garisTepi(new THREE.Mesh(new THREE.CylinderGeometry(v.d / 2 - 3, v.d / 2 - 3, 24, 48), new THREE.MeshStandardMaterial({ color: warna('logam-gelap') })));
    badan.position.y = 14;
    pisau.add(badan);
    for (let i = 0; i < v.z; i += 1) {
      const a = (i / v.z) * 2 * Math.PI + v.maju * 0.35;
      const gigi = garisTepi(new THREE.Mesh(new THREE.BoxGeometry(8, 12, 5), new THREE.MeshStandardMaterial({ color: warna('3d-alat') })));
      gigi.position.set(Math.cos(a) * (v.d / 2 - 4), 6, Math.sin(a) * (v.d / 2 - 4));
      gigi.rotation.y = -a;
      pisau.add(gigi);
    }
    const poros = new THREE.Mesh(new THREE.CylinderGeometry(10, 10, 40, 32), new THREE.MeshStandardMaterial({ color: warna('logam-baja') }));
    poros.position.y = 46;
    pisau.add(poros);
    grup.add(pisau);
    pg.gambar();
  }
  ui.saatBerubah((nama) => { bangun(ui.baca()); if (nama !== 'maju') ui.kosongkan(); });
  ui.saatPeriksa((jawab) => {
    const v = ui.baca();
    const r = frais(v);
    if (dekat(jawab, r.gerak, 0.01)) {
      return { benar: true, pesan: 'Benar.', hasil: `<dl>
        <dt>Putaran spindel</dt><dd>${angka(r.putaran)} putaran/menit</dd>
        <dt>Gerak meja</dt><dd>${angka(r.gerak, 1)} mm/menit</dd>
        <dt>Waktu satu kali jalan</dt><dd>${angka(r.waktu, 2)} menit</dd></dl>
        <p>Tambah jumlah gigi pisau, lalu prediksi perubahan waktunya.</p>` };
    }
    let pesan = 'Belum tepat. Hitung putaran spindel dulu, lalu cari jarak yang ditempuh meja dalam satu putaran.';
    if (dekat(jawab, r.putaran, 0.01)) pesan = 'Itu putaran spindel. Berapa jauh meja bergerak dalam satu putaran?';
    else if (dekat(jawab, v.fz * r.putaran, 0.01)) pesan = 'Berapa gigi yang memotong dalam satu putaran?';
    else if (dekat(jawab, v.fz * v.z, 0.01)) pesan = 'Itu gerak makan per putaran. Berapa putaran dalam satu menit?';
    return { benar: false, pesan };
  });
  bangun(ui.baca());
  return () => pg.hapus();
}
