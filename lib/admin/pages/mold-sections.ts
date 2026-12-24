import { PLACEHOLDERS } from "../fields";
import type { SectionDef } from "../sections";
import { fieldsOf } from "./from-content";
import content from "@/content/pages/mold-sections.json";

// /services/mold-removal (components/services/MoldPage.tsx).
export const MOLD_SECTIONS: SectionDef = {
  id: "mold-sections",
  label: "Mold page",
  file: "content/pages/mold-sections.json",
  description:
    "The mold page (/services/mold-removal), top to bottom. The three “story” steps are told by the scroll — keep exactly three. " +
    "The numbered steps and the questions are Mold Remediation's own, in Services. " +
    "Only write what we really do; no health promises, no counts, no figures we can't back. The wall at the top is a drawing and the page says so. " +
    PLACEHOLDERS,
  kind: "single",
  schema: fieldsOf(content as unknown as Record<string, unknown>),
};
