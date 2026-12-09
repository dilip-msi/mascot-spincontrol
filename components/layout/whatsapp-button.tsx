"use client";

import { WhatsappIcon } from "@/components/ui/icons";

/**
 * Floating WhatsApp chat button (bottom right), as on the live site:
 * phones open the WhatsApp app (api.whatsapp.com), computers go straight to
 * WhatsApp Web (web.whatsapp.com), both with the starting message filled in.
 */
export function WhatsappButton({ number, message }: { number: string; message?: string | null }) {
  const phone = number.replace(/\D/g, "");
  const query = `phone=${phone}${message ? `&text=${encodeURIComponent(message)}` : ""}`;
  const appUrl = `https://api.whatsapp.com/send?${query}`;

  return (
    <a
      className="fixed right-5 bottom-5 z-90 grid size-[54px] place-items-center rounded-[50%] bg-[#25d366] [box-shadow:0_2px_8px_rgb(0_0_0/0.25)]"
      href={appUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      onClick={(event) => {
        // Computers (mouse, no touch screen): straight to WhatsApp Web.
        if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
          event.preventDefault();
          window.open(`https://web.whatsapp.com/send?${query}`, "_blank", "noopener,noreferrer");
        }
      }}
    >
      <WhatsappIcon className="size-[30px] fill-white" />
    </a>
  );
}
