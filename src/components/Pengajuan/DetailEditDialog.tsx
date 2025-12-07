"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import { updatePengajuanAction } from "@/app/actions/pengajuan";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Field, FieldContent, FieldLabel } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { CONSTANTS } from "@/constants";
import type { DetailDialogProps, DetailRowProps } from "@/types/components";

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const statusLabel = {
  PENDING: "Pending",
  DISETUJUI: "Disetujui",
  DITOLAK: "Ditolak",
} as const;

function DetailRow({ label, children }: DetailRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-md border px-3 py-2">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-right">{children}</span>
    </div>
  );
}

export function DetailDialog({ item, trigger }: DetailDialogProps) {
  const totalPembayaran = item.tagihanPerBulan * item.tenor;
  const [isEditing, setIsEditing] = useState(false);
  const [isPending, startTransition] = useTransition();

  const tipeLabelValue =
    item.tipePengajuan === "SEPEDA_MOTOR"
      ? "Sepeda Motor"
      : item.tipePengajuan === "MOBIL"
      ? "Mobil"
      : "Multiguna";

  const [nama, setNama] = useState(item.namaLengkap);
  const [tipe, setTipe] =
    useState<(typeof CONSTANTS.TIPE_PENGAJUAN)[number]>(tipeLabelValue);
  const [nominal, setNominal] = useState<number>(item.nominalPengajuan);
  const [tenor, setTenor] = useState<number>(item.tenor);
  const [pendapatan, setPendapatan] = useState<number>(item.pendapatanBulanan);
  const [catatan, setCatatan] = useState<string>(item.catatan ?? "");

  const toNumber = (value: string) => Number(value.replace(/\D/g, "")) || 0;

  const handleSave = () => {
    startTransition(async () => {
      const payload = {
        id: item.id,
        namaLengkap: nama.trim(),
        tipePengajuan: tipe,
        nominalPengajuan: nominal,
        tenor,
        pendapatanBulanan: pendapatan,
        catatan: catatan.trim() || null,
      };

      const result = await updatePengajuanAction(payload);
      if (result?.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Data berhasil diperbarui.");
      setIsEditing(false);
    });
  };
  const triggerNode = trigger ?? (
    <Button size="sm" variant="outline">
      Detail
    </Button>
  );
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{triggerNode}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Detail Pengajuan</AlertDialogTitle>
          <AlertDialogDescription>
            Ringkasan perhitungan tagihan dan data nasabah.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-4 text-sm">
          <div className="rounded-xl border bg-accent/60 px-4 py-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  Tagihan per bulan
                </p>
                <p className="text-xl font-semibold leading-tight">
                  {rupiah.format(item.tagihanPerBulan)}
                </p>
                <p className="text-xs text-muted-foreground">
                  Tenor {item.tenor} bulan • Total{" "}
                  {rupiah.format(totalPembayaran)}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Mode {isEditing ? "edit" : "lihat"}
            </p>
            <Button
              size="sm"
              variant={isEditing ? "secondary" : "outline"}
              onClick={() => setIsEditing((prev) => !prev)}
              disabled={isPending}
            >
              {isEditing ? "Batal edit" : "Edit data"}
            </Button>
          </div>

          <Separator />

          {!isEditing ? (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border bg-card px-3 py-3 shadow-sm">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">
                    Identitas
                  </p>
                  <div className="space-y-2">
                    <DetailRow label="Nama">{nama}</DetailRow>
                    <DetailRow label="Tipe">{tipe}</DetailRow>
                  </div>
                </div>

                <div className="rounded-xl border bg-card px-3 py-3 shadow-sm">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">
                    Pembiayaan
                  </p>
                  <div className="space-y-2">
                    <DetailRow label="Nominal">
                      {rupiah.format(nominal)}
                    </DetailRow>
                    <DetailRow label="Pendapatan">
                      {rupiah.format(pendapatan)}
                    </DetailRow>
                  </div>
                </div>

                <div className="rounded-xl border bg-card px-3 py-3 shadow-sm">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">
                    Tenor & Tagihan
                  </p>
                  <div className="space-y-2">
                    <DetailRow label="Tenor">{tenor} bulan</DetailRow>
                    <DetailRow label="Tagihan / bulan">
                      {rupiah.format(item.tagihanPerBulan)}
                    </DetailRow>
                    <DetailRow label="Total bayar">
                      {rupiah.format(totalPembayaran)}
                    </DetailRow>
                  </div>
                </div>

                <div className="rounded-xl border bg-card px-3 py-3 shadow-sm">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">
                    Status
                  </p>
                  <div className="space-y-2">
                    <DetailRow label="Status">
                      {statusLabel[item.status]}
                    </DetailRow>
                  </div>
                </div>
              </div>

              {catatan && (
                <div className="rounded-xl border bg-muted/40 px-3 py-3">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">
                    Catatan
                  </p>
                  <p className="text-sm leading-relaxed">{catatan}</p>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-3 text-sm">
              <Field>
                <FieldLabel>Nama lengkap</FieldLabel>
                <FieldContent>
                  <input
                    className="w-full rounded-md border px-3 py-2 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                  />
                </FieldContent>
              </Field>

              <Field orientation="responsive">
                <FieldLabel>Tipe pengajuan</FieldLabel>
                <FieldContent>
                  <select
                    className="w-full rounded-md border px-3 py-2 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    value={tipe}
                    onChange={(e) =>
                      setTipe(
                        e.target
                          .value as (typeof CONSTANTS.TIPE_PENGAJUAN)[number]
                      )
                    }
                  >
                    {CONSTANTS.TIPE_PENGAJUAN.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </FieldContent>
              </Field>

              <Field orientation="responsive">
                <FieldLabel>Nominal</FieldLabel>
                <FieldContent>
                  <input
                    className="w-full rounded-md border px-3 py-2 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    inputMode="numeric"
                    value={nominal ? nominal.toLocaleString("id-ID") : ""}
                    onChange={(e) => setNominal(toNumber(e.target.value))}
                  />
                </FieldContent>
              </Field>

              <Field orientation="responsive">
                <FieldLabel>Tenor (bulan)</FieldLabel>
                <FieldContent>
                  <select
                    className="w-full rounded-md border px-3 py-2 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    value={tenor}
                    onChange={(e) => setTenor(Number(e.target.value) || 0)}
                  >
                    {CONSTANTS.TENOR_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option} bulan
                      </option>
                    ))}
                  </select>
                </FieldContent>
              </Field>

              <Field orientation="responsive">
                <FieldLabel>Pendapatan bulanan</FieldLabel>
                <FieldContent>
                  <input
                    className="w-full rounded-md border px-3 py-2 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    inputMode="numeric"
                    value={pendapatan ? pendapatan.toLocaleString("id-ID") : ""}
                    onChange={(e) => setPendapatan(toNumber(e.target.value))}
                  />
                </FieldContent>
              </Field>

              <Field>
                <FieldLabel>Catatan</FieldLabel>
                <FieldContent>
                  <textarea
                    className="w-full rounded-md border px-3 py-2 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary resize-none"
                    rows={3}
                    value={catatan}
                    onChange={(e) => setCatatan(e.target.value)}
                  />
                </FieldContent>
              </Field>
            </div>
          )}
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Tutup</AlertDialogCancel>
          {isEditing && (
            <Button onClick={handleSave} disabled={isPending}>
              {isPending ? "Menyimpan..." : "Simpan"}
            </Button>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
