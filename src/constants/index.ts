export const CONSTANTS = {
  // Validasi
  MIN_PENDAPATAN: 1_000_000, // 1 juta
  MAX_NOMINAL: 200_000_000, // 200 juta
  MAX_TENOR: 24, // 24 bulan
  MAX_PENGAJUAN_PER_NASABAH: 3, // maksimal 3x pengajuan

  // Bunga flat per bulan
  BUNGA_RATE: 0.05,

  // Options
  TIPE_PENGAJUAN: ["Sepeda Motor", "Mobil", "Multiguna"] as const,

  // Status
  STATUS: {
    PENDING: "Pending",
    DISETUJUI: "Disetujui",
    DITOLAK: "Ditolak",
  } as const,

  // Tenor options
  TENOR_OPTIONS: [6, 12, 18, 24] as const,
};

export type TipePengajuan = (typeof CONSTANTS.TIPE_PENGAJUAN)[number];
export type Status = (typeof CONSTANTS.STATUS)[keyof typeof CONSTANTS.STATUS];
