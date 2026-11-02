import balliq from "@/content/case-studies/balliq.md"
import papermap from "@/content/case-studies/papermap.md"
import renmoClient from "@/content/case-studies/renmo-client.md"
import renmoFlow from "@/content/case-studies/renmo-flow.md"
import renmoSuperAdmin from "@/content/case-studies/renmo-super-admin.md"
import avirisUi from "@/content/projects/aviris-ui.md"
import beyondh1b from "@/content/projects/beyondh1b.md"
import circles from "@/content/projects/circles.md"
import quube from "@/content/projects/quube.md"
import type { Slug } from "@/lib/case-studies"

// Each case study's full write-up, as Markdown text (next.config.ts loads .md as strings)
const CASE_WRITE_UPS: Record<Slug, string> = {
  papermap,
  "renmo-flow": renmoFlow,
  "renmo-client": renmoClient,
  "renmo-super-admin": renmoSuperAdmin,
  balliq,
}

// Side projects' Read Mes: shorter, and only for the projects marked `readme` in lib/case-studies.ts
const PROJECT_WRITE_UPS: Record<string, string> = {
  "aviris-ui": avirisUi,
  beyondh1b,
  circles,
  quube,
}

const WRITE_UPS: Record<string, string> = { ...CASE_WRITE_UPS, ...PROJECT_WRITE_UPS }

export { WRITE_UPS }
