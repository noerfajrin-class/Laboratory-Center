import { THREE, angka, kerangka, panggung, garisTepi } from './umum.js';
import { bubut, dekat } from '../hitung.js';
import { warna } from '../warna.js';

export function pasang(wadah) {
  const ui = kerangka(wadah, {
    tujuan: 'Amati lintasan pahat pada bubut memanjang. Tentukan berapa kali pemakanan sampai diameter yang diminta tercapai.',
    kontrol: [
      { id: 'd0', label: 'Diameter awal', min: 40, max: 80, langkah: 2, nilai: 50, satuan: 'mm' },
      { id: 'd1', label: 'Diameter akhir', min: 20, max: 78, langkah: 2, nilai: 40, satuan: 'mm' },
      { id: 'panjang', label: 'Panjang pemakanan', min: 20, max: 100, langkah: 5, nilai: 80, satuan: 'mm' },
      { id: 'a', label: 'Kedalaman potong', min: 0.5, max: 3, langkah: 0.5, nilai: 1, satuan: 'mm' },
      { id: 'f', label: 'Gerak makan', min: 0.05, max: 0.4, langkah: 0.05, nilai: 0.2, satuan: 'mm/putaran' },
      { id: 'vc', label: 'Kecepatan potong', min: 10, max: 120, langkah: 5, nilai: 30, satuan: 'm/menit' },
      { id: 'maju', label: 'Jalankan pahat', min: 0, max: 100, langkah: 0.5, nilai: 0, satuan: '%' },
    ],
    tanya: 'Berapa kali pemakanan yang diperlukan?',
    satuan: 'kali',
    catatan: 'Nilai awal hanya contoh. Sesuaikan kecepatan potong dan gerak makan dengan tabel bahan dan pahat yang dipakai di bengkel. Waktu dihitung pada putaran tetap dari diameter awal, tanpa gerak balik pahat.',
  });
  const pg = panggung(ui.kanvas, [60, 110, 210]);
  const grup = new THREE.Group();
  pg.scene.add(grup);
  const PJG = 130;

  function silinder(d, x0, x1, rona) {
    if (x1 - x0 < 0.01) return;
    const m = garisTepi(new THREE.Mesh(new THREE.CylinderGeometry(d / 2, d / 2, x1 - x0, 64), new THREE.MeshStandardMaterial({ color: rona, metalness: 0.3, roughness: 0.5 })));
    m.rotation.z = Math.PI / 2;
    m.position.x = (x0 + x1) / 2 - PJG / 2;
    grup.add(m);
  }

  function baca() {
    const v = ui.baca();
    if (v.d1 >= v.d0) { ui.setel('d1', v.d0 - 2); return ui.baca(); }
    return v;
  }

  function bangun(v) {
    pg.kosongkan(grup);
    const r = bubut(v);
    const posisi = (v.maju / 100) * r.langkah;
    const ke = Math.min(Math.floor(posisi), r.langkah - 1); // pemakanan yang sedang berjalan
    const bagian = posisi - ke;
    // Pahat bergerak dari ujung kanan ke arah cekam di kiri.
    const xPahat = PJG - bagian * v.panjang;
    const xBatas = PJG - v.panjang;
    const dBaru = r.diameter(ke + 1);
    silinder(v.d0, 0, xBatas, warna('logam-baja'));
    silinder(r.diameter(ke), xBatas, xPahat, warna('logam-baja'));
    silinder(dBaru, xPahat, PJG, warna('logam-potong'));
    const cekam = garisTepi(new THREE.Mesh(new THREE.CylinderGeometry(55, 55, 22, 48), new THREE.MeshStandardMaterial({ color: warna('logam-gelap') })));
    cekam.rotation.z = Math.PI / 2;
    cekam.position.x = -PJG / 2 - 11;
    grup.add(cekam);
    const bentuk = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(10, 5), new THREE.Vector2(10, 45), new THREE.Vector2(0, 45)]);
    const pahat = garisTepi(new THREE.Mesh(new THREE.ExtrudeGeometry(bentuk, { depth: 8, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: warna('3d-alat') })));
    pahat.rotation.x = Math.PI / 2;
    pahat.position.set(xPahat - PJG / 2, 4, dBaru / 2);
    grup.add(pahat);
    pg.gambar();
  }

  ui.saatBerubah((nama) => { bangun(baca()); if (nama !== 'maju') ui.kosongkan(); });
  ui.saatPeriksa((jawab) => {
    const v = baca();
    const r = bubut(v);
    if (jawab === r.langkah) {
      return { benar: true, pesan: 'Benar.', hasil: `<dl>
        <dt>Jumlah pemakanan</dt><dd>${angka(r.langkah)} kali</dd>
        <dt>Putaran spindel</dt><dd>${angka(r.putaran)} putaran/menit</dd>
        <dt>Waktu pemotongan</dt><dd>${angka(r.waktu, 1)} menit</dd></dl>
        <p>Ubah kedalaman potong, lalu prediksi perubahan waktunya sebelum memeriksa lagi.</p>` };
    }
    let pesan = 'Belum tepat. Jalankan pahat perlahan dan amati perubahan diameter pada setiap pemakanan.';
    if (dekat(jawab, Math.ceil((v.d0 - v.d1) / v.a - 1e-9))) pesan = 'Jika pahat masuk sedalam satu kali kedalaman potong, berapa diameter benda berkurang?';
    else if (dekat(jawab, (v.d0 - v.d1) / (2 * v.a))) pesan = 'Apakah jumlah pemakanan boleh berupa pecahan?';
    return { benar: false, pesan };
  });
  bangun(baca());
  return () => pg.hapus();
}
