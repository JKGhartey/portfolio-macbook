// What Projects does with the case studies, side projects and groups in case-studies-data.ts: their folders, files
// and the windows those open
import { CASE_STUDIES, GROUPS, SIDE_PROJECTS, type CaseStudy, type Group, type SideProject, type Site, type Slug, type TeamMember } from "./case-studies-data.ts"

type DocKind = "readme" | "team" | "images" | "web"
// image: index into screenshots; member: index into team (the person highlighted); tabs: a browser window's open
// sites, `slug` being the front tab. A web doc's slug may be a side project's
type Doc = { kind: DocKind; slug: string; image?: number; member?: number; tabs?: string[] }
type Sub = "screenshots" | "team"
// A file opens `doc` in a window; a subfolder opens `folder` (a Projects place id) in place
type CaseFile =
  | { name: string; kind: "readme" | "image" | "contact" | "web"; doc: Doc; thumb?: string }
  | { name: string; kind: "folder"; folder: string }


const caseStudy = (slug: string) => CASE_STUDIES.find((s) => s.slug === slug)
// The case study or side project a Read Me or screenshot belongs to
const entryOf = (slug: string): CaseStudy | SideProject | undefined => caseStudy(slug) ?? SIDE_PROJECTS.find((p) => p.slug === slug)
const groupOf = (slug: string) => GROUPS.find((g) => g.studies.includes(slug as Slug))
// What a project folder holds: a group, a case study or a side project
const folderProject = (slug: string): Group | CaseStudy | SideProject | undefined =>
  GROUPS.find((g) => g.slug === slug) ?? caseStudy(slug) ?? SIDE_PROJECTS.find((p) => p.slug === slug)
// The project behind a web doc, which only projects with a site have
function project(slug: string) {
  const p = caseStudy(slug) ?? SIDE_PROJECTS.find((p) => p.slug === slug)
  return p?.site && { name: p.name, site: p.site }
}

// The Case Studies list: a group stands where its first study would
const CASE_FOLDERS = CASE_STUDIES.flatMap((s): (Group | CaseStudy)[] => {
  const group = groupOf(s.slug)
  return !group ? [s] : group.studies[0] === s.slug ? [group] : []
})

const SUBS: Record<Sub, string> = { screenshots: "Screenshots", team: "Team" }

// Project folders and case studies' subfolders are Projects places ("case:papermap", "case:papermap/team",
// "side:revita"), so the window's back/forward stack covers them
const folderId = (slug: string, sub?: Sub) =>
  `${SIDE_PROJECTS.some((p) => p.slug === slug) ? "side" : "case"}:${slug}${sub ? `/${sub}` : ""}`

function folderOf(placeId: string): { slug: string; sub: Sub | null } | null {
  const [, kind, name, sub] = placeId.match(/^(case|side):([^/]+)(?:\/(.+))?$/) ?? []
  const found = kind === "case" ? (GROUPS.find((g) => g.slug === name) ?? caseStudy(name)) : SIDE_PROJECTS.find((p) => p.slug === name)
  // Screenshots only where there are some; Team only for case studies
  const hasSub = sub === "screenshots" ? !!found && "screenshots" in found && !!found.screenshots?.length : sub === "team" && !!found && "team" in found
  if (!found || (sub !== undefined && !hasSub)) {
    return null
  }
  return { slug: found.slug, sub: (sub as Sub | undefined) ?? null }
}

const slugOf = (placeId: string) => folderOf(placeId)?.slug ?? null

function folderLabel(placeId: string) {
  const folder = folderOf(placeId)
  return folder && (folder.sub ? SUBS[folder.sub] : folderProject(folder.slug)!.name)
}

function filesOf(study: Group | CaseStudy | SideProject, sub: Sub | null = null): CaseFile[] {
  const { slug } = study
  if ("studies" in study) {
    return study.studies.map((s) => ({ name: caseStudy(s)!.name, kind: "folder", folder: folderId(s) }))
  }
  const link: CaseFile[] = study.site ? [{ name: study.site.label, kind: "web", doc: { kind: "web", slug } }] : []
  const isCase = "team" in study
  if (sub === "screenshots") {
    return (study.screenshots ?? []).map((s, image) => ({
      name: s.file,
      kind: "image",
      thumb: s.src,
      doc: { kind: "images", slug, image },
    }))
  }
  if (sub === "team") {
    return !isCase ? [] : study.team.map((m, member) => ({ name: m.name, kind: "contact", doc: { kind: "team", slug, member } }))
  }
  return [
    ...(isCase || study.readme ? [{ name: "Read Me", kind: "readme", doc: { kind: "readme", slug } } as const] : []),
    ...(study.screenshots?.length ? [{ name: SUBS.screenshots, kind: "folder", folder: folderId(slug, "screenshots") } as const] : []),
    ...(isCase ? [{ name: SUBS.team, kind: "folder", folder: folderId(slug, "team") } as const] : []),
    ...link,
  ]
}

// One window per key: opening a file whose window is open brings it forward. A study's screenshots share one viewer
// and its people one Team window, so `image` and `member` aren't part of it. Every site shares one browser window,
// as tabs
const docKey = (doc: Doc) => (doc.kind === "web" ? "web" : `${doc.kind}:${doc.slug}`)

function docTitle(doc: Doc) {
  if (doc.kind === "web") {
    return project(doc.slug)?.site.label ?? "Start Page" // the Start Page is the one tab without a project
  }
  const study = entryOf(doc.slug)!
  switch (doc.kind) {
    case "readme":
      return `${study.name} — Read Me`
    case "team":
      return `${study.name} — Team`
    case "images":
      return study.screenshots![doc.image ?? 0].file
  }
}

const stepImage = (index: number, delta: 1 | -1, count: number) =>
  Math.min(Math.max(index + delta, 0), count - 1)

export {
  CASE_FOLDERS,
  CASE_STUDIES,
  caseStudy,
  docKey,
  docTitle,
  entryOf,
  filesOf,
  folderId,
  folderLabel,
  folderOf,
  folderProject,
  groupOf,
  project,
  SIDE_PROJECTS,
  slugOf,
  stepImage,
  type CaseFile,
  type CaseStudy,
  type Doc,
  type DocKind,
  type Group,
  type SideProject,
  type Site,
  type Slug,
  type Sub,
  type TeamMember,
}
