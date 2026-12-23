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
      className="glass-panel overflow-hidden rounded-3xl p-5 text-copy-primary motion-reduce:animate-none"
      onOpenAutoFocus={onOpenAutoFocus}
      onCloseAutoFocus={onCloseAutoFocus}
    >
      <DialogHeader className="pr-6">
        <DialogTitle className="text-xl font-black tracking-tight">{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      {children}
      {footerActions && <DialogFooter>{footerActions}</DialogFooter>}
    </DialogContent>
  );
}
