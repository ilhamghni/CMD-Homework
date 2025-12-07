import type { ComponentProps, ReactNode } from "react";

import type { Button } from "@/components/ui/button";
import type { PengajuanEntity } from "./pengajuan";

export type StatusConfirmProps = {
  label: string;
  description: string;
  onConfirm: () => void;
  disabled?: boolean;
  variant?: "default" | "destructive" | "success";
  icon?: ReactNode;
  srLabel?: string;
  buttonProps?: ComponentProps<typeof Button>;
  trigger?: ReactNode;
};

export type DetailDialogProps = {
  item: PengajuanEntity;
  trigger?: ReactNode;
};

export type DetailRowProps = {
  label: string;
  children: React.ReactNode;
};
