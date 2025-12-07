import {
  CONSTANTS,
  type Status as StatusLabel,
  type TipePengajuan as TipePengajuanLabel,
} from "@/constants";
import { prisma } from "@/lib/prisma";
import {
  Status as PrismaStatus,
  TipePengajuan as PrismaTipePengajuan,
} from "@/generated/prisma/enums";
import type {
  CreatePengajuanInput,
  DeleteManyInput,
  NormalizedPengajuanInput,
  PengajuanEntity,
  PengajuanFilters,
  UpdatePengajuanInput,
  UpdateStatusInput,
} from "@/types/pengajuan";

const TIPE_PENGAJUAN_MAP: Record<TipePengajuanLabel, PrismaTipePengajuan> = {
  "Sepeda Motor": PrismaTipePengajuan.SEPEDA_MOTOR,
  Mobil: PrismaTipePengajuan.MOBIL,
  Multiguna: PrismaTipePengajuan.MULTIGUNA,
};

const TIPE_PENGAJUAN_LABEL_MAP: Record<
  PrismaTipePengajuan,
  TipePengajuanLabel
> = {
  [PrismaTipePengajuan.SEPEDA_MOTOR]: "Sepeda Motor",
  [PrismaTipePengajuan.MOBIL]: "Mobil",
  [PrismaTipePengajuan.MULTIGUNA]: "Multiguna",
};

const STATUS_MAP: Record<StatusLabel, PrismaStatus> = {
  Pending: PrismaStatus.PENDING,
  Disetujui: PrismaStatus.DISETUJUI,
  Ditolak: PrismaStatus.DITOLAK,
};

const ERROR_MESSAGES = {
  MIN_INCOME: "Nasabah belum dapat mengajukan pinjaman",
  MAX_NOMINAL: "Nominal pengajuan melebihi batas maksimum 200 juta.",
  MAX_TENOR: "Tenor melebihi batas maksimum 24 bulan.",
  MAX_PENGAJUAN: "Maksimal pengajuan nasabah telah tercapai (3x).",
  NOT_FOUND: "Pengajuan tidak ditemukan.",
  INVALID_STATUS: "Status pengajuan tidak valid.",
} as const;

const normalizeTipePengajuan = (
  tipe: TipePengajuanLabel
): PrismaTipePengajuan => {
  const mapped = TIPE_PENGAJUAN_MAP[tipe];

  if (!mapped) {
    throw new Error("Tipe pengajuan tidak dikenal.");
  }

  return mapped;
};

const normalizeStatus = (status: StatusLabel): PrismaStatus => {
  const mapped = STATUS_MAP[status];

  if (!mapped) {
    throw new Error(ERROR_MESSAGES.INVALID_STATUS);
  }

  return mapped;
};

const hitungTagihanPerBulan = (nominal: number, tenor: number): number => {
  const pokokPerBulan = nominal / tenor;
  const bungaPerBulan = nominal * CONSTANTS.BUNGA_RATE;

  return Math.ceil(pokokPerBulan + bungaPerBulan);
};

const validatePengajuan = async (payload: CreatePengajuanInput) => {
  if (payload.pendapatanBulanan < CONSTANTS.MIN_PENDAPATAN) {
    throw new Error(ERROR_MESSAGES.MIN_INCOME);
  }

  if (payload.nominalPengajuan > CONSTANTS.MAX_NOMINAL) {
    throw new Error(ERROR_MESSAGES.MAX_NOMINAL);
  }

  if (payload.tenor > CONSTANTS.MAX_TENOR) {
    throw new Error(ERROR_MESSAGES.MAX_TENOR);
  }

  const pengajuanCount = await prisma.pengajuan.count({
    where: { namaLengkap: payload.namaLengkap },
  });

  if (pengajuanCount >= CONSTANTS.MAX_PENGAJUAN_PER_NASABAH) {
    throw new Error(ERROR_MESSAGES.MAX_PENGAJUAN);
  }
};

const validatePengajuanUpdate = async (
  payload: UpdatePengajuanInput,
  existing: PengajuanEntity
) => {
  const merged = {
    ...existing,
    ...payload,
  } as CreatePengajuanInput;

  await validatePengajuan({
    namaLengkap: merged.namaLengkap,
    tipePengajuan: merged.tipePengajuan as TipePengajuanLabel,
    nominalPengajuan: merged.nominalPengajuan,
    tenor: merged.tenor,
    pendapatanBulanan: merged.pendapatanBulanan,
    catatan: merged.catatan ?? null,
  });
};

const toNormalizedPayload = (
  payload: CreatePengajuanInput
): NormalizedPengajuanInput => ({
  ...payload,
  catatan: payload.catatan?.trim() ?? null,
  tipePengajuan: normalizeTipePengajuan(payload.tipePengajuan),
});

