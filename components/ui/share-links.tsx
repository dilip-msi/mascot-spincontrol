"use client";

import { useState } from "react";
import { FacebookIcon, LinkIcon, MailIcon, PinterestIcon, XIcon } from "./icons";

/** A 32×40 tap target around a 16px icon. */
// Phones: 44x47 with a 20px icon (live); from 768px the 32x40 above.
const shareButton = "grid h-[47px] w-11 cursor-pointer place-items-center p-0 md:h-10 md:w-8";
const shareIcon = "size-5 fill-current md:size-4";

/** Article share row, as on the live theme: Facebook, X, Pinterest, email, copy link. */
export function ShareLinks({ url, title, image }: { url: string; title: string; image?: string | null }) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const media = image ? `&media=${encodeURIComponent(image)}` : "";

  return (
    // Left-aligned under the text on phones, right-aligned from 768px (live).
    <div className="mx-auto mt-[44px] flex max-w-small flex-col items-start md:mt-[68px] md:items-end">
      <span className="h-[27px] text-[13px] leading-[24px] tracking-[1px] uppercase md:h-[26px] md:w-[144px] md:text-right">
        {copied ? "Link copied" : "Share"}
      </span>
      <div className="-ml-2 flex md:-mr-2 md:ml-0">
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
