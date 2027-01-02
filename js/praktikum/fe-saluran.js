import { THREE, angka, kerangka, panggung, garisTepi } from './umum.js';
import { dekat, saluran } from '../hitung.js';
import { warna } from '../warna.js';

export function pasang(wadah) {
  const ui = kerangka(wadah, {
    tujuan: 'Tentukan penampang tersempit pada saluran tuang supaya cetakan terisi dalam waktu yang direncanakan.',
    kontrol: [
      { id: 'massa', label: 'Massa logam cair', min: 1, max: 50, langkah: 1, nilai: 10, satuan: 'kg' },
      { id: 'rapat', label: 'Massa jenis logam cair', min: 2.3, max: 8, langkah: 0.1, nilai: 7, satuan: 'g/cm³' },
      { id: 'waktu', label: 'Waktu tuang', min: 2, max: 30, langkah: 1, nilai: 8, satuan: 'detik' },
      { id: 'tekan', label: 'Tinggi tekan', min: 50, max: 300, langkah: 10, nilai: 150, satuan: 'mm' },
      { id: 'c', label: 'Faktor aliran', min: 0.4, max: 0.9, langkah: 0.05, nilai: 0.8 },
      { id: 'isi', label: 'Isi cetakan', min: 0, max: 100, langkah: 1, nilai: 40, satuan: '%' },
    ],
    tanya: 'Berapa luas penampang tersempit?',
    satuan: 'mm²',
    catatan: 'Tinggi tekan dianggap tetap selama penuangan. Nilai awal hanya contoh, jadi ambil massa jenis, waktu tuang, dan faktor aliran dari acuan laboratorium. Jawaban boleh dibulatkan dengan selisih sampai 2%.',
  });
  const pg = panggung(ui.kanvas, [200, 170, 330]);
  const grup = new THREE.Group();
  pg.scene.add(grup);
  const LOGAM = warna('logam-cair');
  const tambah = (geo, opsi, x, y) => { const m = garisTepi(new THREE.Mesh(geo, new THREE.MeshStandardMaterial(opsi))); m.position.set(x, y, 0); grup.add(m); };
  function bangun(v) {
    pg.kosongkan(grup);
    const bawah = Math.sqrt(saluran(v).luas / Math.PI);
    const H = v.tekan;
    const dasar = -H / 2;
    const alir = v.isi > 0 && v.isi < 100;
    const rona = alir ? LOGAM : warna('logam-baja');
    tambah(new THREE.CylinderGeometry(Math.max(bawah * 1.5, bawah + 4), bawah, H, 40), { color: rona }, -90, 0);
    tambah(new THREE.CylinderGeometry(bawah * 1.5 + 22, bawah * 1.5 + 6, 22, 40), { color: rona }, -90, H / 2 + 11);
    tambah(new THREE.BoxGeometry(100, 12, 16), { color: rona }, -45, dasar - 6);
    const t = 45;
    tambah(new THREE.BoxGeometry(100, t, 80), { color: warna('bahan-pasir'), transparent: true, opacity: 0.3, depthWrite: false }, 55, dasar - 12 + t / 2);
    const tinggi = (v.isi / 100) * t;
    if (tinggi > 0.1) tambah(new THREE.BoxGeometry(99, tinggi, 79), { color: LOGAM }, 55, dasar - 12 + tinggi / 2);
    pg.gambar();
  }
  ui.saatBerubah((nama) => { bangun(ui.baca()); if (nama !== 'isi') ui.kosongkan(); });
  ui.saatPeriksa((jawab) => {
    const v = ui.baca();
    const r = saluran(v);
    if (dekat(jawab, r.luas, 0.02)) {
      return { benar: true, pesan: 'Benar.', hasil: `<dl>
        <dt>Luas penampang tersempit</dt><dd>${angka(r.luas, 1)} mm²</dd>
        <dt>Diameter saluran bulat</dt><dd>${angka(2 * Math.sqrt(r.luas / Math.PI), 1)} mm</dd>
        <dt>Isi logam cair</dt><dd>${angka(r.isi / 1000)} cm³</dd>
        <dt>Kecepatan teoretis</dt><dd>${angka(r.laju / 1000, 2)} m/detik</dd></dl>
        <p>Ubah waktu tuang menjadi setengahnya, lalu prediksi perubahan luasnya.</p>` };
    }
    let pesan = 'Belum tepat. Hitung isi logam cair dan kecepatan alirannya lebih dulu.';
    if (dekat(jawab, r.luas * v.c, 0.02)) pesan = 'Apakah faktor aliran sudah dipakai?';
    else if (dekat(jawab, r.luas * v.waktu, 0.02)) pesan = 'Berapa lama logam mengalir lewat penampang itu?';
    else if (dekat(jawab * 100, r.luas, 0.02)) pesan = 'Periksa satuannya. Jawaban diminta dalam mm².';
    return { benar: false, pesan };
  });
  bangun(ui.baca());
  return () => pg.hapus();
}
