/** Escape HTML agar aman dari injeksi. */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ADMIN_PASSWORD = 'admin123';

/** Penyimpanan riwayat diagnosa (localStorage). */
class HistoryStore {
  static KEY = 'fc_cupang_history_v1';
  semua() { try { return JSON.parse(localStorage.getItem(HistoryStore.KEY)) || []; } catch { return []; } }
  tambah(entry) { localStorage.setItem(HistoryStore.KEY, JSON.stringify([entry, ...this.semua()].slice(0, 50))); }
  cari(id) { return this.semua().find(e => e.id === id); }
  hapusSemua() { localStorage.removeItem(HistoryStore.KEY); }
}

/** Lapisan tampilan: hanya membangun & memanipulasi DOM, tanpa logika pakar. */
class AppView {
  constructor() {
    this.app = document.getElementById('app');
    this.nav = document.getElementById('nav');
    this.modalRoot = document.getElementById('modal-root');
  }

  render(html) { this.app.innerHTML = `<div class="view-enter">${html}</div>`; window.scrollTo(0, 0); }

  renderNav(user, page) {
    if (!user) { this.nav.innerHTML = ''; return; }
    const link = (p, label) => `<button data-action="go" data-page="${p}" class="rounded-lg px-3 py-2 text-sm font-semibold ${page === p ? 'bg-white/15' : 'hover:bg-white/10'}">${label}</button>`;
    this.nav.innerHTML = `<div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
      <span class="font-display text-lg font-bold text-reef-400">Cupang<span class="text-white">Care</span></span>
      <nav class="flex flex-wrap items-center gap-1">${link('dashboard', 'Dashboard')}${link('konsultasi', 'Konsultasi')}${user.role === 'admin' ? link('admin', 'Basis Pengetahuan') : ''}
      <span class="ml-2 hidden text-sm text-slate-300 sm:inline">${esc(user.nama)} (${user.role === 'admin' ? 'Pakar' : 'Pembudidaya'})</span>
      <button data-action="logout" class="ml-1 rounded-lg border border-white/30 px-3 py-2 text-sm hover:bg-white/10">Keluar</button></nav></div>`;
  }

  loginPage() {
    return `<div class="mx-auto grid max-w-4xl items-center gap-8 md:grid-cols-2">
      <div><h1 class="font-display text-3xl font-bold text-navy-900">Kenali penyakit cupangmu sebelum terlambat.</h1>
      <p class="mt-3 text-slate-600">Pilih gejala yang terlihat, sistem pakar menelusuri aturan dan memberi diagnosa beserta langkah pengobatan.</p></div>
      <form id="login-form" class="card space-y-4">
        <fieldset class="grid grid-cols-2 gap-2"><legend class="mb-1 text-sm font-semibold">Masuk sebagai</legend>
          <label class="sym"><input type="radio" name="role" value="user" checked> Pembudidaya</label>
          <label class="sym"><input type="radio" name="role" value="admin"> Admin/Pakar</label></fieldset>
        <label class="block text-sm font-semibold">Nama<input name="nama" class="input mt-1" required maxlength="40" placeholder="Nama kamu"></label>
        <label id="pw-wrap" class="hidden text-sm font-semibold">Kata sandi admin<input name="password" type="password" class="input mt-1" placeholder="Kata sandi"></label>
        <button class="btn btn-primary w-full">Masuk</button></form></div>`;
  }

