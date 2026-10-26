import Image from "next/image"

// Material Icon Theme's icons (public/icons/files, MIT), mapped the way the theme maps this repo's names. Anything
// unmapped gets the plain folder or file
const FOLDERS: Record<string, string> = {
  app: "app", apps: "app", api: "api", source: "src", components: "components", ios: "ios", macos: "macos",
  settings: "config", ui: "ui", content: "content", notes: "docs", lib: "lib", types: "typescript",
}
const NAMES: Record<string, string> = { "package.json": "nodejs", "tsconfig.json": "tsconfig", "next.config.ts": "next" }
const EXTENSIONS: [RegExp, string][] = [
  [/\.d\.ts$/, "typescript-def"], [/\.test\.mjs$/, "test-js"], [/\.tsx$/, "react_ts"], [/\.ts$/, "typescript"],
  [/\.mjs$/, "javascript"], [/\.css$/, "css"], [/\.md$/, "markdown"], [/\.json$/, "json"],
]

function Icon({ name, className = "" }: { name: string; className?: string }) {
  return <Image src={`/icons/files/${name}.svg`} alt="" width={16} height={16} className={`size-4 shrink-0 ${className}`} />
}

function FileIcon({ path }: { path: string }) {
  const name = path.split("/").pop() ?? ""
  return <Icon name={NAMES[name] ?? EXTENSIONS.find(([test]) => test.test(name))?.[1] ?? "file"} />
}

const folderIcon = (name: string) => (FOLDERS[name] ? `folder-${FOLDERS[name]}` : "folder")

// VS Code's own Source Control glyph (codicon `source-control`, also its `git-branch`; CC BY 4.0, Microsoft)
function SourceControl({ className = "size-[18px]" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" fill="currentColor" className={className}>
      <path d="M14.03 5.49Q14.03 4.48 13.28 3.73Q12.53 2.99 11.49 2.99Q10.45 2.99 9.73 3.73Q9.01 4.48 9.01 5.49Q9.01 6.4 9.55 7.07Q10.08 7.73 10.93 7.95Q10.77 8.37 10.4 8.69Q10.03 9.01 9.49 9.01H6.51Q5.65 9.01 5.01 9.49V4.96Q5.87 4.8 6.43 4.11Q6.99 3.41 6.99 2.51Q6.99 1.44 6.27 0.72Q5.55 0 4.51 0Q3.47 0 2.75 0.72Q2.03 1.44 2.03 2.51Q1.97 3.41 2.56 4.11Q3.15 4.8 4 4.96V11.04Q3.15 11.2 2.59 11.89Q2.03 12.59 2.03 13.49Q2.03 14.51 2.75 15.25Q3.47 16 4.51 16Q5.55 16 6.27 15.25Q6.99 14.51 6.99 13.49Q6.99 12.64 6.45 11.95Q5.92 11.25 5.07 11.09Q5.23 10.61 5.6 10.29Q5.97 9.97 6.51 9.97H9.49Q10.4 9.97 11.09 9.41Q11.79 8.85 11.95 7.95Q12.85 7.79 13.41 7.09Q13.97 6.4 13.97 5.49ZM2.99 2.51Q2.99 1.87 3.44 1.44Q3.89 1.01 4.51 1.01Q5.12 1.01 5.57 1.44Q6.03 1.87 6.03 2.51Q6.03 3.15 5.57 3.57Q5.12 4 4.51 4Q3.89 4 3.44 3.57Q2.99 3.15 2.99 2.51ZM6.03 13.49Q6.03 14.13 5.57 14.56Q5.12 14.99 4.51 14.99Q3.89 14.99 3.44 14.56Q2.99 14.13 2.99 13.49Q2.99 12.85 3.44 12.43Q3.89 12 4.51 12Q5.12 12 5.57 12.43Q6.03 12.85 6.03 13.49ZM11.52 6.99Q10.88 6.99 10.43 6.56Q9.97 6.13 10 5.49Q10.03 4.85 10.45 4.43Q10.88 4 11.49 4Q12.11 4 12.56 4.43Q13.01 4.85 13.01 5.49Q13.01 6.13 12.56 6.56Q12.11 6.99 11.52 6.99Z" />
    </svg>
  )
}

export { FileIcon, folderIcon, Icon, SourceControl }
