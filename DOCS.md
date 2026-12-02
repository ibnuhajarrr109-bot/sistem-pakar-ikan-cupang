# Dokumentasi RPL – Sistem Pakar Penyakit Ikan Cupang

## BAGIAN 1 – Perancangan UI/UX & Figma (Pertemuan 09)

### 1.1 User Flow
1. Buka web → **Login** (pilih peran Pembudidaya/Admin).
2. **Dashboard** → tekan *Mulai konsultasi*.
3. **Konsultasi** → centang gejala per kategori → *Diagnosa sekarang*.
4. **Progress inferensi** (4 tahap) → **Hasil diagnosa** (penyakit, %, trace, solusi).
5. Cetak/unduh hasil, atau kembali ke Dashboard (riwayat tersimpan).
6. Admin: **Basis Pengetahuan** → tab Aturan/Penyakit/Gejala → tambah, ubah, hapus → modal konfirmasi.

### 1.2 Design System (Figma)
| Token | Nilai |
|---|---|
| Deep Navy | `#0B2239` (header, panel aksi) |
| Navy 800 | `#0F2D4A` |
| Teal/Reef | `#14B8A6`, hover `#0F766E`, pressed `#115E59` |
| Slate background | `#F1F5F9`; teks `#1E293B` |
| Status | Hijau `#10B981` (terkonfirmasi), Amber `#F59E0B` (kemungkinan), Rose `#E11D48` (hapus) |
| Font | **Sora** 500/700 (judul), **Nunito Sans** 400/600/700 (isi) |
| Radius | 10 px (kontrol), 14 px (kartu) |

Button states (buat sebagai Component Variant di Figma):
- Default: teal `#0D9488`, teks putih
- Hover: `#0F766E`
- Pressed: `#115E59`, skala 97%
- Disabled: opasitas 45%, kursor *not-allowed*

### 1.3 Wireframe 5 Tampilan (Frame desktop 1440 dan mobile 390, Auto Layout)
1. **Login**: dua kolom. Kiri: judul + deskripsi singkat. Kanan: kartu form (radio peran, Nama, Sandi muncul hanya untuk Admin, tombol Masuk).
2. **Dashboard**: navbar navy; baris 4 kartu statistik (penyakit, gejala, aturan, diagnosa); banner CTA konsultasi; kolom kiri daftar penyakit, kolom kanan tabel riwayat 5 terbaru dengan tombol Lihat.
3. **Konsultasi**: judul + petunjuk; 4 kartu kategori berisi checkbox gejala (grid 2 kolom); bar lengket di bawah: "N gejala dipilih", Kosongkan, Diagnosa sekarang (disabled bila 0).
4. **Hasil**: header + aksi (Unduh, Cetak, Konsultasi baru); metadata; kartu penyakit utama (badge status, progress bar %, kode aturan IF-THEN, gejala cocok/belum, penyebab, karantina, langkah pengobatan); kartu kandidat; kartu jejak inferensi.
5. **Kelola Basis Pengetahuan**: judul + tombol *Kembalikan data awal*; tab Aturan/Penyakit/Gejala + tombol *+ Tambah*; tabel dengan aksi Ubah/Hapus; modal form dan modal konfirmasi hapus.

### 1.4 Prototyping
| Dari | Interaksi | Ke |
|---|---|---|
| Login | On click Masuk | Dashboard |
| Dashboard | On click Mulai konsultasi | Konsultasi |
| Konsultasi | On click Diagnosa → overlay progress (Smart animate, 1,8 dtk) | Hasil |
| Dashboard (riwayat) | On click Lihat | Hasil |
| Navbar Basis Pengetahuan (Admin) | On click | Kelola Basis |
| Kelola Basis | Tambah/Ubah/Hapus | Modal (overlay) → kembali |

Prinsip UI/UX:
- **Usability**: gejala dikelompokkan per kategori, tombol diagnosa baru aktif setelah ada pilihan.
- **Consistency**: komponen, warna, dan kosakata aksi sama di semua halaman ("Simpan" → toast "Tersimpan").
- **Visibility of system status**: progress bar 4 tahap saat inferensi, penghitung gejala terpilih.
- **Feedback**: hover/pressed state, modal konfirmasi, modal sukses.
- **Accessibility**: kontras teks ≥ 4,5:1, fokus keyboard terlihat, `aria-label` pada dialog, `role="progressbar"`, menghormati `prefers-reduced-motion`.

