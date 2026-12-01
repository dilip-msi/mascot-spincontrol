import { singleton } from "@keystatic/core";
import { sections } from "../blocks";
import { seo } from "../fields";

export const homepage = singleton({
  label: "Homepage",
  path: "content/singletons/homepage",
  format: { data: "yaml" },
  schema: { sections, seo },
});
