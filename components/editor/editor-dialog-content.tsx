import type { ReactNode } from "react";

import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface EditorDialogContentProps {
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
}: EditorDialogContentProps) {
  return (
    <DialogContent className="overflow-hidden rounded-3xl bg-elevated text-copy-primary">
      <DialogHeader className="pr-6">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      {children}
      {footerActions && <DialogFooter>{footerActions}</DialogFooter>}
    </DialogContent>
  );
}
