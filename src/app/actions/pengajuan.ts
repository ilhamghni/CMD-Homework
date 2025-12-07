"use server";

import { revalidatePath } from "next/cache";

import {
  createPengajuan,
  deletePengajuan,
  deletePengajuanMany,
  updatePengajuan,
  updatePengajuanStatus,
} from "@/services/pengajuan.services";
import type {
  CreatePengajuanInput,
  PengajuanEntity,
  UpdatePengajuanInput,
} from "@/types/pengajuan";
import type { Status } from "@/constants";

export type ActionResult<T> = { data?: T; error?: string };

export const createPengajuanAction = async (
  payload: CreatePengajuanInput
): Promise<ActionResult<PengajuanEntity>> => {
  try {
    const data = await createPengajuan(payload);
    revalidatePath("/");
    return { data };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Gagal membuat pengajuan.",
    };
  }
};

export const updatePengajuanStatusAction = async (
  id: string,
  status: Status,
  catatan?: string | null
): Promise<ActionResult<PengajuanEntity>> => {
  try {
    const data = await updatePengajuanStatus({ id, status, catatan });
    revalidatePath("/");
    return { data };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Gagal memperbarui status.",
    };
  }
};

export const updatePengajuanAction = async (
  payload: UpdatePengajuanInput
): Promise<ActionResult<PengajuanEntity>> => {
  try {
    const data = await updatePengajuan(payload);
    revalidatePath("/");
    return { data };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Gagal memperbarui pengajuan.",
    };
  }
};

export const deletePengajuanAction = async (
  id: string
): Promise<ActionResult<null>> => {
  try {
    await deletePengajuan(id);
    revalidatePath("/");
    return { data: null };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Gagal menghapus pengajuan.",
    };
  }
};

export const deletePengajuanManyAction = async (
  ids: string[]
): Promise<ActionResult<number>> => {
  try {
    const count = await deletePengajuanMany(ids);
    revalidatePath("/");
    return { data: count };
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "Gagal menghapus pengajuan terpilih.",
    };
  }
};