  dashboardPage({ kb, riwayat, user }) {
    const stat = (n, l) => `<div class="card"><p class="font-display text-3xl font-bold text-reef-600">${n}</p><p class="text-sm text-slate-500">${l}</p></div>`;
    const rows = riwayat.slice(0, 5).map(e => {
      const top = e.hasil.terkonfirmasi[0] || e.hasil.kandidat[0];
      return `<tr class="border-t"><td class="py-2">${new Date(e.tanggal).toLocaleString('id-ID')}</td><td>${esc(e.pengguna)}</td>
        <td>${top ? esc(top.penyakit.nama) + ' (' + top.persen + '%)' : 'Tidak ada kecocokan'}</td>
        <td class="text-right"><button class="btn btn-ghost !py-1" data-action="lihat" data-id="${e.id}">Lihat</button></td></tr>`;
    }).join('');
    return `<h2 class="font-display text-2xl font-bold text-navy-900">Halo, ${esc(user.nama)}</h2>
      <div class="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">${stat(kb.penyakit.length, 'Jenis penyakit')}${stat(kb.gejala.length, 'Gejala')}${stat(kb.aturan.length, 'Aturan')}${stat(riwayat.length, 'Diagnosa tersimpan')}</div>
      <div class="card mt-6 flex flex-wrap items-center justify-between gap-3 bg-navy-900 !border-navy-800">
        <p class="text-white">Cupangmu tampak tidak sehat? Mulai konsultasi gejala.</p>
        <button class="btn btn-primary" data-action="go" data-page="konsultasi">Mulai konsultasi</button></div>
      <div class="mt-6 grid gap-6 md:grid-cols-3"><div class="card md:col-span-1"><h3 class="font-display font-bold">Penyakit yang dikenali</h3>
        <ul class="mt-2 space-y-1 text-sm">${kb.penyakit.map(p => `<li>${esc(p.nama)}</li>`).join('')}</ul></div>
      <div class="card md:col-span-2"><div class="flex items-center justify-between"><h3 class="font-display font-bold">Riwayat terbaru</h3>
        ${riwayat.length ? '<button class="btn btn-ghost !py-1" data-action="hapusRiwayat">Hapus riwayat</button>' : ''}</div>
        ${rows ? `<table class="mt-2 w-full text-left text-sm"><thead><tr><th>Waktu</th><th>Pengguna</th><th>Hasil</th><th></th></tr></thead><tbody>${rows}</tbody></table>`
               : '<p class="mt-3 text-sm text-slate-500">Belum ada diagnosa. Mulai konsultasi untuk membuat yang pertama.</p>'}</div></div>`;
  }

  consultPage({ kb, terpilih }) {
    const groups = KnowledgeBase.KATEGORI.map(kat => {
      const items = kb.gejala.filter(g => g.kategori === kat);
      return items.length ? `<section class="card"><h3 class="font-display font-bold text-navy-800">${kat}</h3>
        <div class="mt-3 grid gap-2 sm:grid-cols-2">${items.map(g => `<label class="sym"><input type="checkbox" data-sym="${g.kode}" ${terpilih.has(g.kode) ? 'checked' : ''}>
        <span class="text-sm"><b>${g.kode}</b> ${esc(g.nama)}</span></label>`).join('')}</div></section>` : '';
    }).join('');
    return `<h2 class="font-display text-2xl font-bold text-navy-900">Pilih gejala yang terlihat</h2>
      <p class="mb-4 text-sm text-slate-600">Centang semua gejala fisik dan perilaku yang kamu amati pada ikan.</p>
      <div class="space-y-4">${groups}</div>
      <div class="sticky bottom-3 mt-6 flex items-center justify-between gap-3 rounded-xl bg-navy-900 p-3 text-white shadow-lg">
        <span id="sel-count" class="text-sm"></span>
        <span class="flex gap-2"><button class="btn btn-ghost" data-action="resetGejala">Kosongkan</button>
        <button id="btn-diagnosa" class="btn btn-primary" data-action="diagnosa">Diagnosa sekarang</button></span></div>`;
  }

  updateSelectionBar(jumlah) {
    document.getElementById('sel-count').textContent = `${jumlah} gejala dipilih`;
    document.getElementById('btn-diagnosa').disabled = jumlah === 0;
  }

  resultCard(h, utama) {
    const warna = h.persen === 100 ? 'bg-emerald-500' : 'bg-amber-500';
    const list = (arr, cls) => arr.length ? `<ul class="mt-1 space-y-1 text-sm ${cls}">${arr.map(g => `<li>${g.kode} – ${esc(g.nama)}</li>`).join('')}</ul>` : '<p class="text-sm text-slate-400">–</p>';
    const p = h.penyakit;
    return `<article class="card ${utama ? 'border-reef-500 border-2' : ''}">
      <div class="flex flex-wrap items-start justify-between gap-2"><div><h3 class="font-display text-xl font-bold text-navy-900">${esc(p.nama)}</h3>
        <p class="text-sm text-slate-600">${esc(p.deskripsi)}</p></div>
        <span class="rounded-full px-3 py-1 text-xs font-bold text-white ${warna}">${h.persen === 100 ? 'Terkonfirmasi' : 'Kemungkinan'}</span></div>
      <div class="mt-3"><div class="flex justify-between text-sm font-semibold"><span>Kecocokan aturan ${h.aturan}</span><span>${h.persen}%</span></div>
        <div class="mt-1 h-3 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuenow="${h.persen}" aria-valuemin="0" aria-valuemax="100">
        <div class="bar-fill h-full ${warna}" style="width:0" data-w="${h.persen}%"></div></div></div>
      <code class="mt-3 block rounded-lg bg-slate-100 p-2 text-xs">${esc(h.teks)}</code>
      <div class="mt-3 grid gap-4 sm:grid-cols-2"><div><b class="text-sm">Gejala cocok</b>${list(h.cocok, 'text-emerald-700')}</div>
        <div><b class="text-sm">Gejala belum terdeteksi</b>${list(h.kurang, 'text-slate-500')}</div></div>
      <p class="mt-3 text-sm"><b>Penyebab:</b> ${esc(p.penyebab)}</p>
      <p class="mt-1 text-sm"><b>Karantina:</b> ${esc(p.karantina)}</p>
      <b class="mt-3 block text-sm">Langkah pengobatan</b>
      <ol class="mt-1 list-decimal space-y-1 pl-5 text-sm">${p.pengobatan.map(s => `<li>${esc(s)}</li>`).join('')}</ol></article>`;
  }

