// Editor kode C dari OneCompiler. pasangEditor(wadah) mengembalikan fungsi buka(kode).
const ASAL = 'https://onecompiler.com';

export function pasangEditor(wadah) {
  let bingkai = null;
  let isi = '';
  const kirim = () => bingkai.contentWindow?.postMessage({ eventType: 'populateCode', language: 'c', files: [{ name: 'Main.c', content: isi }] }, ASAL);
  return (kode) => {
    isi = kode;
    if (bingkai) { kirim(); return; }
    bingkai = document.createElement('iframe');
    bingkai.title = 'Editor kode C';
    bingkai.src = `${ASAL}/embed/c?hideNew=true&hideTitle=true&hideLanguageSelection=true&listenToEvents=true`;
    bingkai.addEventListener('load', () => setTimeout(kirim, 800));
    wadah.append(bingkai);
  };
}
