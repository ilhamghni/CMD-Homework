import { Suspense } from "react";
import { FormPengajuan } from "@/components/Pengajuan/FormPengajuan";
import { TablePengajuan } from "@/components/Pengajuan/TablePengajuan";
import { TableSkeleton } from "@/components/Pengajuan/TableSkeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ThemeToggle } from "@/components/ThemeToggle";
import { getPengajuanList } from "@/services/pengajuan.services";

async function PengajuanTable() {
  const pengajuan = await getPengajuanList();
  return <TablePengajuan items={pengajuan} />;
}

export default function Home() {
  return (
    <main className="min-h-screen bg-background px-4 py-8 font-sans relative overflow-hidden">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-216 -left-48 w-316 h-316 rounded-full border-[3px] border-primary/30" />
        <div className="absolute top-1/4 -right-32 w-80 h-80 rounded-full border-[3px] border-primary/25" />
        <div className="absolute -bottom-32 -left-1/32 w-96 h-96 rounded-full border-2 border-primary/20" />
        <div className="absolute -bottom-50 right-1/4 w-72 h-72 rounded-full border-[3px] border-primary/30" />
      </div>

      <div className="mx-auto flex max-w-6xl flex-col gap-6 relative z-10">
        <header className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-primary">
              Capella Multidana
            </p>
            <ThemeToggle />
          </div>
          <h1 className="text-2xl font-semibold leading-tight">
            Dashboard Pengajuan Pembiayaan
          </h1>
        </header>

        <Tabs defaultValue="daftar" className="w-full">
          <TabsList>
            <TabsTrigger value="daftar">Daftar Pengajuan</TabsTrigger>
            <TabsTrigger value="form">Form Pengajuan</TabsTrigger>
          </TabsList>

          <TabsContent value="daftar" className="mt-4">
            <Suspense fallback={<TableSkeleton />}>
              <PengajuanTable />
            </Suspense>
          </TabsContent>

          <TabsContent value="form" className="mt-4">
            <FormPengajuan />
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
