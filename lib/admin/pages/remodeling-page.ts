import { PLACEHOLDERS } from "../fields";
import type { SectionDef } from "../sections";
import { fieldsOf } from "./from-content";
import content from "@/content/pages/remodeling-page.json";

// /services/remodeling (components/services/RemodelingPage.tsx).
export const REMODELING_PAGE: SectionDef = {
  id: "remodeling-page",
  label: "Remodeling page",
  file: "content/pages/remodeling-page.json",
  description:
    "The remodeling page (/services/remodeling), top to bottom. The three “story” steps are told by the scroll — keep exactly three. " +
    "The rooms are the Photo gallery; the numbered steps and the questions are Remodeling's own, in Services. " +
    "No prices, project counts or client names we can't back. " +
    PLACEHOLDERS,
  kind: "single",
  schema: fieldsOf(content as unknown as Record<string, unknown>),
};
