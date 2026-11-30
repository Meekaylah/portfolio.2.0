"use client";

import { useId, useSyncExternalStore, type ReactNode } from "react";

/** Text inputs and textareas inside a dialog. Add a border colour beside it. */
export const field =
  "min-h-11 w-full rounded-button border-[1.5px] bg-paper px-3.5 py-2.5 text-body text-ink transition-colors duration-150 placeholder:text-ink-muted focus-visible:border-ink";

export type DialogStore = ReturnType<typeof createDialog>;

/* Each dialog is rendered once for the whole page and any number of buttons
   can open it, so what's half-written is still there whichever button brings
   you back. This is the link between those buttons and their dialog. */
export function createDialog() {
  let element: HTMLDialogElement | null = null;
  let open = false;
  const listeners = new Set<() => void>();

  function setOpen(next: boolean) {
    open = next;
    listeners.forEach((listener) => listener());
  }

  return {
    attach(dialog: HTMLDialogElement | null) {
      element = dialog;
    },
    show() {
      if (!element || element.open) return;
      element.showModal();
      setOpen(true);
    },
    close() {
      element?.close();
    },
    setOpen,
    isOpen: () => open,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

/** A button that opens a dialog. Style it as a button or as a link. */
export function DialogButton({ dialog, className, children }: { dialog: DialogStore; className?: string; children: ReactNode }) {
  const open = useSyncExternalStore(dialog.subscribe, dialog.isOpen, () => false);
  return (
    <button type="button" aria-haspopup="dialog" aria-expanded={open} className={className} onClick={dialog.show}>
      {children}
    </button>
  );
}

/**
 * The panel every dialog shares: a native modal with a title and a Close
 * button. It traps focus, closes on Esc or a click outside, and returns
 * focus to the button that opened it.
 */
export function DialogFrame({
  dialog,
  title,
  onClose,
  children,
}: {
  dialog: DialogStore;
  title: string;
  onClose?: () => void;
  children: ReactNode;
}) {
  const id = useId();

  return (
    <dialog
      ref={(element) => dialog.attach(element)}
      aria-labelledby={`${id}-title`}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-media border border-line bg-paper-raised p-0 text-left text-ink backdrop:bg-ink/60"
      onClose={() => {
        dialog.setOpen(false);
        onClose?.();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialog.close();
      }}
    >
      <div className="p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <h2 id={`${id}-title`} className="text-h3">
            {title}
          </h2>
          <button type="button" className="btn-outline" onClick={() => dialog.close()}>
            Close
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
