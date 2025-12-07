"use client";

import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { EllipsisVertical, Eye, Trash2 } from "lucide-react";

import {
  deletePengajuanAction,
  deletePengajuanManyAction,
  updatePengajuanStatusAction,
} from "@/app/actions/pengajuan";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { StatusConfirm } from "./StatusConfirm";
import { DetailDialog } from "./DetailEditDialog";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { PengajuanEntity } from "@/types/pengajuan";

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const statusLabel: Record<PengajuanEntity["status"], string> = {
  PENDING: "Pending",
  DISETUJUI: "Disetujui",
  DITOLAK: "Ditolak",
};

const tipeLabel: Record<PengajuanEntity["tipePengajuan"], string> = {
  SEPEDA_MOTOR: "Sepeda Motor",
  MOBIL: "Mobil",
  MULTIGUNA: "Multiguna",
};

const statusClasses: Record<PengajuanEntity["status"], string> = {
  PENDING: "border-1 border-primary/40 text-primary bg-primary/5",
  DISETUJUI: "border-1 border-emerald-600 text-emerald-700 bg-transparent",
  DITOLAK: "border-1 border-rose-600 text-rose-700 bg-transparent",
};

const formatDate = (value: string | Date) =>
  new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(typeof value === "string" ? new Date(value) : value);

type Props = {
  items: PengajuanEntity[];
};

export function TablePengajuan({ items }: Props) {
  const [isPending, startTransition] = useTransition();
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const sorted = useMemo(
    () =>
      [...items].sort((a, b) =>
        a.tanggalPengajuan > b.tanggalPengajuan ? -1 : 1
      ),
    [items]
  );

  const allSelected = selected.size > 0 && selected.size === sorted.length;

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    setSelected((prev) => {
      if (prev.size === sorted.length) return new Set();
      return new Set(sorted.map((item) => item.id));
    });
  };

  const handleStatus = (id: string, status: "Disetujui" | "Ditolak") => {
    startTransition(async () => {
      const result = await updatePengajuanStatusAction(id, status);
      if (result?.error) {
        toast.error(result.error);
        return;
      }
      toast.success(`Status berhasil diubah menjadi ${status}.`);
    });
  };

  const handleDelete = (id: string) => {
    startTransition(async () => {
      const result = await deletePengajuanAction(id);
      if (result?.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Pengajuan dihapus.");
      setSelected((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    });
  };

  const handleBulkDelete = () => {
    const ids = Array.from(selected);
    if (!ids.length) return;

    startTransition(async () => {
      const result = await deletePengajuanManyAction(ids);
      if (result?.error) {
        toast.error(result.error);
        return;
      }
      toast.success(`${result.data ?? 0} pengajuan dihapus.`);
      setSelected(new Set());
    });
  };

  if (!items.length) {
    return (
      <Empty className="border bg-card rounded-xl shadow-sm min-h-[400px]">
        <EmptyMedia variant="icon">
          <span className="text-2xl">📋</span>
        </EmptyMedia>
        <EmptyHeader>
          <EmptyTitle>Belum ada pengajuan</EmptyTitle>
          <EmptyDescription>
            Mulai tambahkan pengajuan pembiayaan nasabah melalui tab Form
            Pengajuan.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <p className="text-muted-foreground text-sm">
            Data pengajuan yang disimpan akan ditampilkan di tabel ini dengan
            status, nominal, dan aksi approval.
          </p>
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <div className="rounded-xl border bg-card p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Daftar Pengajuan</h2>
        {selected.size > 0 && (
          <StatusConfirm
            label={`Hapus ${selected.size} terpilih`}
            variant="destructive"
            description="Hapus pengajuan terpilih?"
            onConfirm={handleBulkDelete}
            disabled={isPending}
          />
        )}
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10">
              <input
                type="checkbox"
                className="h-4 w-4 accent-primary"
                checked={allSelected}
                onChange={toggleSelectAll}
              />
            </TableHead>
            <TableHead>Nama lengkap</TableHead>
            <TableHead>Tipe</TableHead>
            <TableHead>Nominal</TableHead>
            <TableHead>Tenor</TableHead>
            <TableHead>Tagihan / bulan</TableHead>
            <TableHead>Tanggal</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-center">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sorted.map((item) => (
            <TableRow key={item.id}>
              <TableCell>
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-primary"
                  checked={selected.has(item.id)}
                  onChange={() => toggleSelect(item.id)}
                />
              </TableCell>
              <TableCell className="font-medium">{item.namaLengkap}</TableCell>
              <TableCell>{tipeLabel[item.tipePengajuan]}</TableCell>
              <TableCell>{rupiah.format(item.nominalPengajuan)}</TableCell>
              <TableCell>{item.tenor} bln</TableCell>
              <TableCell>{rupiah.format(item.tagihanPerBulan)}</TableCell>
              <TableCell>{formatDate(item.tanggalPengajuan)}</TableCell>
              <TableCell>
                <span
                  className={`rounded-full px-2 py-1 text-xs font-medium ${
                    statusClasses[item.status]
                  }`}
                  data-status={item.status}
                >
                  {statusLabel[item.status]}
                </span>
              </TableCell>
              <TableCell>
                <div className="flex items-center justify-end gap-2">
                  <ButtonGroup>
                    <StatusConfirm
                      label="Setujui"
                      variant="success"
                      description="Setujui pengajuan ini?"
                      onConfirm={() => handleStatus(item.id, "Disetujui")}
                      disabled={isPending || item.status !== "PENDING"}
                    />
                    <StatusConfirm
                      label="Tolak"
                      variant="destructive"
                      description="Tolak pengajuan ini?"
                      onConfirm={() => handleStatus(item.id, "Ditolak")}
                      disabled={isPending || item.status !== "PENDING"}
                    />
                  </ButtonGroup>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        size="icon-sm"
                        aria-label="Menu aksi pengajuan"
                      >
                        <EllipsisVertical className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DetailDialog
                        item={item}
                        trigger={
                          <DropdownMenuItem
                            className="gap-2"
                            onSelect={(e) => e.preventDefault()}
                          >
                            <Eye className="size-4" />
                            Detail & Edit
                          </DropdownMenuItem>
                        }
                      />
                      <DropdownMenuSeparator />
                      <StatusConfirm
                        label="Hapus"
                        variant="destructive"
                        description="Hapus pengajuan ini?"
                        onConfirm={() => handleDelete(item.id)}
                        disabled={isPending}
                        trigger={
                          <DropdownMenuItem
                            className="gap-2 text-destructive focus:text-destructive"
                            variant="destructive"
                            disabled={isPending}
                            onSelect={(e) => e.preventDefault()}
                          >
                            <Trash2 className="size-4" />
                            Hapus
                          </DropdownMenuItem>
                        }
                      />
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export default TablePengajuan;
