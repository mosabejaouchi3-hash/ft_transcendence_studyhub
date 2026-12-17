'use client'

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { toast, Toaster } from "sonner";

export const CONFIRM_TOAST_ID = "confirm";
const CONFIRM_TOASTER_ID = "confirm";

export function confirmToast({
  title,
  description,
  actionLabel = "Confirm",
  danger = false,
  onConfirm,
}: {
  title: string;
  description?: string;
  actionLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
}) {
  toast(title, {
    id: CONFIRM_TOAST_ID,
    toasterId: CONFIRM_TOASTER_ID,
    description,
    duration: Infinity,
    classNames: danger ? { actionButton: "!bg-red-500" } : undefined,
    action: {
      label: actionLabel,
      onClick: () => onConfirm()
    },
    cancel: {
      label: "Cancel",
      onClick: () => {},
    },
  });
}

export function ConfirmToaster() {
  const pathname = usePathname();

  useEffect(() => {
    toast.dismiss(CONFIRM_TOAST_ID)
    return () => {toast.dismiss(CONFIRM_TOAST_ID)};
  }, [pathname]);

  return <Toaster id={CONFIRM_TOASTER_ID} visibleToasts={1} />;
}