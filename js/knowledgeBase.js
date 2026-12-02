/** Entitas: satu gejala (fakta). */
class Gejala {
  /** @param {string} kode G01.. @param {string} nama @param {string} kategori */
  constructor(kode, nama, kategori) { Object.assign(this, { kode, nama, kategori }); }
}

/** Entitas: penyakit beserta penyebab dan solusi. */
class Penyakit {
  constructor(kode, nama, deskripsi, penyebab, karantina, pengobatan) {
    Object.assign(this, { kode, nama, deskripsi, penyebab, karantina, pengobatan });
  }
}

/** Entitas: aturan IF kondisi(gejala) THEN penyakit. */
class AturanForwardChaining {
  /** @param {string} kode @param {string[]} kondisi kode gejala @param {string} penyakitKode */
  constructor(kode, kondisi, penyakitKode) { Object.assign(this, { kode, kondisi, penyakitKode }); }
  /** @param {Set<string>} fakta @returns {boolean} true bila seluruh kondisi ada di fakta */
  terpenuhi(fakta) { return this.kondisi.length > 0 && this.kondisi.every(k => fakta.has(k)); }
  toString() { return `IF ${this.kondisi.join(' AND ')} THEN ${this.penyakitKode}`; }
}

/** Repositori basis pengetahuan; persisten via localStorage. */
class KnowledgeBase {
  static KEY = 'fc_cupang_kb_v1';
  static KATEGORI = ['Sirip', 'Tubuh/Sisik', 'Mata/Insang', 'Perilaku Berenang'];

  constructor() { this.muat(); }

  /** Data awal dari pakar (dipakai saat pertama kali / reset). */
  static seed() {
    const g = (k, n, c) => new Gejala(k, n, c);
    return {
      gejala: [
        g('G01', 'Bintik putih seperti butiran garam di tubuh', 'Tubuh/Sisik'),
        g('G02', 'Bintik putih di sirip', 'Sirip'),
        g('G03', 'Menggosokkan tubuh ke dekorasi/dasar akuarium', 'Perilaku Berenang'),
        g('G04', 'Tepi sirip rusak, bergerigi atau menguntit', 'Sirip'),
        g('G05', 'Tepi sirip kehitaman atau kemerahan', 'Sirip'),
        g('G06', 'Sirip menguncup/menempel di badan', 'Sirip'),
        g('G07', 'Lapisan seperti debu keemasan/kuning di tubuh', 'Tubuh/Sisik'),
        g('G08', 'Megap-megap di permukaan, napas cepat', 'Perilaku Berenang'),
        g('G09', 'Perut membengkak', 'Tubuh/Sisik'),
        g('G10', 'Sisik berdiri seperti buah nanas', 'Tubuh/Sisik'),
        g('G11', 'Mata menonjol keluar', 'Mata/Insang'),
        g('G12', 'Mata keruh atau berawan', 'Mata/Insang'),
        g('G13', 'Nafsu makan hilang', 'Perilaku Berenang'),
        g('G14', 'Lemas, diam di dasar akuarium', 'Perilaku Berenang'),
        g('G15', 'Bercak putih seperti kapas di mulut/tubuh', 'Tubuh/Sisik'),
        g('G16', 'Luka atau borok di mulut', 'Mata/Insang'),
        g('G17', 'Insang pucat atau rusak', 'Mata/Insang'),
        g('G18', 'Berenang miring/tidak seimbang', 'Perilaku Berenang')
      ],
      penyakit: [
        new Penyakit('P01', 'White Spot (Ich)', 'Infeksi parasit Ichthyophthirius multifiliis dengan bintik putih khas.',
          'Parasit protozoa; pemicu: suhu air turun mendadak dan stres.',
          'Pindahkan ke wadah 5–10 L terpisah dan naikkan suhu bertahap ke 29–30 °C.',
          ['Beri garam ikan 1–3 g/L secara bertahap.', 'Ganti air 25–50% setiap hari.', 'Gunakan obat anti-parasit (methylene blue/malachite green) sesuai dosis kemasan.', 'Lanjutkan perawatan 3 hari setelah bintik hilang.']),
        new Penyakit('P02', 'Fin Rot (Busuk Sirip)', 'Infeksi bakteri yang menggerogoti sirip.',
          'Bakteri (Aeromonas/Pseudomonas) akibat air kotor dan sirip luka.',
          'Pisahkan ikan; gunakan wadah bersih dengan air mengendap.',
          ['Ganti air 50% setiap hari.', 'Tambahkan daun ketapang atau garam 1 g/L.', 'Berikan antibiotik ikan sesuai dosis kemasan.', 'Pastikan aerasi lembut dan pakan tidak berlebih.']),
        new Penyakit('P03', 'Velvet (Oodinium)', 'Parasit alga bersel satu yang membentuk lapisan seperti beludru.',
          'Parasit Oodinium; sering muncul pada air keruh dan ikan stres.',
          'Pisahkan ikan dan redupkan cahaya wadah karena parasit bergantung pada cahaya.',
          ['Gelapkan wadah 5–7 hari.', 'Beri garam 2 g/L dan suhu 28–30 °C.', 'Gunakan obat berbahan tembaga hanya sesuai petunjuk kemasan.', 'Ganti air 30% tiap hari.']),
        new Penyakit('P04', 'Dropsy (Sisik Nanas)', 'Penumpukan cairan tubuh akibat gangguan organ dalam.',
          'Infeksi bakteri sistemik dan kerusakan ginjal; prognosis berat.',
          'Karantina segera di wadah kecil, air bersih, suhu stabil 27–28 °C.',
          ['Rendam Epsom salt 1–3 g/L.', 'Berikan antibiotik spektrum luas sesuai dosis kemasan.', 'Beri pakan bergizi sedikit-sedikit.', 'Konsultasikan ke dokter hewan ikan bila tidak membaik dalam 3 hari.']),
        new Penyakit('P05', 'Pop Eye (Mata Bengkak)', 'Satu atau kedua mata menonjol keluar.',
          'Infeksi bakteri, cedera, atau kualitas air buruk.',
          'Pisahkan dari ikan lain dan hindari dekorasi tajam.',
          ['Ganti air 30–50% rutin.', 'Rendam Epsom salt 1–3 g/L.', 'Berikan antibiotik bila disertai infeksi.', 'Periksa kadar amonia dan nitrit air.']),
        new Penyakit('P06', 'Columnaris (Jamur Mulut)', 'Infeksi Flavobacterium columnare yang tampak seperti jamur.',
          'Bakteri; menular cepat pada air hangat berkualitas buruk.',
          'Karantina ketat dan pisahkan peralatan.',
          ['Beri garam 1–2 g/L.', 'Berikan antibiotik berspektrum luas sesuai kemasan.', 'Ganti air 50% harian.', 'Disinfeksi wadah dan alat sebelum dipakai ulang.'])
      ],
      aturan: [
        new AturanForwardChaining('R01', ['G01', 'G02', 'G03', 'G08'], 'P01'),
        new AturanForwardChaining('R02', ['G04', 'G05', 'G06', 'G13'], 'P02'),
        new AturanForwardChaining('R03', ['G07', 'G03', 'G08', 'G17'], 'P03'),
        new AturanForwardChaining('R04', ['G09', 'G10', 'G13', 'G14'], 'P04'),
        new AturanForwardChaining('R05', ['G11', 'G12', 'G13', 'G18'], 'P05'),
        new AturanForwardChaining('R06', ['G15', 'G16', 'G17', 'G14'], 'P06')
      ]
    };
  }

