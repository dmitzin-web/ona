import { PLACEHOLDERS } from "../fields";
import { fieldsOf } from "./from-content";
import type { SectionDef } from "../sections";
import content from "@/content/pages/new.json";

// The homepage (app/page.tsx).
export const NEW_HOME: SectionDef = {
  id: "new",
  label: "Homepage",
  file: "content/pages/new.json",
  description: `The homepage (onarestore.com): the rainy window (headline, then the three steps the scroll tells — keep exactly three), what to do before we arrive, the two big doors (mold and remodeling), our rooms, insurance, the towns, questions (also sent to Google as FAQ data) and the closing line. Only write what is true and can be shown — no response times, counts or reviews we don't have. ${PLACEHOLDERS}`,
  kind: "single",
  schema: fieldsOf(content as unknown as Record<string, unknown>),
};