export const createPengajuan = async (
  payload: CreatePengajuanInput
): Promise<PengajuanEntity> => {
  await validatePengajuan(payload);

  const normalized = toNormalizedPayload(payload);
  const tagihanPerBulan = hitungTagihanPerBulan(
    normalized.nominalPengajuan,
    normalized.tenor
  );

  return prisma.pengajuan.create({
    data: {
      ...normalized,
      status: PrismaStatus.PENDING,
      tagihanPerBulan,
    },
  });
};

export const getPengajuanList = async (
  filters?: PengajuanFilters
): Promise<PengajuanEntity[]> => {
  return prisma.pengajuan.findMany({
    where: {
      status: filters?.status,
      namaLengkap: filters?.search ? { contains: filters.search } : undefined,
    },
    orderBy: { tanggalPengajuan: "desc" },
  });
};

export const getPengajuanById = async (
  id: string
): Promise<PengajuanEntity> => {
  const pengajuan = await prisma.pengajuan.findUnique({ where: { id } });

  if (!pengajuan) {
    throw new Error(ERROR_MESSAGES.NOT_FOUND);
  }

  return pengajuan;
};

export const updatePengajuanStatus = async (
  payload: UpdateStatusInput
): Promise<PengajuanEntity> => {
  const pengajuan = await prisma.pengajuan.findUnique({
    where: { id: payload.id },
  });

  if (!pengajuan) {
    throw new Error(ERROR_MESSAGES.NOT_FOUND);
  }

  const prismaStatus = normalizeStatus(payload.status);

  if (prismaStatus === PrismaStatus.DISETUJUI) {
    // Revalidate hard caps before approving.
    if (pengajuan.nominalPengajuan > CONSTANTS.MAX_NOMINAL) {
      throw new Error(ERROR_MESSAGES.MAX_NOMINAL);
    }

    if (pengajuan.tenor > CONSTANTS.MAX_TENOR) {
      throw new Error(ERROR_MESSAGES.MAX_TENOR);
    }
  }

  return prisma.pengajuan.update({
    where: { id: payload.id },
    data: {
      status: prismaStatus,
      catatan: payload.catatan ?? pengajuan.catatan ?? null,
    },
  });
};

export const updatePengajuan = async (
  payload: UpdatePengajuanInput
): Promise<PengajuanEntity> => {
  const existing = await prisma.pengajuan.findUnique({
    where: { id: payload.id },
  });
  if (!existing) throw new Error(ERROR_MESSAGES.NOT_FOUND);

  const finalTipeLabel =
    payload.tipePengajuan ?? TIPE_PENGAJUAN_LABEL_MAP[existing.tipePengajuan];
  const finalTipePrisma = normalizeTipePengajuan(finalTipeLabel);
  const finalTenor = payload.tenor ?? existing.tenor;
  const finalNominal = payload.nominalPengajuan ?? existing.nominalPengajuan;
  const finalPendapatan =
    payload.pendapatanBulanan ?? existing.pendapatanBulanan;
  const finalCatatan = payload.catatan?.trim() ?? existing.catatan ?? null;

  await validatePengajuanUpdate(
    {
      ...payload,
      tipePengajuan: finalTipeLabel,
      nominalPengajuan: finalNominal,
      tenor: finalTenor,
      pendapatanBulanan: finalPendapatan,
      catatan: finalCatatan,
    },
    existing
  );

  const tagihanPerBulan = hitungTagihanPerBulan(finalNominal, finalTenor);

  return prisma.pengajuan.update({
    where: { id: payload.id },
    data: {
      namaLengkap: payload.namaLengkap ?? existing.namaLengkap,
      tipePengajuan: finalTipePrisma,
      nominalPengajuan: finalNominal,
      tenor: finalTenor,
      pendapatanBulanan: finalPendapatan,
      catatan: finalCatatan,
      tagihanPerBulan,
    },
  });
};

export const deletePengajuan = async (id: string): Promise<void> => {
  await prisma.pengajuan.delete({ where: { id } });
};

export const deletePengajuanMany = async (
  ids: DeleteManyInput["ids"]
): Promise<number> => {
  if (!ids?.length) return 0;
  const result = await prisma.pengajuan.deleteMany({
    where: { id: { in: ids } },
  });
  return result.count;
};

export const hitungTagihanDetail = (nominal: number, tenor: number) => ({
  tagihanPerBulan: hitungTagihanPerBulan(nominal, tenor),
  totalPembayaran: Math.ceil(hitungTagihanPerBulan(nominal, tenor) * tenor),
});
