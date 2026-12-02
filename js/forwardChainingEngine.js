/**
 * Mesin inferensi Forward Chaining (data-driven).
 * Murni logika: tidak menyentuh DOM maupun localStorage.
 */
class InferenceEngine {
  /** @param {KnowledgeBase} kb @param {number} ambangKandidat persen minimal kandidat */
  constructor(kb, ambangKandidat = 50) { this.kb = kb; this.ambangKandidat = ambangKandidat; }

  /**
   * Fakta awal = gejala terpilih; aturan ditembakkan berulang sampai tidak ada fakta baru.
   * @param {string[]} kodeGejala
   * @returns {{terkonfirmasi:Array, kandidat:Array, trace:Array, iterasi:number}}
   */
  run(kodeGejala) {
    const fakta = new Set(kodeGejala);
    const aktif = new Set();
    const trace = [];
    let iterasi = 0, berubah = true;
    while (berubah) {
      berubah = false; iterasi++;
      for (const aturan of this.kb.aturan) {
        if (aktif.has(aturan.kode) || !aturan.terpenuhi(fakta)) continue;
        aktif.add(aturan.kode);
        if (!fakta.has(aturan.penyakitKode)) { fakta.add(aturan.penyakitKode); berubah = true; }
        trace.push({ iterasi, aturan: aturan.kode, teks: aturan.toString(), kesimpulan: aturan.penyakitKode });
      }
    }
    return { ...this.susunHasil(new Set(kodeGejala), aktif), trace, iterasi };
  }

  /** Hitung kecocokan terbaik per penyakit; pisahkan 100% dari kandidat terdekat. */
  susunHasil(terpilih, aktif) {
    const terbaik = new Map();
    for (const a of this.kb.aturan) {
      if (!a.kondisi.length) continue;
      const cocok = a.kondisi.filter(k => terpilih.has(k));
      const persen = Math.round(cocok.length / a.kondisi.length * 100);
      const saatIni = terbaik.get(a.penyakitKode);
      if (saatIni && saatIni.persen >= persen) continue;
      terbaik.set(a.penyakitKode, {
        penyakit: this.kb.cariPenyakit(a.penyakitKode), aturan: a.kode, teks: a.toString(), persen,
        aktif: aktif.has(a.kode),
        cocok: cocok.map(k => this.kb.cariGejala(k)).filter(Boolean),
        kurang: a.kondisi.filter(k => !terpilih.has(k)).map(k => this.kb.cariGejala(k)).filter(Boolean)
      });
    }
    const semua = [...terbaik.values()].filter(h => h.penyakit && h.persen > 0).sort((a, b) => b.persen - a.persen);
    return {
      terkonfirmasi: semua.filter(h => h.persen === 100),
      kandidat: semua.filter(h => h.persen < 100 && h.persen >= this.ambangKandidat)
    };
  }
}
