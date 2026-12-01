"use client";

import { useState } from "react";
import { FacebookIcon, LinkIcon, MailIcon, PinterestIcon, XIcon } from "./icons";

/** Article share row, as on the live theme: Facebook, X, Pinterest, email, copy link. */
export function ShareLinks({ url, title, image }: { url: string; title: string; image?: string | null }) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const media = image ? `&media=${encodeURIComponent(image)}` : "";

  return (
    <div className="share-row">
      <span className="share-row__label">{copied ? "Link copied" : "Share"}</span>
      <div className="share-row__icons">
        <a href={`https://www.facebook.com/sharer.php?u=${u}`} target="_blank" rel="noopener noreferrer" aria-label="Share on Facebook">
          <FacebookIcon />
        </a>
        <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent("Check out this blog post: ")}${u}`} target="_blank" rel="noopener noreferrer" aria-label="Share on X">
          <XIcon />
        </a>
        <a href={`https://pinterest.com/pin/create/button/?url=${u}${media}&description=${t}`} target="_blank" rel="noopener noreferrer" aria-label="Pin on Pinterest">
          <PinterestIcon />
        </a>
        <a href={`mailto:?Subject=${t}&body=${u}`} aria-label="Send via email">
          <MailIcon />
        </a>
        <button
          type="button"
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
          <LinkIcon />
        </button>
      </div>
    </div>
  );
}
