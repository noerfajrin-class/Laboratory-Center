import { THREE, angka, kerangka, panggung, garisTepi } from './umum.js';
import { bentangan, dekat } from '../hitung.js';
import { warna } from '../warna.js';

const WARNA = { alas: warna('3d-utama'), panjang: warna('3d-alat'), lebar: warna('3d-sisi-lebar'), tutup: warna('3d-selesai') };

export function pasang(wadah) {
  const ui = kerangka(wadah, {
    tujuan: 'Rancang sebuah balok, bentangkan sisi-sisinya, lalu hitung bahan dan pemakaian lembarannya.',
    kontrol: [
      { id: 'p', label: 'Panjang', min: 40, max: 200, langkah: 10, nilai: 100, satuan: 'mm' },
      { id: 'l', label: 'Lebar', min: 40, max: 200, langkah: 10, nilai: 60, satuan: 'mm' },
      { id: 't', label: 'Tinggi', min: 20, max: 150, langkah: 10, nilai: 40, satuan: 'mm' },
      { id: 'tutup', label: 'Balok memakai tutup', jenis: 'cek', nilai: true },
      { id: 'w', label: 'Lebar lembaran', min: 300, max: 1200, langkah: 50, nilai: 600, satuan: 'mm' },
      { id: 'h', label: 'Panjang lembaran', min: 300, max: 2400, langkah: 50, nilai: 1200, satuan: 'mm' },
      { id: 'buka', label: 'Bentangkan', min: 0, max: 100, langkah: 1, nilai: 0, satuan: '%' },
    ],
    tanya: 'Berapa luas bahan untuk satu balok dengan ukuran di atas?',
    satuan: 'mm²',
    catatan: 'Tebal bahan, sambungan, dan lebar potong belum dihitung. Jumlah per lembar memakai susunan baris sejajar, jadi susunan lain mungkin memuat lebih banyak.',
  });
  const pg = panggung(ui.kanvas, [170, 260, 330]);
  const grup = new THREE.Group();
  pg.scene.add(grup);

  const sisi = (x, z, rona) => garisTepi(new THREE.Mesh(
    new THREE.BoxGeometry(x, 1, z), new THREE.MeshStandardMaterial({ color: rona, side: THREE.DoubleSide })));

  function bangun(v) {
    pg.kosongkan(grup);
    const sudut = (1 - v.buka / 100) * Math.PI / 2;
    grup.add(sisi(v.p, v.l, WARNA.alas));
    // Tiap dinding berputar pada engsel di tepi alas.
    const dinding = (px, pz, putar, lebar, rona) => {
      const arah = new THREE.Group();
      arah.position.set(px, 0, pz);
      arah.rotation.y = putar;
      const engsel = new THREE.Group();
      engsel.rotation.x = -sudut;
      const m = sisi(lebar, v.t, rona);
      m.position.z = v.t / 2;
      engsel.add(m);
      arah.add(engsel);
      grup.add(arah);
      return engsel;
    };
    dinding(0, v.l / 2, 0, v.p, WARNA.panjang);
    const belakang = dinding(0, -v.l / 2, Math.PI, v.p, WARNA.panjang);
    dinding(v.p / 2, 0, Math.PI / 2, v.l, WARNA.lebar);
    dinding(-v.p / 2, 0, -Math.PI / 2, v.l, WARNA.lebar);
    if (v.tutup) {
      const engsel = new THREE.Group();
      engsel.position.z = v.t;
      engsel.rotation.x = -sudut;
      const m = sisi(v.p, v.l, WARNA.tutup);
      m.position.z = v.l / 2;
      engsel.add(m);
      belakang.add(engsel);
    }
    pg.gambar();
  }

  ui.saatBerubah((nama) => { bangun(ui.baca()); if (nama !== 'buka') ui.kosongkan(); });
  ui.saatPeriksa((jawab) => {
    const v = ui.baca();
    const r = bentangan(v, v);
    if (dekat(jawab, r.luas)) {
      return { benar: true, pesan: 'Benar. Luasnya sesuai dengan jumlah semua sisi.', hasil: `<dl>
        <dt>Luas bahan satu balok</dt><dd>${angka(r.luas)} mm²</dd>
        <dt>Ukuran pola bentangan</dt><dd>${angka(r.lebarPola)} × ${angka(r.tinggiPola)} mm</dd>
        <dt>Jumlah balok per lembar</dt><dd>${angka(r.jumlah)}</dd>
        <dt>Lembaran yang terpakai</dt><dd>${angka(r.efisiensi * 100, 1)}%</dd></dl>
        <p>Ubah ukuran lembaran, lalu cari ukuran yang membuat persentase terpakai paling tinggi.</p>` };
    }
    const satuSisi = v.p * v.l + v.p * v.t + v.l * v.t;
    let pesan = 'Belum tepat. Bentangkan balok sampai 100%, lalu hitung luas tiap sisi satu per satu.';
    if (dekat(jawab, satuSisi)) pesan = 'Sisi mana saja yang sudah kamu hitung? Cocokkan jumlahnya dengan sisi pada bentangan.';
    else if (dekat(jawab, v.p * v.l * v.t)) pesan = 'Besaran apa yang kamu hitung, isi balok atau luas bahannya?';
    else if (dekat(jawab * 100, r.luas)) pesan = 'Periksa satuannya. Jawaban diminta dalam mm².';
    else if (!v.tutup && dekat(jawab, 2 * satuSisi)) pesan = 'Apakah balok ini memakai tutup?';
    return { benar: false, pesan };
  });
  bangun(ui.baca());
  return () => pg.hapus();
}
