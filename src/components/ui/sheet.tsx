"use client";
import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export const Sheet = Dialog.Root;
export const SheetTrigger = Dialog.Trigger;
export const SheetClose = Dialog.Close;

export function SheetContent({
  side = "right",
  title,
  description,
  className,
  children,
}: {
  side?: "left" | "right" | "bottom";
  title: string;
  description?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const sides = {
    right: "inset-y-0 right-0 h-full w-[92vw] max-w-md data-[state=open]:animate-[slide-in-right_.28s_ease-out]",
    left: "inset-y-0 left-0 h-full w-[88vw] max-w-sm data-[state=open]:animate-[slide-in-left_.28s_ease-out]",
    bottom: "inset-x-0 bottom-0 max-h-[88vh] rounded-t-3xl data-[state=open]:animate-[slide-in-bottom_.3s_ease-out]",
  };
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[2px] data-[state=open]:animate-[fade-in_.2s_ease-out]" />
      <Dialog.Content className={cn("fixed z-50 flex flex-col bg-cream shadow-2xl focus:outline-none", sides[side], className)}>
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <Dialog.Title className="font-display text-[20px]">{title}</Dialog.Title>
            {description ? (
              <Dialog.Description className="text-[13px] text-muted">{description}</Dialog.Description>
            ) : (
              <Dialog.Description className="sr-only">{title}</Dialog.Description>
            )}
          </div>
          <Dialog.Close className="grid size-9 place-items-center rounded-full hover:bg-sand" aria-label="Yopish">
            <X className="size-5" />
          </Dialog.Close>
        </div>
        <div className="flex-1 overflow-y-auto">{children}</div>
      </Dialog.Content>
    </Dialog.Portal>
  );
}

export function Modal({
  open,
  onOpenChange,
  title,
  description,
  children,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[2px] data-[state=open]:animate-[fade-in_.2s_ease-out]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[94vw] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl bg-cream p-6 shadow-2xl focus:outline-none data-[state=open]:animate-[fade-up_.25s_ease-out] sm:p-8">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="font-display text-[24px]">{title}</Dialog.Title>
              <Dialog.Description className={description ? "mt-1 text-[14px] text-muted" : "sr-only"}>
                {description ?? title}
              </Dialog.Description>
            </div>
            <Dialog.Close className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-sand" aria-label="Yopish">
              <X className="size-5" />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