  resultPage(entry) {
    const { terkonfirmasi: t, kandidat: k, trace, iterasi } = entry.hasil;
    const kosong = !t.length && !k.length;
    return `<div class="no-print mb-4 flex flex-wrap items-center justify-between gap-2"><h2 class="font-display text-2xl font-bold text-navy-900">Hasil diagnosa</h2>
      <span class="flex gap-2"><button class="btn btn-ghost" data-action="unduh">Unduh .txt</button><button class="btn btn-ghost" data-action="cetak">Cetak / PDF</button>
      <button class="btn btn-primary" data-action="go" data-page="konsultasi">Konsultasi baru</button></span></div>
      <p class="mb-4 text-sm text-slate-600">${new Date(entry.tanggal).toLocaleString('id-ID')} · ${esc(entry.pengguna)} · Gejala: ${entry.gejala.map(g => g.kode).join(', ')}</p>
      <div class="space-y-4">
      ${kosong ? '<div class="card"><h3 class="font-display font-bold">Belum ada penyakit yang cocok</h3><p class="mt-1 text-sm text-slate-600">Tambahkan gejala lain yang terlihat atau hubungi dokter hewan ikan.</p></div>' : ''}
      ${t.map((h, i) => this.resultCard(h, i === 0)).join('')}
      ${k.length ? '<h3 class="font-display font-bold pt-2">Kemungkinan lain (kecocokan sebagian)</h3>' : ''}${k.map(h => this.resultCard(h, false)).join('')}
      <section class="card"><h3 class="font-display font-bold">Jejak inferensi (${iterasi} iterasi)</h3>
        ${trace.length ? `<ol class="mt-2 space-y-1 text-sm">${trace.map(x => `<li>Iterasi ${x.iterasi}: <b>${x.aturan}</b> aktif → <code>${esc(x.teks)}</code></li>`).join('')}</ol>` : '<p class="mt-1 text-sm text-slate-500">Tidak ada aturan yang terpenuhi 100%.</p>'}</section>
      <p class="text-xs text-slate-500">Dosis obat mengacu pada kemasan. Hasil ini bantuan awal, bukan pengganti dokter hewan ikan.</p></div>`;
  }

  adminPage({ kb, tab }) {
    const tabs = [['aturan', 'Aturan'], ['penyakit', 'Penyakit'], ['gejala', 'Gejala']].map(([t, l]) =>
      `<button data-action="tab" data-tab="${t}" class="btn ${tab === t ? 'btn-primary' : 'btn-ghost'}">${l}</button>`).join('');
    const cols = {
      aturan: a => `<td>${a.kode}</td><td><code class="text-xs">${a.kondisi.join(' AND ')}</code></td><td>${esc(kb.cariPenyakit(a.penyakitKode)?.nama || a.penyakitKode)}</td>`,
      penyakit: p => `<td>${p.kode}</td><td>${esc(p.nama)}</td><td>${p.pengobatan.length} langkah</td>`,
      gejala: g => `<td>${g.kode}</td><td>${esc(g.nama)}</td><td>${esc(g.kategori)}</td>`
    };
    const rows = kb[tab].map(x => `<tr class="border-t">${cols[tab](x).replace(/<td>/g, '<td class="py-2 pr-3 align-top">')}
      <td class="whitespace-nowrap text-right"><button class="btn btn-ghost !py-1" data-action="edit" data-kode="${x.kode}">Ubah</button>
      <button class="btn btn-danger !py-1" data-action="hapus" data-kode="${x.kode}">Hapus</button></td></tr>`).join('');
    return `<div class="flex flex-wrap items-center justify-between gap-2"><h2 class="font-display text-2xl font-bold text-navy-900">Kelola basis pengetahuan</h2>
      <button class="btn btn-ghost" data-action="resetKb">Kembalikan data awal</button></div>
      <div class="mt-4 flex flex-wrap gap-2">${tabs}<button class="btn btn-primary ml-auto" data-action="tambah">+ Tambah</button></div>
      <div class="card mt-4 overflow-x-auto"><table class="w-full text-left text-sm"><tbody>${rows}</tbody></table></div>`;
  }

