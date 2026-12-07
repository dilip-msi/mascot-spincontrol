"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { CloseIcon } from "@/components/ui/icons";

/**
 * Opens its content in a popup as soon as the page loads, like the live Clients
 * page (HulkApps popup form): a white 504px box (335px on a 390px phone) centred
 * over a dimmed page, with a grey close button in its top-right corner.
 * Esc, the close button or a click on the dimmed page closes it.
 */
export function FormPopup({ label, children }: { label: string; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={label}
      className="m-auto w-[504px] max-w-[calc(100%-55px)] overflow-visible bg-white p-0 backdrop:bg-black/50"
      onClick={(e) => {
        // A click on the backdrop lands on the <dialog> element itself.
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
    >
      <div className="flex justify-end">
        <button
          type="button"
          aria-label="Close"
          className="grid h-[45px] w-10 cursor-pointer place-items-center bg-[#666] text-white"
          onClick={() => dialog.current?.close()}
        >
          <CloseIcon width={16} height={16} />
        </button>
      </div>
      <div className="px-4 pb-4 md:px-8">{children}</div>
    </dialog>
  );
}
