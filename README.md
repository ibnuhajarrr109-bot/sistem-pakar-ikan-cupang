# Sistem Pakar Mendeteksi Penyakit Ikan Cupang (Forward Chaining)

Aplikasi web untuk mendiagnosa penyakit ikan cupang dari gejala yang terlihat. Proyek kelompok mata kuliah Rekayasa Perangkat Lunak.

## Metode Forward Chaining

Forward chaining bersifat *data-driven*: dimulai dari fakta (gejala yang dipilih pengguna), lalu aturan `IF gejala AND gejala THEN penyakit` ditembakkan berulang sampai tidak ada fakta baru. Selain penyakit dengan kecocokan 100%, sistem menampilkan kandidat terdekat (≥ 50%) beserta jejak aturan yang aktif.

## Fitur

* Login dua peran: Pembudidaya dan Admin/Pakar (sandi admin demo: `admin123`)
* Dashboard statistik dan riwayat diagnosa
* Konsultasi gejala per kategori (Sirip, Tubuh/Sisik, Mata/Insang, Perilaku Berenang)
* Hasil: persentase kecocokan, trace IF-THEN, penyebab, karantina, pengobatan; cetak/PDF dan unduh .txt
* CRUD penyakit, gejala, dan aturan (tersimpan di localStorage)
* 6 penyakit, 18 gejala (G01–G18), 6 aturan

## Pembagian Branch

|Branch|Anggota|Tanggung jawab|
|-|-|-|
|`main`|Ketua|Rilis stabil, hanya lewat Pull Request|
|`develop`|Semua|Integrasi|
|`feature/ui-dashboard`|Ibnu Hajar Al - Haetami|Login, dashboard, navigasi, `style.css`|
|`feature/konsultasi-gejala`|Riyan Ardiyansyah|Halaman konsultasi dan hasil|
|`feature/forward-chaining-engine`|Chikal Febrianto|`forwardChainingEngine.js`, pengujian aturan|
|`feature/admin-knowledge-base`|Kaizar Dwi Kusuma|`knowledgeBase.js`, CRUD admin|

## Struktur Direktori

```
sistem-pakar-cupang/
├── index.html
├── css/style.css
├── js/
│   ├── knowledgeBase.js          # Gejala, Penyakit, AturanForwardChaining, KnowledgeBase
│   ├── forwardChainingEngine.js  # InferenceEngine
│   └── appController.js          # AppView, HistoryStore, DiagnosaController
├── DOCS.md
├── README.md
└── .gitignore
```

## Cara Menjalankan

1. `git clone <url-repo>`
2. Buka `index.html` di browser (perlu internet untuk Tailwind CDN dan Google Fonts).

> Hasil diagnosa adalah bantuan awal, bukan pengganti dokter hewan ikan. Ikuti dosis pada kemasan obat.