  /** Isi form modal untuk entitas tertentu. */
  formFields(tipe, kb, item = {}) {
    const f = (name, label, val = '', rows) => `<label class="mt-2 block text-sm font-semibold">${label}${rows
      ? `<textarea name="${name}" rows="${rows}" class="input mt-1" required>${esc(val)}</textarea>`
      : `<input name="${name}" class="input mt-1" required value="${esc(val)}">`}</label>`;
    if (tipe === 'gejala') return f('nama', 'Nama gejala', item.nama) + `<label class="mt-2 block text-sm font-semibold">Kategori<select name="kategori" class="input mt-1">${KnowledgeBase.KATEGORI.map(k => `<option ${item.kategori === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label>`;
    if (tipe === 'penyakit') return f('nama', 'Nama penyakit', item.nama) + f('deskripsi', 'Deskripsi', item.deskripsi, 2) + f('penyebab', 'Penyebab', item.penyebab, 2) + f('karantina', 'Langkah karantina', item.karantina, 2) + f('pengobatan', 'Pengobatan (satu langkah per baris)', (item.pengobatan || []).join('\n'), 4);
    return `<label class="mt-2 block text-sm font-semibold">Kesimpulan (penyakit)<select name="penyakitKode" class="input mt-1">${kb.penyakit.map(p => `<option value="${p.kode}" ${item.penyakitKode === p.kode ? 'selected' : ''}>${esc(p.nama)}</option>`).join('')}</select></label>
      <fieldset class="mt-3"><legend class="text-sm font-semibold">Kondisi gejala (IF)</legend><div class="mt-1 grid max-h-52 gap-1 overflow-y-auto">${kb.gejala.map(g => `<label class="sym !py-1 text-sm"><input type="checkbox" name="kondisi" value="${g.kode}" ${(item.kondisi || []).includes(g.kode) ? 'checked' : ''}>${g.kode} ${esc(g.nama)}</label>`).join('')}</div></fieldset>`;
  }

  /**
   * Modal serbaguna. Resolve FormData saat dikonfirmasi, null saat dibatalkan.
   * @returns {Promise<FormData|null>}
   */
  openModal(title, body, { confirmText = 'OK', cancel = true, danger = false } = {}) {
    return new Promise(resolve => {
      const wrap = document.createElement('div');
      wrap.className = 'fixed inset-0 z-50 flex items-center justify-center bg-navy-900/70 p-4 view-enter';
      wrap.innerHTML = `<form class="card w-full max-w-md" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <h3 class="font-display text-lg font-bold">${esc(title)}</h3><div class="mt-2 max-h-[60vh] overflow-y-auto text-sm text-slate-700">${body}</div>
        <div class="mt-4 flex justify-end gap-2">${cancel ? '<button type="button" data-close class="btn btn-ghost">Batal</button>' : ''}
        <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}">${confirmText}</button></div></form>`;
      const onKey = e => { if (e.key === 'Escape') close(null); };
      const close = v => { wrap.remove(); document.removeEventListener('keydown', onKey); resolve(v); };
      wrap.querySelector('form').addEventListener('submit', e => { e.preventDefault(); close(new FormData(e.target)); });
      wrap.querySelector('[data-close]')?.addEventListener('click', () => close(null));
      document.addEventListener('keydown', onKey);
      this.modalRoot.appendChild(wrap);
      wrap.querySelector('input,select,textarea,button:not([data-close])').focus();
    });
  }

  /** Indikator proses inferensi bertahap. */
  async showProgress(langkah) {
    const wrap = document.createElement('div');
    wrap.className = 'fixed inset-0 z-50 flex items-center justify-center bg-navy-900/80 p-4';
    wrap.innerHTML = `<div class="card w-full max-w-sm" role="status" aria-live="polite"><p id="pg-text" class="font-display font-bold"></p>
      <div class="mt-3 h-3 overflow-hidden rounded-full bg-slate-200"><div id="pg-bar" class="bar-fill h-full bg-reef-500" style="width:0"></div></div></div>`;
    this.modalRoot.appendChild(wrap);
    for (let i = 0; i < langkah.length; i++) {
      wrap.querySelector('#pg-text').textContent = langkah[i] + '…';
      wrap.querySelector('#pg-bar').style.width = ((i + 1) / langkah.length * 100) + '%';
      await sleep(450);
    }
    wrap.remove();
  }

  /** Animasikan bar persentase setelah render. */
  animateBars() { requestAnimationFrame(() => document.querySelectorAll('[data-w]').forEach(b => { b.style.width = b.dataset.w; })); }
}