  /** Memuat dari localStorage, fallback ke seed. */
  muat() {
    let data;
    try { data = JSON.parse(localStorage.getItem(KnowledgeBase.KEY)); } catch { data = null; }
    if (!data) data = KnowledgeBase.seed();
    this.gejala = data.gejala.map(o => Object.assign(new Gejala(), o));
    this.penyakit = data.penyakit.map(o => Object.assign(new Penyakit(), o));
    this.aturan = data.aturan.map(o => Object.assign(new AturanForwardChaining(), o));
    this.simpan();
  }
  simpan() {
    localStorage.setItem(KnowledgeBase.KEY, JSON.stringify({ gejala: this.gejala, penyakit: this.penyakit, aturan: this.aturan }));
  }
  reset() { localStorage.removeItem(KnowledgeBase.KEY); this.muat(); }

  cariGejala(kode) { return this.gejala.find(x => x.kode === kode); }
  cariPenyakit(kode) { return this.penyakit.find(x => x.kode === kode); }

  /** Kode berikutnya, mis. G19. @param {'gejala'|'penyakit'|'aturan'} tipe */
  kodeBerikut(tipe) {
    const prefix = { gejala: 'G', penyakit: 'P', aturan: 'R' }[tipe];
    const max = this[tipe].reduce((m, x) => Math.max(m, parseInt(x.kode.slice(1), 10) || 0), 0);
    return prefix + String(max + 1).padStart(2, '0');
  }

  /** Tambah/ubah entitas; kode yang sama diganti. */
  upsert(tipe, item) {
    const list = this[tipe]; const i = list.findIndex(x => x.kode === item.kode);
    i >= 0 ? list.splice(i, 1, item) : list.push(item);
    this.simpan();
  }

  /** Hapus entitas beserta relasi yang bergantung padanya. */
  hapus(tipe, kode) {
    this[tipe] = this[tipe].filter(x => x.kode !== kode);
    if (tipe === 'gejala') this.aturan.forEach(a => { a.kondisi = a.kondisi.filter(k => k !== kode); });
    if (tipe === 'penyakit') this.aturan = this.aturan.filter(a => a.penyakitKode !== kode);
    this.aturan = this.aturan.filter(a => a.kondisi.length > 0);
    this.simpan();
  }
}
