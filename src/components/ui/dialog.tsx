
"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";

import { X } from "lucide-react";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

type DialogContentProps =
    ComponentProps<typeof DialogPrimitive.Content>;

export function DialogContent({
                                  className,
                                  children,
                                  ...props
                              }: DialogContentProps) {
    return (
        <DialogPrimitive.Portal>
            <DialogPrimitive.Overlay
                className="fixed inset-0 z-[100] bg-overlay/70 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out"
            />

            <DialogPrimitive.Content
                className={cn(
                    "fixed left-1/2 top-1/2 z-[101] flex max-h-[90vh] w-[calc(100%-32px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-y-auto rounded-2xl border border-border bg-surface p-6 shadow-2xl outline-none sm:max-w-md",
                    className
                )}
                {...props}
            >
                <DialogPrimitive.Close
                    aria-label="Close dialog"
                    className="absolute right-4 top-4 rounded-lg p-2 text-muted transition hover:bg-surface-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
                >
                    <X size={17} />
                </DialogPrimitive.Close>

                {children}
            </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
    );
}

export const DialogTitle = DialogPrimitive.Title;
export const DialogDescription = DialogPrimitive.Description;
