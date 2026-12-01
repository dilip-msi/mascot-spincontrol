"use client";

import { useState } from "react";
import { FacebookIcon, LinkIcon, MailIcon, PinterestIcon, XIcon } from "./icons";

/** A 32×40 tap target around a 16px icon. */
const shareButton = "grid h-10 w-8 cursor-pointer place-items-center p-0";
const shareIcon = "size-4 fill-current";

/** Article share row, as on the live theme: Facebook, X, Pinterest, email, copy link. */
export function ShareLinks({ url, title, image }: { url: string; title: string; image?: string | null }) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const media = image ? `&media=${encodeURIComponent(image)}` : "";

  return (
    <div className="mx-auto mt-[68px] flex max-w-small flex-col items-end">
      <span className="h-[26px] w-[144px] text-right text-[13px] leading-[24px] tracking-[1px] uppercase">{copied ? "Link copied" : "Share"}</span>
      <div className="-mr-2 flex">
        <a href={`https://www.facebook.com/sharer.php?u=${u}`} target="_blank" rel="noopener noreferrer" className={shareButton} aria-label="Share on Facebook">
          <FacebookIcon className={shareIcon} />
        </a>
        <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent("Check out this blog post: ")}${u}`} target="_blank" rel="noopener noreferrer" className={shareButton} aria-label="Share on X">
          <XIcon className={shareIcon} />
        </a>
        <a href={`https://pinterest.com/pin/create/button/?url=${u}${media}&description=${t}`} target="_blank" rel="noopener noreferrer" className={shareButton} aria-label="Pin on Pinterest">
          <PinterestIcon className={shareIcon} />
        </a>
        <a href={`mailto:?Subject=${t}&body=${u}`} className={shareButton} aria-label="Send via email">
          <MailIcon className={shareIcon} />
        </a>
        <button
          type="button"
          className={shareButton}
          aria-label="Copy URL"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(url);
              setCopied(true);
              window.setTimeout(() => setCopied(false), 2000);
            } catch {
              /* clipboard unavailable (e.g. insecure context) */
            }
          }}
        >
          <LinkIcon className={shareIcon} />
        </button>
      </div>
    </div>
  );
}
