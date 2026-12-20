# Panduan Menambahkan Foto & Lagu — Web Ucapan untuk Juli

Panduan singkat ini akan membantumu memasang foto-foto asli Juli dan lagu latar pilihanmu ke dalam website.

---

## 1. Struktur Folder

```text
P3K-Selesai/
├── index.html          # Halaman utama website
├── styles.css          # Tampilan & warna biru laut pastel + responsif
├── script.js           # Animasi bintang jatuh, galeri, musik, & kartu semangat
├── PANDUAN.md          # File panduan ini
└── assets/
    ├── images/         # <-- Letakkan foto-foto Juli di sini
    └── audio/          # <-- Letakkan lagu MP3 pilihanmu di sini
```

---

## 2. Cara Memasang Foto (Galeri Polaroid)

1. Siapkan **3 foto** kenangan liburan di Bandung bareng Juli.
2. Ubah nama file fotonya menjadi:
   - `foto-1.jpg`
   - `foto-2.jpg`
   - `foto-3.jpg`
3. Salin ketiga foto tersebut ke dalam folder:
   `assets/images/`
4. **Selesai!** Placeholder ilustrasi biru pastel akan otomatis tergantikan dengan foto aslimu saat website di-refresh.

### Tips Foto Supaya Rapi
- **Rasio terbaik:** kotak (`1:1`) atau potret (`4:5`) agar pas di bingkai polaroid.
- **Ukuran file:** idealnya di bawah `2 MB` per foto supaya website ringan saat dibuka dari HP.
- **Kalau ekstensi fotomu `.png` atau `.jpeg`:** cukup ubah bagian `src="assets/images/foto-1.jpg"` di `index.html` sesuai nama dan ekstensi file kamu.
- **Mengubah caption foto:** di `index.html`, cari bagian `<!-- GALERI POLAROID -->`, lalu ubah teks di dalam:
  - `data-caption="..."` (teks saat foto dibuka di layar penuh)
  - `<figcaption class="polaroid-caption">...</figcaption>` (tulisan kecil di bawah bingkai polaroid)

### Kalau Mau Tambah Lebih dari 3 Foto
Duplikasi salah satu blok `<figure class="polaroid ...">...</figure>` di `index.html`, ganti `data-index` secara berurutan (`3`, `4`, dst.) dan arahkan `src` ke `assets/images/foto-4.jpg`.

---

## 3. Cara Memasang Lagu Latar

1. Siapkan file lagu berformat **`.mp3`** (disarankan di bawah `10 MB` agar cepat diputar di HP).
2. Ubah nama filenya menjadi:
   `lagu.mp3`
3. Masukkan file tersebut ke dalam folder:
   `assets/audio/`
4. **Selesai!** Saat Juli menekan tombol **"Buka Ucapan"** pada amplop pembuka, lagu akan otomatis diputar pelan dan berulang (*loop*), lengkap dengan tombol **Jeda / Putar Musik** di pojok kanan bawah.

> **Catatan tentang browser:** Browser di HP/laptop memblokir musik otomatis sebelum ada sentuhan pengguna. Itulah kenapa ada amplop pembuka **"Buka Ucapan"** — satu ketukan itu membuat lagu bisa langsung berputar mulus.

### Kalau Nama File Lagunya Berbeda
Buka `script.js`, ubah baris paling atas ini:
```js
const SONG_PATH = 'assets/audio/lagu.mp3';
```
menjadi nama file lagumu (misalnya `'assets/audio/bintang-di-surga.mp3'`).

---

## 4. Cara Mengubah Ucapan, Doa Bintang, & Kartu Semangat

- **Isi surat utama & catatan P.S.:** buka `index.html`, cari bagian `<!-- SURAT KECIL UNTUK JULI -->`.
- **Pesan doa saat bintang jatuh:** buka `script.js`, edit daftar `WISH_MESSAGES`.
- **Kartu penyemangat skripsi:** buka `script.js`, edit daftar `CHEER_NOTES`.

---

## 5. Cara Membuka & Membagikan ke Juli

- **Coba di laptop sendiri:** cukup klik dua kali file `index.html` untuk langsung membukanya di browser (Chrome/Edge/Safari).
- **Kirim sebagai link online gratis (supaya bisa dibuka dari HP Juli):**
  - **Netlify Drop** (paling cepat, tanpa coding): buka `app.netlify.com/drop`, lalu seret seluruh folder `P3K-Selesai` (pastikan foto dan `lagu.mp3` sudah ada di dalamnya) — kamu langsung dapat link siap kirim!
  - Atau upload folder ini ke **GitHub Pages** / **Vercel** jika sudah terbiasa menggunakannya.
