// The site's own source as the Cursor app's explorer shows it (components/apps/cursor): files from app/api/source,
// nested into folders by path
type SourceFile = { path: string; text: string }
type SourceFolder = { name: string; folders: SourceFolder[]; files: SourceFile[] }

// Folders and files keep the order the files arrive in (the route sorts them by path)
function sourceTree(files: SourceFile[]): SourceFolder {
  const root: SourceFolder = { name: "", folders: [], files: [] }
  for (const file of files) {
    const parts = file.path.split("/")
    let folder = root
    for (const name of parts.slice(0, -1)) {
      let next = folder.folders.find((f) => f.name === name)
      if (!next) {
        next = { name, folders: [], files: [] }
        folder.folders.push(next)
      }
      folder = next
    }
    folder.files.push(file)
  }
  return root
}

// Just enough colour to read TypeScript: comments, strings, keywords, numbers, calls, capitalised names. One line at
// a time, so a template string spanning lines loses its colour after the first. Trade-off: swap for Shiki if the
// viewer ever needs real grammar
const TOKEN =
  /(\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(import|export|from|const|let|function|return|if|else|for|of|in|type|async|await|new|switch|case|default|true|false|null|undefined|while|break|typeof|as|satisfies)\b|\b(\d+(?:\.\d+)?)\b|([A-Za-z_$][\w$]*(?=\())|\b([A-Z][\w$]*)\b/g
const KINDS = ["comment", "string", "keyword", "number", "call", "name"] as const
type TokenKind = (typeof KINDS)[number]

// A line cut into runs: plain text (`kind` null) and coloured tokens, which join back into the line
function tokens(line: string): { text: string; kind: TokenKind | null }[] {
  const out: { text: string; kind: TokenKind | null }[] = []
  let last = 0
  for (const m of line.matchAll(TOKEN)) {
    if (m.index > last) {
      out.push({ text: line.slice(last, m.index), kind: null })
    }
    out.push({ text: m[0], kind: KINDS[m.slice(1).findIndex((group) => group !== undefined)] })
    last = m.index + m[0].length
  }
  if (last < line.length) {
    out.push({ text: line.slice(last), kind: null })
  }
  return out
}

export { sourceTree, tokens, type SourceFile, type SourceFolder, type TokenKind }
