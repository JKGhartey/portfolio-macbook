import { readdir, readFile } from "node:fs/promises"
import path from "node:path"

// This site's own source, for the Cursor app. Read once at build time (force-static), so the deployed function
// never touches the filesystem. Only these folders and files: never .env, never node_modules
export const dynamic = "force-static"

const DIRS = ["app", "components", "lib", "content", "types"]
const FILES = ["DESIGN.md", "package.json", "next.config.ts", "tsconfig.json"]
const SOURCE = /\.(tsx?|mjs|css|md|json)$/

export async function GET() {
  // turbopackIgnore: the route only runs at build time, so file tracing needn't pull the whole project into it
  const root = process.cwd()
  const found = await Promise.all(
    DIRS.map(async (dir) =>
      (await readdir(path.join(/*turbopackIgnore: true*/ root, dir), { recursive: true }))
        .filter((file) => SOURCE.test(file))
        .map((file) => path.join(/*turbopackIgnore: true*/ dir, file))
    )
  )
  const paths = [...found.flat(), ...FILES].sort()
  const files = await Promise.all(
    paths.map(async (p) => ({ path: p.split(path.sep).join("/"), text: await readFile(path.join(/*turbopackIgnore: true*/ root, p), "utf8") }))
  )
  return Response.json(files)
}