/** Controller utama: menghubungkan View, KnowledgeBase, InferenceEngine, dan riwayat. */
class DiagnosaController {
  constructor() {
    this.kb = new KnowledgeBase();
    this.engine = new InferenceEngine(this.kb);
    this.riwayat = new HistoryStore();
    this.view = new AppView();
    this.state = { user: JSON.parse(sessionStorage.getItem('fc_user') || 'null'), page: 'login', terpilih: new Set(), current: null, tab: 'aturan' };
    this.actions = {
      go: d => this.go(d.page), logout: () => this.logout(), resetGejala: () => this.resetGejala(), diagnosa: () => this.jalankanDiagnosa(),
      lihat: d => { this.state.current = this.riwayat.cari(Number(d.id)); this.go('hasil'); },
      hapusRiwayat: () => this.hapusRiwayat(), unduh: () => this.unduhHasil(), cetak: () => window.print(),
      tab: d => { this.state.tab = d.tab; this.go('admin'); }, tambah: () => this.formEntitas(), edit: d => this.formEntitas(d.kode),
      hapus: d => this.hapusEntitas(d.kode), resetKb: () => this.resetBasis()
    };
  }

  /** Inisialisasi event delegation & halaman awal. */
  init() {
    document.addEventListener('click', e => { const el = e.target.closest('[data-action]'); if (el) this.actions[el.dataset.action]?.(el.dataset); });
    document.addEventListener('change', e => this.onChange(e));
    document.addEventListener('submit', e => { if (e.target.id === 'login-form') { e.preventDefault(); this.login(new FormData(e.target)); } });
    this.go(this.state.user ? 'dashboard' : 'login');
  }

  onChange(e) {
    if (e.target.name === 'role') document.getElementById('pw-wrap').classList.toggle('hidden', e.target.value !== 'admin');
    if (e.target.dataset.sym) {
      const set = this.state.terpilih;
      e.target.checked ? set.add(e.target.dataset.sym) : set.delete(e.target.dataset.sym);
      this.view.updateSelectionBar(set.size);
    }
  }

  /** Navigasi dengan guard akses. */
  go(page) {
    const { user } = this.state;
    if (!user && page !== 'login') page = 'login';
    if (page === 'admin' && user?.role !== 'admin') page = 'dashboard';
    if (page === 'hasil' && !this.state.current) page = 'dashboard';
    this.state.page = page;
    this.view.renderNav(user, page);
    const v = this.view;
    const pages = {
      login: () => v.loginPage(),
      dashboard: () => v.dashboardPage({ kb: this.kb, riwayat: this.riwayat.semua(), user }),
      konsultasi: () => v.consultPage({ kb: this.kb, terpilih: this.state.terpilih }),
      hasil: () => v.resultPage(this.state.current),
      admin: () => v.adminPage({ kb: this.kb, tab: this.state.tab })
    };
    v.render(pages[page]());
    if (page === 'konsultasi') v.updateSelectionBar(this.state.terpilih.size);
    if (page === 'hasil') v.animateBars();
  }

  async login(fd) {
    const role = fd.get('role'), nama = fd.get('nama').trim();
    if (role === 'admin' && fd.get('password') !== ADMIN_PASSWORD) {
      await this.view.openModal('Kata sandi salah', 'Periksa kembali kata sandi admin.', { cancel: false }); return;
    }
    this.state.user = { nama, role };
    sessionStorage.setItem('fc_user', JSON.stringify(this.state.user));
    this.go('dashboard');
  }

  logout() { sessionStorage.removeItem('fc_user'); this.state = { ...this.state, user: null, current: null, terpilih: new Set() }; this.go('login'); }

