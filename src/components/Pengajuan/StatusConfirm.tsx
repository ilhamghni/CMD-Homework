"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import type { StatusConfirmProps } from "@/types/components";

export function StatusConfirm({
  label,
  description,
  onConfirm,
  disabled,
  variant = "default",
  icon,
  srLabel,
  buttonProps,
  trigger,
}: StatusConfirmProps) {
  const buttonVariant =
    variant === "destructive"
      ? "destructive"
      : variant === "success"
      ? "default"
      : "secondary";

  const buttonClass =
    variant === "success"
      ? "bg-emerald-600 hover:bg-emerald-700 text-white focus-visible:ring-emerald-600"
      : "";

  const {
    className: triggerClassName,
    variant: triggerVariantOverride,
    size: triggerSizeOverride,
    ...triggerProps
  } = buttonProps ?? {};

  const triggerVariant = triggerVariantOverride ?? buttonVariant;
  const triggerSize = triggerSizeOverride ?? "sm";
  const triggerLabel = srLabel ?? label;

  const TriggerNode = trigger ?? (
    <Button
      size={triggerSize}
      variant={triggerVariant}
      disabled={disabled}
      className={cn(buttonClass, triggerClassName)}
      {...triggerProps}
    >
      {icon ? (
        <>
          <span className="sr-only">{triggerLabel}</span>
          <span aria-hidden="true">{icon}</span>
        </>
      ) : (
        label
      )}
    </Button>
  );

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{TriggerNode}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{label}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>{label}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
