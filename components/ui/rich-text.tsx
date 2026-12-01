import Markdoc, { type RenderableTreeNodes } from "@markdoc/markdoc";
import React from "react";

/** Renders a Markdoc render tree produced by lib/content.ts. */
export function RichText({ content, className }: { content: unknown; className?: string }) {
  if (!content) return null;
  return (
    <div className={className ?? "rich-text"}>
      {Markdoc.renderers.react(content as RenderableTreeNodes, React)}
    </div>
  );
}
