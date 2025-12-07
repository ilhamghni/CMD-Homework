-- CreateTable
CREATE TABLE "pengajuan" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "namaLengkap" TEXT NOT NULL,
    "tipePengajuan" TEXT NOT NULL,
    "nominalPengajuan" INTEGER NOT NULL,
    "tenor" INTEGER NOT NULL,
    "pendapatanBulanan" INTEGER NOT NULL,
    "catatan" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "tagihanPerBulan" INTEGER NOT NULL,
    "tanggalPengajuan" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
