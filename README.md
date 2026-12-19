# AWSHOPEDIA CMS STUDIO *

![AWSHOPEDIA CMS STUDIO Thumbnail](./Tampilan%20Asset/thumbnail-awshopedia-1920x720.png)

Aplikasi web **Full-Stack CMS Studio** bergaya **Cyber-Y2K & Acid-Brutalist** untuk mengelola konten landing page, katalog produk digital, layanan advertising, aplikasi premium, voucher kopi (**Kopi Kenangan**, **Tomoro Coffee**, **Fore Coffee**, **Starbucks**), matriks kustomisasi **360° Turntable**, serta pesanan masuk (**Orders Inbox**) secara real-time dengan dukungan database **SQLite** lokal.

---

## Fitur Utama

- **Hero & Brand Copy Editor**: Edit nama brand, badge pil outline, headline 4 baris (`Archivo Black` + toggle `.text-outline-white`), aksen skrip (`Caveat`), subjudul, tombol kapsul CTA, dan banner marquee bawah.
- **Catalog & Coffee Vouchers Manager**: CRUD lengkap untuk 4 kategori (**Digital Product**, **Advertising**, **Apps Premium**, dan **Coffee Vouchers**), filter per kategori & brand kopi, duplikasi item, ubah stok/status aktif, serta pemilih warna panggung (`#A3E635`, `#D97706`, `#E879F9`, `#FB7185`).
- **360° Drop Turntable & Customizer Traits**: Edit matriks **`01 COLOR`**, **`02 OUTFIT`**, dan **`03 ATTITUDE`** yang langsung tercermin secara instan di panggung putar 360°.
- **Orders / Inquiries Inbox**: Terima pesanan langsung dari Live Preview maupun Order Simulasi, filter berdasarkan status (`NEW`, `PROCESSING`, `DONE`), cari pesanan, ubah status, dan hapus data.
- **Live Split Preview (`DESKTOP` / `MOBILE`)**: Pratinjau real-time berdampingan dengan mode layar penuh (**Preview Live**).
- **Backup JSON**: Ekspor & impor seluruh data CMS dan pesanan dalam format `.json`.
- **5 Adapter Database / Persistence** (`src/services/cmsBackend.js`):
  1. **SQLite Database** (`data/awshopedia.db` melalui Express + `node:sqlite`)
  2. **LocalStorage Engine** (otomatis menjadi fallback aman bila server SQLite/cloud tidak aktif)
  3. **Google Apps Script + Google Sheets REST** (disertai template `doGet` / `doPost`)
  4. **Supabase REST Adapter** (disertai skema SQL tabel)
  5. **Firebase / Firestore REST Adapter**

---

## Tampilan & Aset (`Tampilan Asset/`)

Seluruh aset visual berformat **PNG** tersedia di folder [`Tampilan Asset/`](./Tampilan%20Asset):

| Logo (1:1 — `1024×1024`) | Thumbnail (`1920×720`) |
| :---: | :---: |
| <img src="./Tampilan%20Asset/logo-awshopedia-1x1.png" width="180" alt="Logo Awshopedia" /> | <img src="./Tampilan%20Asset/thumbnail-awshopedia-1920x720.png" width="460" alt="Thumbnail Awshopedia" /> |

- `01-hero-brand-copy-preview.png` (`1440×900`) — Editor Hero & Brand Copy + Live Split Preview
- `02-catalog-coffee-vouchers.png` (`1440×900`) — Catalog & Coffee Vouchers Manager
- `03-turntable-customizer-traits.png` (`1440×900`) — 360° Turntable & Customizer Traits
- `04-orders-inbox-backend-sqlite.png` (`1440×900`) — Orders Inbox & SQLite Backend Settings
- `05-mobile-live-preview.png` (`780×1688`) — Tampilan Mobile Live Preview

---

## Prasyarat (Requirements)

- **Node.js `>= 22.x`** (disarankan v22.13+ / v22.24+ karena sudah menyertakan modul **`node:sqlite`** bawaan tanpa perlu instalasi compiler native seperti `node-gyp`)
- **npm** (bawaan Node.js) atau **bun**

---

## Panduan Instalasi (How to Install)

### 1. Clone atau Ekstrak Proyek
```bash
git clone <url-repository-anda>
cd awshopedia-cms-studio
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Konfigurasi Environment (Opsional)
Salin file `.env.example` menjadi `.env`:
```bash
cp .env.example .env
```

Isi konfigurasi default di `.env`:
```env
PORT="3000"
SQLITE_DB_PATH="data/awshopedia.db"
```

### 4. Jalankan Mode Development (Full-Stack + SQLite)
Perintah ini menjalankan server Express (`server.ts`), menginisialisasi database SQLite secara otomatis di `data/awshopedia.db`, melakukan seeding data awal Awshopedia, serta memasang middleware Vite di port `3000`:
```bash
npm run dev
```
Buka browser di: **http://localhost:3000**

### 5. Build & Jalankan Mode Production
```bash
# Build frontend Vite ke folder dist/
npm run build

