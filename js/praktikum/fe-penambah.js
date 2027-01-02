import { THREE, angka, kerangka, panggung, garisTepi } from './umum.js';
import { dekat, penambah } from '../hitung.js';
import { warna } from '../warna.js';

export function pasang(wadah) {
  const ui = kerangka(wadah, {
    tujuan: 'Tentukan ukuran penambah supaya logamnya membeku paling akhir dan bisa mengisi penyusutan tuangan.',
    kontrol: [
      { id: 'p', label: 'Panjang tuangan', min: 60, max: 200, langkah: 10, nilai: 120, satuan: 'mm' },
      { id: 'l', label: 'Lebar tuangan', min: 40, max: 150, langkah: 10, nilai: 80, satuan: 'mm' },
      { id: 't', label: 'Tebal tuangan', min: 10, max: 100, langkah: 5, nilai: 40, satuan: 'mm' },
    ],
    tanya: 'Berapa diameter penambah jika tingginya sama dengan diameternya?',
    satuan: 'mm',
    catatan: 'Modulus penambah diambil 1,2 kali modulus tuangan. Luas sambungan antara penambah dan tuangan diabaikan, dan kecukupan isi penambah belum diperiksa. Jawaban boleh dibulatkan dengan selisih sampai 1%.',
  });
  const pg = panggung(ui.kanvas, [190, 170, 300]);
  const grup = new THREE.Group();
  pg.scene.add(grup);
  const tambah = (geo, rona, x, y) => { const m = garisTepi(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: rona, metalness: 0.2 }))); m.position.set(x, y, 0); grup.add(m); };
  function bangun(v) {
    pg.kosongkan(grup);
    const { diameter: D } = penambah(v);
    const geser = -(D + 20) / 2;
    tambah(new THREE.BoxGeometry(v.p, v.t, v.l), warna('logam-kikir'), geser, v.t / 2);
    tambah(new THREE.BoxGeometry(22, Math.min(v.t, D) * 0.5, D * 0.5), warna('logam-baja'), geser + v.p / 2 + 10, v.t / 2);
    tambah(new THREE.CylinderGeometry(D / 2, D / 2, D, 48), warna('3d-alat'), geser + v.p / 2 + 20 + D / 2, D / 2);
    pg.gambar();
  }
  ui.saatBerubah(() => { bangun(ui.baca()); ui.kosongkan(); });
  ui.saatPeriksa((jawab) => {
    const r = penambah(ui.baca());
    if (dekat(jawab, r.diameter, 0.01)) {
      return { benar: true, pesan: 'Benar.', hasil: `<dl>
        <dt>Modulus tuangan</dt><dd>${angka(r.modulus, 2)} mm</dd>
        <dt>Modulus penambah</dt><dd>${angka(r.perlu, 2)} mm</dd>
        <dt>Diameter dan tinggi penambah</dt><dd>${angka(r.diameter, 1)} mm</dd>
        <dt>Isi penambah</dt><dd>${angka(r.isi / 1000)} cm³</dd></dl>
        <p>Tipiskan tuangan tanpa mengubah panjang dan lebarnya, lalu prediksi ukuran penambahnya.</p>` };
    }
    let pesan = 'Belum tepat. Hitung isi dan luas permukaan tuangan, lalu bagi keduanya untuk mendapatkan modulus.';
    if (dekat(jawab, r.modulus, 0.01) || dekat(jawab, r.perlu, 0.01)) pesan = 'Itu modulus. Bagaimana hubungan modulus silinder dengan diameternya?';
    else if (dekat(jawab, 6 * r.modulus, 0.01)) pesan = 'Dengan ukuran itu, mana yang membeku lebih dulu, tuangan atau penambah?';
    else if (dekat(jawab, 2 * r.diameter, 0.01)) pesan = 'Apakah semua sisi tuangan sudah masuk ke luas permukaan?';
    return { benar: false, pesan };
  });
  bangun(ui.baca());
  return () => pg.hapus();
}