  resetGejala() { this.state.terpilih.clear(); this.go('konsultasi'); }

  /** Alur sequence: View → Controller → Engine → Riwayat → View. */
  async jalankanDiagnosa() {
    const kodeGejala = [...this.state.terpilih];
    await this.view.showProgress(['Membaca fakta gejala', 'Mencocokkan aturan IF-THEN', 'Menjalankan forward chaining', 'Menyusun hasil diagnosa']);
    const entry = {
      id: Date.now(), tanggal: new Date().toISOString(), pengguna: this.state.user.nama,
      gejala: kodeGejala.map(k => this.kb.cariGejala(k)).filter(Boolean), hasil: this.engine.run(kodeGejala)
    };
    this.riwayat.tambah(entry);
    this.state.current = entry;
    this.go('hasil');
  }

  async hapusRiwayat() {
    if (await this.view.openModal('Hapus riwayat?', 'Semua riwayat diagnosa akan dihapus.', { confirmText: 'Hapus', danger: true })) { this.riwayat.hapusSemua(); this.go('dashboard'); }
  }

  unduhHasil() {
    const { current: e } = this.state;
    const baris = h => `- ${h.penyakit.nama} (${h.persen}%) [${h.teks}]\n  Penyebab: ${h.penyakit.penyebab}\n  Karantina: ${h.penyakit.karantina}\n  Pengobatan:\n${h.penyakit.pengobatan.map((s, i) => `    ${i + 1}. ${s}`).join('\n')}`;
    const teks = `HASIL DIAGNOSA PENYAKIT IKAN CUPANG\n${new Date(e.tanggal).toLocaleString('id-ID')} - ${e.pengguna}\nGejala: ${e.gejala.map(g => g.kode + ' ' + g.nama).join('; ')}\n\nTERKONFIRMASI\n${e.hasil.terkonfirmasi.map(baris).join('\n') || '-'}\n\nKEMUNGKINAN\n${e.hasil.kandidat.map(baris).join('\n') || '-'}\n`;
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([teks], { type: 'text/plain' })), download: `diagnosa-${e.id}.txt` });
    a.click(); URL.revokeObjectURL(a.href);
  }

  /** Form tambah/ubah generik untuk gejala, penyakit, dan aturan (DRY). */
  async formEntitas(kode) {
    const tipe = this.state.tab, item = kode ? this.kb[tipe].find(x => x.kode === kode) : {};
    const fd = await this.view.openModal(`${kode ? 'Ubah' : 'Tambah'} ${tipe}`, this.view.formFields(tipe, this.kb, item), { confirmText: 'Simpan' });
    if (!fd) return;
    const kodeBaru = kode || this.kb.kodeBerikut(tipe);
    let data;
    if (tipe === 'gejala') data = new Gejala(kodeBaru, fd.get('nama').trim(), fd.get('kategori'));
    if (tipe === 'penyakit') data = new Penyakit(kodeBaru, fd.get('nama').trim(), fd.get('deskripsi').trim(), fd.get('penyebab').trim(), fd.get('karantina').trim(), fd.get('pengobatan').split('\n').map(s => s.trim()).filter(Boolean));
    if (tipe === 'aturan') {
      const kondisi = fd.getAll('kondisi');
      if (kondisi.length < 2) { await this.view.openModal('Aturan belum valid', 'Pilih minimal 2 gejala sebagai kondisi.', { cancel: false }); return; }
      data = new AturanForwardChaining(kodeBaru, kondisi, fd.get('penyakitKode'));
    }
    this.kb.upsert(tipe, data);
    this.go('admin');
    this.view.openModal('Tersimpan', `${tipe} ${kodeBaru} berhasil disimpan.`, { cancel: false });
  }

  async hapusEntitas(kode) {
    const tipe = this.state.tab;
    const ok = await this.view.openModal('Hapus data?', `${kode} akan dihapus${tipe !== 'aturan' ? ' beserta aturan yang bergantung padanya' : ''}.`, { confirmText: 'Hapus', danger: true });
    if (ok) { this.kb.hapus(tipe, kode); this.go('admin'); }
  }

  async resetBasis() {
    if (await this.view.openModal('Kembalikan data awal?', 'Perubahan basis pengetahuan akan hilang.', { confirmText: 'Kembalikan', danger: true })) { this.kb.reset(); this.go('admin'); }
  }
}

document.addEventListener('DOMContentLoaded', () => new DiagnosaController().init());
