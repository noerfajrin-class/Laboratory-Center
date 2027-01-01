const SITUS = 'https://noerfajrin-class.github.io/Halaman-Belajar/';
const MATERI = [
  ['Percabangan', [
    ['Struktur if - else', 'materi_4_1_if_else'],
    ['Struktur switch - case', 'materi_4_2_switch_case']]],
  ['Perulangan', [
    ['Perulangan for', 'materi_5_1_loop_for'],
    ['Perulangan while dan do-while', 'materi_5_2_loop_while']]],
];

export function pasang(wadah) {
  wadah.innerHTML = `
    <p class="pengantar">Pelajari percabangan dan perulangan, lalu coba kodenya langsung. Materi terbuka di Halaman Belajar pada tab baru.</p>
    <div class="materi">${MATERI.map(([judul, isi]) => `<section><h2>${judul}</h2><ul class="daftar-lab">${isi.map(([nama, id]) =>
      `<li><a class="judul-lab" href="${SITUS}materi.html?id=${id}" target="_blank" rel="noopener">${nama} ↗</a></li>`).join('')}</ul></section>`).join('')}</div>
    <p><a href="${SITUS}flowchart.html" target="_blank" rel="noopener">Buka editor diagram alir ↗</a> untuk menyusun alur sebelum menulis kode.</p>`;
}
