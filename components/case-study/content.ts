import balliq from "@/content/case-studies/balliq.md"
import beyondh1b from "@/content/case-studies/beyondh1b.md"
import papermap from "@/content/case-studies/papermap.md"
import renmoClient from "@/content/case-studies/renmo-client.md"
import renmoFlow from "@/content/case-studies/renmo-flow.md"
import renmoSuperAdmin from "@/content/case-studies/renmo-super-admin.md"
import type { Slug } from "@/lib/case-studies"

// Each case study's full write-up, as Markdown text (next.config.ts loads .md as strings)
const WRITE_UPS: Record<Slug, string> = {
  papermap,
  "renmo-flow": renmoFlow,
  "renmo-client": renmoClient,
  "renmo-super-admin": renmoSuperAdmin,
  beyondh1b,
  balliq,
}

export { WRITE_UPS }
