import type { ComponentProps, ReactNode } from "react";

import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface EditorDialogContentProps extends Pick<ComponentProps<typeof DialogContent>, "onOpenAutoFocus" | "onCloseAutoFocus"> {
  title: string;
  description: string;
  children?: ReactNode;
  footerActions?: ReactNode;
}

export function EditorDialogContent({
  title,
  description,
  children,
  footerActions,
  onOpenAutoFocus,
  onCloseAutoFocus,
}: EditorDialogContentProps) {
  return (
    <DialogContent
      className="overflow-hidden rounded-3xl bg-elevated text-copy-primary"
      onOpenAutoFocus={onOpenAutoFocus}
      onCloseAutoFocus={onCloseAutoFocus}
    >
      <DialogHeader className="pr-6">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      {children}
      {footerActions && <DialogFooter>{footerActions}</DialogFooter>}
    </DialogContent>
  );
}