---

## BAGIAN 2 – Pemetaan Desain ke Kode (Pertemuan 10)

### 2.1 Class Diagram → Class JavaScript
| Class Diagram | Class JS | File | Tanggung jawab |
|---|---|---|---|
| Gejala | `Gejala` | knowledgeBase.js | kode, nama, kategori |
| Penyakit | `Penyakit` | knowledgeBase.js | data penyakit + solusi |
| AturanForwardChaining | `AturanForwardChaining` | knowledgeBase.js | kondisi, kesimpulan, `terpenuhi()` |
| (Repositori) | `KnowledgeBase` | knowledgeBase.js | CRUD + localStorage |
| InferenceEngine | `InferenceEngine` | forwardChainingEngine.js | `run()`, `susunHasil()` |
| DiagnosaController | `DiagnosaController` | appController.js | koordinasi alur |
| (Antarmuka) | `AppView`, `HistoryStore` | appController.js | DOM dan riwayat |

Single Responsibility: `InferenceEngine` tidak mengakses DOM; `AppView` tidak berisi logika pakar.

### 2.2 Sequence Diagram → Urutan Pemanggilan
1. Pengguna klik *Diagnosa* → `DiagnosaController.jalankanDiagnosa()`
2. → `AppView.showProgress()` (status sistem)
3. → `InferenceEngine.run(kodeGejala)` → `AturanForwardChaining.terpenuhi()` per aturan → `susunHasil()`
4. → `HistoryStore.tambah(entry)`
5. → `DiagnosaController.go('hasil')` → `AppView.resultPage()` + `animateBars()`

---

## BAGIAN 3 – Git & GitHub (Pertemuan 11)

### 3.1 Branching
`main` (stabil) ← `develop` (integrasi) ← `feature/ui-dashboard`, `feature/konsultasi-gejala`, `feature/forward-chaining-engine`, `feature/admin-knowledge-base`.
Aturan: dilarang push langsung ke `main`/`develop`; merge hanya lewat Pull Request dengan minimal 1 reviewer.

### 3.2 Perintah Git
```bash
# Ketua: inisialisasi
git init
git add .
git commit -m "chore: inisialisasi struktur proyek"
git branch -M main
git remote add origin https://github.com/<org>/sistem-pakar-cupang.git
git push -u origin main
git checkout -b develop && git push -u origin develop

# Anggota: ambil proyek dan buat branch fitur
git clone https://github.com/<org>/sistem-pakar-cupang.git
cd sistem-pakar-cupang
git checkout develop
git checkout -b feature/forward-chaining-engine

# Bekerja, lalu commit
git add js/forwardChainingEngine.js
git commit -m "feat(engine): tambah perhitungan persentase kecocokan aturan"
git push -u origin feature/forward-chaining-engine
```
Pesan commit (format `tipe(ruang-lingkup): deskripsi`):
- Baik: `fix(konsultasi): nonaktifkan tombol diagnosa saat tidak ada gejala`
- Baik: `docs: lengkapi cara menjalankan di README`
- Buruk: `update`, `fix bug`, `asdf`, `final revisi 2`

Pull Request: di GitHub buka *Compare & pull request* → base `develop`, compare branch fitur → isi deskripsi + checklist uji → minta review → *Squash and merge*.

### 3.3 Simulasi Merge Conflict
Anggota 3 dan 4 sama-sama mengubah baris `ambangKandidat` di `forwardChainingEngine.js`. Setelah PR anggota 3 digabung:
```bash
git checkout feature/admin-knowledge-base
git pull origin develop
# CONFLICT (content): Merge conflict in js/forwardChainingEngine.js
```
Isi file saat konflik:
```js
<<<<<<< HEAD
  constructor(kb, ambangKandidat = 60) {
=======
  constructor(kb, ambangKandidat = 50) {
>>>>>>> origin/develop
```
Penyelesaian: pilih nilai yang disepakati tim, hapus penanda `<<<<<<<`, `=======`, `>>>>>>>`, lalu:
```bash
git add js/forwardChainingEngine.js
git commit -m "merge: selesaikan konflik ambang kandidat di engine"
git push
```
