# OverPlate — Front-End Prototype

**OverPlate** adalah platform SaaS *surplus food marketplace* yang menghubungkan **Merchant** (bakery, katering, cafe, restoran, warung) dengan **Buyer** untuk menjual atau membagikan makanan surplus yang masih layak konsumsi dengan harga lebih terjangkau guna mengurangi *food waste*.

Prototype ini dibangun murni menggunakan **HTML, CSS, dan JavaScript** (tanpa backend/build step) sehingga dapat langsung dijalankan melalui **GitHub Pages** maupun dibuka langsung di browser HP dan laptop.

---

## Link Demo Prototype

👉 **Buka Prototype OverPlate:** [https://silentnebula18-cloud.github.io/OverPlate-Prototype/](https://silentnebula18-cloud.github.io/OverPlate-Prototype/)

> **Catatan Aktivasi GitHub Pages:** Jika link belum aktif setelah push ke GitHub, buka menu **Settings → Pages** pada repository ini, pilih **Deploy from a branch**, lalu pilih branch `main` dan folder `/ (root)` kemudian klik **Save**.

---

## Cara Menggunakan Prototype

1. **Pilih Peran:** Pada layar awal, masuk sebagai **Buyer** atau **Merchant**.
2. **Pilih Paket Subscription (khusus Merchant):** Pilih **Free**, **Basic**, atau **Pro** untuk melihat perbedaan akses fitur.
3. **Bar Kontrol Prototype (di bagian atas):**
   - Pindah cepat peran **Buyer ↔ Merchant** kapan saja.
   - Pindah cepat paket **Free | Basic | Pro** (saat di mode Merchant, tersedia juga langsung di tab **Laporan**).
   - **Tombol Reset Data** untuk mengembalikan state ke data awal.

---

## Tombol Reset Data

Di dalam prototype (pada bar kontrol bagian atas) tersedia tombol **Reset Data**.
- **Fungsi:** Mengembalikan seluruh data prototype (daftar listing, stok makanan, pesanan masuk/aktif/riwayat, favorit, notifikasi, dan angka laporan/analitik) ke **kondisi data mockup semula** (*initial state*), **bukan** menghapus semua data menjadi kosong.
- Data perubahan selama mencoba prototype disimpan secara lokal di browser (`localStorage`), sehingga aksi dari sisi **Merchant** (seperti menambah listing atau memproses pesanan) akan langsung tersinkronisasi ke sisi **Buyer**, dan sebaliknya.

---

## Fitur yang Tersedia di Prototype

### Sisi Buyer
- **Beranda:** Rekomendasi pilihan untukmu & daftar makanan surplus terdekat dari lokasi default.
- **Eksplorasi (Cari & Filter):** Pencarian keyword, filter area lokasi, jarak maksimal, rentang harga, jenis listing (*Gratis* / *Berbayar*), dan kategori makanan.
- **Detail Makanan & Buat Pesanan:** Informasi harga/gratis, stok, lokasi & jadwal ambil mandiri, batas konsumsi, info alergi, pilihan metode pembayaran (untuk berbayar), atau **Tanpa Pembayaran** (untuk listing gratis).
- **Pesanan & PIN Ambil:** Status pesanan aktif lengkap dengan **PIN Pengambilan** 4 digit serta riwayat pesanan.
- **Favorit & Notifikasi:** Simpan makanan, toko, dan kategori favorit, serta atur lokasi default (misal area kos) & preferensi notifikasi.

### Sisi Merchant (Dapur Lestari)
- **Kelola Listing *(Free, Basic, Pro)*:** Tambah, edit, hapus listing, tentukan jenis (*Dijual* atau *Gratis Rp 0*), ubah stok langsung, aktif/nonaktifkan listing, unggah foto atau pakai foto contoh.
- **Kelola Pesanan *(Free, Basic, Pro)*:** Lihat pesanan masuk, terima/tolak pesanan, perbarui status (*Diproses → Siap Diambil → Selesai*), dan verifikasi PIN pembeli.
- **Laporan Penjualan *(Basic & Pro)*:** Laporan otomatis per periode (*Hari Ini / Minggu Ini / Bulan Ini*), total penjualan, jumlah transaksi, porsi terjual & donasi, grafik penjualan, daftar transaksi, serta simulasi tombol **Unduh Laporan (PDF/CSV)**.
- **Analisis Makanan & Tren *(Khusus Pro)*:** Peringkat makanan paling diminati, perbandingan jumlah terjual, serta insight tren makanan yang meningkat maupun perlu perhatian.

---

## Struktur Proyek

```text
OverPlate-Prototype/
├── index.html          # Struktur utama & shell aplikasi
├── css/
│   └── styles.css      # Design system warm theme (mode HP & Desktop)
├── js/
│   ├── data.js         # Data mockup awal (source of truth untuk Reset Data)
│   ├── store.js        # Manajemen state & sinkronisasi localStorage
│   ├── buyer.js        # Tampilan & interaksi sisi Buyer
│   ├── merchant.js     # Tampilan & interaksi sisi Merchant (Free/Basic/Pro)
│   └── app.js          # Onboarding, navigasi, kontrol prototype, modal & toast
└── README.md
```
