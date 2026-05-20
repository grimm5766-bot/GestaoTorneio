"use client";

import { cn } from "@/lib/utils";

import { Button } from "./Button";

type ModalProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
};

export function Modal({ open, title, onClose, children, footer }: ModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end bg-black/50 p-3 sm:items-center sm:justify-center">
      <div className="w-full max-w-lg rounded-xl bg-white p-4 dark:bg-[#161d34]">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-brand-blue dark:text-brand-ice">{title}</h3>
          <Button variant="ghost" className="h-8 px-2" onClick={onClose}>
            Fechar
          </Button>
        </div>
        <div className={cn("space-y-3")}>{children}</div>
        {footer ? <div className="mt-4 flex justify-end gap-2">{footer}</div> : null}
      </div>
    </div>
  );
}
