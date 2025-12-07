# Sistem Pengajuan Pembiayaan - PT Capella Multidana

Aplikasi internal tool untuk mencatat dan mengelola pengajuan kredit nasabah (kendaraan & multiguna).

## Fitur Utama

- ✅ Form pengajuan kredit nasabah
- ✅ Tabel daftar pengajuan dengan status
- ✅ Approve / Reject pengajuan dengan konfirmasi
- ✅ Detail pengajuan dengan kalkulasi tagihan
- ✅ Validasi otomatis sesuai aturan bisnis
- ✅ Dark mode support
- ✅ Toast notifications

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript (strict mode)
- **Database**: Prisma ORM dengan SQLite
- **Styling**: Tailwind CSS 4
- **UI Components**: shadcn/ui
- **Icons**: Lucide React

## Cara Menjalankan Project

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Database

Database sudah tersedia di repository (SQLite). Jika perlu reset database:

```bash
npx prisma migrate reset --force
```

Atau jika ingin membuat ulang migrasi:

```bash
npx prisma migrate dev --name init
```

### 3. Generate Prisma Client

```bash
npx prisma generate
```

### 4. Jalankan Development Server

```bash
npm run dev
```

Buka browser dan akses: **http://localhost:3000**

### 5. Build untuk Production (Optional)

```bash
npm run build
npm run start
```

## Struktur Project

```
cmd-homework/
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── migrations/            # Database migrations
├── src/
│   ├── app/
│   │   ├── actions/           # Server actions
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Dashboard page
│   │   └── globals.css        # Global styles & theme
│   ├── components/
│   │   ├── Pengajuan/         # Form & Table components
│   │   ├── ui/                # shadcn UI components
│   │   ├── ThemeProvider.tsx
│   │   └── ThemeToggle.tsx
│   ├── constants/             # Business constants
│   ├── lib/                   # Utilities & Prisma client
│   ├── services/              # Business logic layer
│   └── types/                 # TypeScript types
└── public/                    # Static assets
```

## Aturan Bisnis

1. **Pendapatan minimum**: 1 juta rupiah
2. **Nominal maksimal**: 200 juta rupiah
3. **Tenor maksimal**: 24 bulan
4. **Maksimal pengajuan per nasabah**: 3 kali
5. **Bunga flat**: 5% per bulan
6. **Rumus tagihan per bulan**: (Nominal ÷ Tenor) + (Nominal × 5%)

## Validasi & Error Handling

- ✅ Validasi pendapatan minimum
- ✅ Validasi nominal maksimal
- ✅ Validasi tenor maksimal
- ✅ Cek jumlah pengajuan per nasabah
- ✅ Notifikasi error dengan toast messages
- ✅ Konfirmasi approve/reject dengan dialog

## Environment Variables

File `.env` sudah disertakan dalam repository dengan konfigurasi default:

```env
DATABASE_URL="file:./dev.db"
```

**Note**: Untuk production, sebaiknya gunakan database yang lebih robust (PostgreSQL/MySQL).

## Troubleshooting

### Error: Module not found '@prisma/client'

```bash
npm install @prisma/client
npx prisma generate
```

### Database kosong atau error

```bash
npx prisma migrate reset --force
npx prisma generate
```

### Port 3000 sudah digunakan

Ubah port dengan menjalankan:

```bash
npm run dev -- -p 3001
```

## Kontak

Untuk pertanyaan lebih lanjut, hubungi:
**juan.antonio@cmd.co.id**
