import { THREE, angka, kerangka, panggung, garisTepi } from './umum.js';
import { pola } from '../hitung.js';
import { warna } from '../warna.js';

export function pasang(wadah) {
  const ui = kerangka(wadah, {
    tujuan: 'Tentukan ukuran pola agar tuangan masih cukup besar setelah menyusut dan dikerjakan mesin.',
    kontrol: [
      { id: 'p', label: 'Panjang produk', min: 60, max: 200, langkah: 10, nilai: 120, satuan: 'mm' },
      { id: 'l', label: 'Lebar produk', min: 40, max: 150, langkah: 10, nilai: 80, satuan: 'mm' },
      { id: 't', label: 'Tinggi produk', min: 20, max: 120, langkah: 10, nilai: 50, satuan: 'mm' },
      { id: 'susut', label: 'Penyusutan', min: 0, max: 3, langkah: 0.1, nilai: 1, satuan: '%' },
      { id: 'mesin', label: 'Kelonggaran pemesinan per sisi', min: 0, max: 6, langkah: 0.5, nilai: 3, satuan: 'mm' },
      { id: 'perbesar', label: 'Perbesar selisih di gambar', min: 1, max: 5, langkah: 1, nilai: 3, satuan: 'kali' },
    ],
    tanya: 'Berapa panjang pola yang harus dibuat?',
    satuan: 'mm',
    catatan: 'Nilai awal hanya contoh. Ambil angka penyusutan dan kelonggaran dari tabel paduan dan standar yang dipakai di laboratorium. Kemiringan pola, saluran tuang, dan penambah belum dihitung.',
  });
  const pg = panggung(ui.kanvas, [170, 150, 240]);
  const grup = new THREE.Group();
  pg.scene.add(grup);

  const balok = (x, y, z, opsi) => garisTepi(new THREE.Mesh(new THREE.BoxGeometry(x, y, z), new THREE.MeshStandardMaterial(opsi)));
  function bangun(v) {
    pg.kosongkan(grup);
    const u = (n) => n + (pola(n, v) - n) * v.perbesar;
    grup.add(balok(v.p, v.t, v.l, { color: warna('logam-kikir'), metalness: 0.4, roughness: 0.5 }));
    grup.add(balok(u(v.p), u(v.t), u(v.l), { color: warna('3d-alat'), transparent: true, opacity: 0.3, depthWrite: false }));
    pg.gambar();
  }

  ui.saatBerubah((nama) => { bangun(ui.baca()); if (nama !== 'perbesar') ui.kosongkan(); });
  ui.saatPeriksa((jawab) => {
    const v = ui.baca();
    const benar = pola(v.p, v);
    const sama = (x) => Math.abs(jawab - x) <= 0.051; // pembulatan satu desimal
    if (sama(benar)) {
      const isi = pola(v.p, v) * pola(v.l, v) * pola(v.t, v);
      return { benar: true, pesan: 'Benar.', hasil: `<dl>
        <dt>Ukuran pola</dt><dd>${angka(pola(v.p, v), 1)} × ${angka(pola(v.l, v), 1)} × ${angka(pola(v.t, v), 1)} mm</dd>
        <dt>Isi pola</dt><dd>${angka(isi / 1000, 1)} cm³</dd>
        <dt>Isi produk jadi</dt><dd>${angka((v.p * v.l * v.t) / 1000, 1)} cm³</dd></dl>
        <p>Di gambar, produk berwarna abu-abu dan pola berwarna jingga.</p>` };
    }
    let pesan = 'Belum tepat. Urutkan dari ukuran produk, tambahkan kelonggaran pemesinan, lalu perhitungkan penyusutan.';
    if (sama(v.p)) pesan = 'Apa yang terjadi pada ukuran logam saat mendingin dan saat dikerjakan mesin?';
    else if (sama(v.p * (1 + v.susut / 100))) pesan = 'Penyusutan sudah dihitung. Bagian mana yang akan dibuang saat pemesinan?';
    else if (sama(v.p + 2 * v.mesin)) pesan = 'Kelonggaran pemesinan sudah dihitung. Apa yang terjadi saat logam mendingin?';
    else if (sama((v.p + v.mesin) * (1 + v.susut / 100))) pesan = 'Ada berapa sisi yang dikerjakan mesin pada arah panjang?';
    return { benar: false, pesan };
  });
  bangun(ui.baca());
  return () => pg.hapus();
}