# Jalankan server production (melayani API SQLite + file statis dist/)
NODE_ENV=production npm start
```

### 6. Pemeriksaan TypeScript / Lint
```bash
npm run lint
```

---

## Panduan Database SQLite

Aplikasi menggunakan **`node:sqlite` (`DatabaseSync`)** bawaan Node.js 22+ dengan **WAL mode** dan **parameterized prepared statements**.

- **File database otomatis**: `data/awshopedia.db` (dibuat otomatis saat `server.ts` pertama kali dijalankan).
- **File skema SQL referensi**: [`database/schema.sql`](./database/schema.sql).
- **Tabel utama**:
  1. `cms_config` — Menyimpan JSON konfigurasi `hero` dan `traits` (`id = 'main'`).
  2. `catalog_items` — Menyimpan item produk digital, iklan, apps premium, dan voucher kopi.
  3. `orders` — Menyimpan daftar pesanan & inquiry masuk.

### Cara Memeriksa Isi Database SQLite
Anda dapat membuka file `data/awshopedia.db` menggunakan **DB Browser for SQLite**, **DBeaver**, **TablePlus**, atau `sqlite3` CLI:
```bash
sqlite3 data/awshopedia.db ".tables"
sqlite3 data/awshopedia.db "SELECT id, brand, price, stock FROM catalog_items;"
sqlite3 data/awshopedia.db "SELECT id, customer_name, item_title, status FROM orders;"
```

### Daftar REST API SQLite (`/api/*`)

| Method | Endpoint | Fungsi |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Status koneksi SQLite, path file DB, ukuran file, dan jumlah baris |
| `GET` | `/api/cms` | Mengambil data lengkap `hero`, `catalog`, dan `traits` |
| `PUT` | `/api/cms` | Menyimpan seluruh perubahan CMS secara atomik (transaksi SQLite) |
| `GET` | `/api/orders` | Mengambil daftar pesanan terbaru |
| `POST` | `/api/orders` | Menambahkan pesanan baru dari Live Preview atau CMS |
| `PATCH` | `/api/orders/:id` | Mengubah status pesanan (`NEW` / `PROCESSING` / `DONE`) |
| `DELETE` | `/api/orders/:id` | Menghapus pesanan berdasarkan ID |
| `POST` | `/api/reset` | Melakukan reset & seed ulang SQLite ke data default Awshopedia |

---

## Struktur Folder

```text
.
├── data/
│   └── awshopedia.db            # Database SQLite (dibuat otomatis saat server berjalan)
├── database/
│   └── schema.sql               # Skema DDL SQLite (cms_config, catalog_items, orders)
├── Tampilan Asset/
│   ├── logo-awshopedia-1x1.png
│   ├── thumbnail-awshopedia-1920x720.png
│   ├── 01-hero-brand-copy-preview.png
│   ├── 02-catalog-coffee-vouchers.png
│   ├── 03-turntable-customizer-traits.png
│   ├── 04-orders-inbox-backend-sqlite.png
│   ├── 05-mobile-live-preview.png
│   └── README.md
├── src/
│   ├── components/
│   │   ├── CatalogManager.tsx
│   │   ├── HeroBrandEditor.tsx
│   │   ├── LiveLandingPreview.tsx
│   │   ├── OrdersBackendPanel.tsx
│   │   ├── TraitsManager.tsx
│   │   └── Y2KOrnaments.tsx
│   ├── data/
│   │   └── defaultCmsData.ts
│   ├── services/
│   │   └── cmsBackend.js        # Unified adapter (SQLite, LocalStorage, Sheets, Supabase, Firebase)
│   ├── types/
│   │   └── cms.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── server.ts                    # Backend Express + SQLite (node:sqlite) + Vite middleware
├── .env.example
├── package.json
└── README.md
```

---

## Catatan Penggunaan Provider Cloud Lainnya

- **Google Sheets**: Buka tab **Orders & DB → Backend Settings → Google Sheets**, salin template Google Apps Script (`doGet` & `doPost`), deploy sebagai Web App, lalu tempel URL `/exec`.
- **Supabase**: Pilih **Supabase REST**, jalankan SQL skema yang tersedia di Supabase SQL Editor, lalu masukkan `Project URL` dan `Anon Key`.
- **Firebase Firestore**: Pilih **Firebase**, masukkan `projectId`, `apiKey`, `authDomain`, dan `appId` Anda.
- Apabila server SQLite atau kredensial eksternal belum aktif, seluruh fitur CMS tetap berjalan lancar tanpa error melalui fallback otomatis ke **LocalStorage**.
