"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { toast } from "sonner";

import { createPengajuanAction } from "@/app/actions/pengajuan";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldSet,
} from "@/components/ui/field";
import { CONSTANTS } from "@/constants";

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const hitungTagihanPerBulan = (nominal: number, tenor: number) => {
  if (!nominal || !tenor) return 0;
  const pokok = nominal / tenor;
  const bunga = nominal * CONSTANTS.BUNGA_RATE;
  return Math.ceil(pokok + bunga);
};

export function FormPengajuan() {
  const [error, setError] = useState<string | null>(null);
  const [nominal, setNominal] = useState<number>(0);
  const [pendapatan, setPendapatan] = useState<number>(0);
  const [tenor, setTenor] = useState<number>(CONSTANTS.TENOR_OPTIONS[0]);
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  const tagihanPreview = useMemo(
    () => hitungTagihanPerBulan(nominal, tenor),
    [nominal, tenor]
  );

  const toNumber = (value: FormDataEntryValue | null) =>
    Number(String(value ?? "").replace(/\D/g, "")) || 0;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    const payload = {
      namaLengkap: (formData.get("namaLengkap") as string)?.trim() ?? "",
      tipePengajuan: formData.get(
        "tipePengajuan"
      ) as (typeof CONSTANTS.TIPE_PENGAJUAN)[number],
      nominalPengajuan: toNumber(formData.get("nominalPengajuan")),
      tenor: Number(formData.get("tenor")) || 0,
      pendapatanBulanan: toNumber(formData.get("pendapatanBulanan")),
      catatan: (formData.get("catatan") as string)?.trim() || null,
    };

    startTransition(async () => {
      setError(null);

      const result = await createPengajuanAction(payload);

      if (result?.error) {
        setError(result.error);
        toast.error(result.error);
        return;
      }

      toast.success("Pengajuan berhasil disimpan.");
      setNominal(0);
      setPendapatan(0);
      setTenor(CONSTANTS.TENOR_OPTIONS[0]);
      formRef.current?.reset();
    });
  };

  return (
    <div className="rounded-xl border bg-card p-6 shadow-sm">
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h2 className="text-lg font-semibold">Form Pengajuan</h2>
          <p className="text-sm text-muted-foreground">
            Lengkapi data pengajuan nasabah sesuai ketentuan.
          </p>
        </div>
        <div className="text-sm text-muted-foreground">
          Bunga flat {Math.round(CONSTANTS.BUNGA_RATE * 100)}% / bulan
        </div>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
        <FieldSet>
          <Field>
            <FieldLabel htmlFor="namaLengkap">Nama lengkap nasabah</FieldLabel>
            <FieldContent>
              <textarea
                id="namaLengkap"
                name="namaLengkap"
                required
                rows={1}
                placeholder="Nama sesuai KTP"
                onInvalid={(e) =>
                  e.currentTarget.setCustomValidity("Nama lengkap wajib diisi.")
                }
                onInput={(e) => e.currentTarget.setCustomValidity("")}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary resize-none"
              />
              <FieldDescription>Wajib diisi.</FieldDescription>
            </FieldContent>
          </Field>

          <Field orientation="responsive">
            <FieldLabel htmlFor="tipePengajuan">Tipe pengajuan</FieldLabel>
            <FieldContent>
              <select
                id="tipePengajuan"
                name="tipePengajuan"
                required
                onInvalid={(e) =>
                  e.currentTarget.setCustomValidity("Pilih tipe pengajuan.")
                }
                onInput={(e) => e.currentTarget.setCustomValidity("")}
                className="w-full rounded-md border px-3 py-2 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <option value="" disabled>
                  Pilih tipe
                </option>
                {CONSTANTS.TIPE_PENGAJUAN.map((tipe) => (
                  <option key={tipe} value={tipe}>
                    {tipe}
                  </option>
                ))}
              </select>
            </FieldContent>
          </Field>

          <Field orientation="responsive">
            <FieldLabel htmlFor="nominalPengajuan">
              Nominal pengajuan
            </FieldLabel>
            <FieldContent>
              <input
                id="nominalPengajuan"
                name="nominalPengajuan"
                type="text"
                inputMode="numeric"
                required
                onInvalid={(e) =>
                  e.currentTarget.setCustomValidity(
                    "Nominal pengajuan wajib diisi."
                  )
                }
                onInput={(e) => e.currentTarget.setCustomValidity("")}
                value={nominal ? nominal.toLocaleString("id-ID") : ""}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "");
                  setNominal(Number(value) || 0);
                }}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                placeholder="Maksimal 200.000.000"
              />
              <FieldDescription>
                Maksimal {rupiah.format(CONSTANTS.MAX_NOMINAL)}.
              </FieldDescription>
            </FieldContent>
          </Field>

          <Field orientation="responsive">
            <FieldLabel htmlFor="tenor">Tenor (bulan)</FieldLabel>
            <FieldContent>
              <select
                id="tenor"
                name="tenor"
                required
                onInvalid={(e) =>
                  e.currentTarget.setCustomValidity("Tenor wajib dipilih.")
                }
                onInput={(e) => e.currentTarget.setCustomValidity("")}
                onChange={(e) => setTenor(Number(e.target.value) || 0)}
                className="w-full rounded-md border px-3 py-2 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {CONSTANTS.TENOR_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option} bulan
                  </option>
                ))}
              </select>
              <FieldDescription>
                Maksimal {CONSTANTS.MAX_TENOR} bulan.
              </FieldDescription>
            </FieldContent>
          </Field>

          <Field orientation="responsive">
            <FieldLabel htmlFor="pendapatanBulanan">
              Pendapatan bulanan
            </FieldLabel>
            <FieldContent>
              <input
                id="pendapatanBulanan"
                name="pendapatanBulanan"
                type="text"
                inputMode="numeric"
                required
                onInvalid={(e) =>
                  e.currentTarget.setCustomValidity(
                    "Pendapatan bulanan wajib diisi."
                  )
                }
                onInput={(e) => e.currentTarget.setCustomValidity("")}
                value={pendapatan ? pendapatan.toLocaleString("id-ID") : ""}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "");
                  setPendapatan(Number(value) || 0);
                }}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                placeholder="Minimal 1.000.000"
              />
              <FieldDescription>
                Minimal {rupiah.format(CONSTANTS.MIN_PENDAPATAN)} untuk dapat
                mengajukan.
              </FieldDescription>
            </FieldContent>
          </Field>

          <Field>
            <FieldLabel htmlFor="catatan">Catatan</FieldLabel>
            <FieldContent>
              <textarea
                id="catatan"
                name="catatan"
                rows={3}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary resize-none"
                placeholder="Opsional"
              />
            </FieldContent>
          </Field>
        </FieldSet>

        <div className="flex flex-col gap-3 rounded-md border bg-accent px-4 py-3 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">
              Perkiraan tagihan per bulan
            </span>
            <span className="font-semibold text-primary">
              {rupiah.format(tagihanPreview)}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            Perhitungan bersifat estimasi (pokok/tenor + bunga flat{" "}
            {CONSTANTS.BUNGA_RATE * 100}% dari pokok).
          </p>
        </div>

        {/* {error && <FieldError>{error}</FieldError>} */}
        <div className="flex justify-end">
          <Button type="submit" disabled={isPending}>
            {isPending ? "Menyimpan..." : "Simpan Pengajuan"}
          </Button>
        </div>
      </form>
    </div>
  );
}

export default FormPengajuan;
