import type {
  Status as StatusLabel,
  TipePengajuan as TipePengajuanLabel,
} from "@/constants";
import type {
  Pengajuan as PengajuanRecord,
  Status as PrismaStatus,
  TipePengajuan as PrismaTipePengajuan,
} from "@/generated/prisma/client";

export type CreatePengajuanInput = {
  namaLengkap: string;
  tipePengajuan: TipePengajuanLabel;
  nominalPengajuan: number;
  tenor: number;
  pendapatanBulanan: number;
  catatan?: string | null;
};

export type UpdateStatusInput = {
  id: string;
  status: StatusLabel;
  catatan?: string | null;
};

export type UpdatePengajuanInput = {
  id: string;
  namaLengkap?: string;
  tipePengajuan?: TipePengajuanLabel;
  nominalPengajuan?: number;
  tenor?: number;
  pendapatanBulanan?: number;
  catatan?: string | null;
};

export type DeleteManyInput = {
  ids: string[];
};

export type PengajuanEntity = PengajuanRecord;

export type PengajuanFilters = {
  status?: PrismaStatus;
  search?: string;
};

export type NormalizedPengajuanInput = Omit<
  CreatePengajuanInput,
  "tipePengajuan"
> & {
  tipePengajuan: PrismaTipePengajuan;
};
