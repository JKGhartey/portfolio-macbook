import {
  BookOpen,
  CodeXml,
  Compass,
  FileText,
  FolderOpen,
  Globe,
  Mail,
  MessageCircle,
  Music,
  Sparkles,
  SquareTerminal,
  StickyNote,
  Trash2,
  UserRound,
  type LucideIcon,
} from "lucide-react"

type App = {
  id: string
  title: string
  icon: LucideIcon
  gradient: string
  // Icon in public/icons (exact case: hosts are case-sensitive). Square art at the top of the file; the Dock insets and shadows it
  image?: string
  badge?: number
  // Sits after the Dock divider, like macOS documents and Trash; never shows a running dot
  trailing?: boolean
}

const apps: App[] = [
  { id: "about", title: "About", icon: UserRound, gradient: "from-sky-400 to-blue-600", image: "/icons/Contacts.png" },
  { id: "projects", title: "Projects", icon: FolderOpen, gradient: "from-cyan-300 to-sky-500", image: "/icons/Finder.png" },
  { id: "notes", title: "Notes", icon: StickyNote, gradient: "from-yellow-200 to-amber-400", image: "/icons/Notes.png" },
  { id: "notion", title: "Notion", icon: BookOpen, gradient: "from-neutral-100 to-neutral-300", image: "/icons/Notion.png" },
  { id: "contact", title: "Contact", icon: Mail, gradient: "from-blue-400 to-indigo-600", image: "/icons/Mail.png", badge: 1 },
  { id: "terminal", title: "Terminal", icon: SquareTerminal, gradient: "from-neutral-600 to-neutral-900", image: "/icons/Terminal.png" },
  { id: "cursor", title: "Cursor", icon: CodeXml, gradient: "from-neutral-700 to-neutral-950", image: "/icons/Cursor.png" },
  { id: "claude", title: "Claude", icon: Sparkles, gradient: "from-orange-400 to-orange-600", image: "/icons/Claude.png" },
  { id: "chatgpt", title: "ChatGPT", icon: MessageCircle, gradient: "from-neutral-100 to-neutral-300", image: "/icons/ChatGPT.png" },
  { id: "links", title: "Links", icon: Compass, gradient: "from-teal-300 to-blue-500", image: "/icons/Safari.png" },
  { id: "chrome", title: "Chrome", icon: Globe, gradient: "from-red-400 to-yellow-400", image: "/icons/Chrome.png" },
  { id: "dia", title: "Dia", icon: Globe, gradient: "from-amber-100 to-yellow-300", image: "/icons/Dia.png" },
  { id: "spotify", title: "Spotify", icon: Music, gradient: "from-green-500 to-green-700", image: "/icons/Spotify.png" },
  { id: "assistant", title: "Ask Me", icon: Sparkles, gradient: "from-fuchsia-400 to-indigo-600", image: "/icons/Siri.png" },
  { id: "resume", title: "Résumé", icon: FileText, gradient: "from-orange-300 to-orange-500", image: "/icons/Pages.png", trailing: true },
  { id: "trash", title: "Trash", icon: Trash2, gradient: "from-neutral-200 to-neutral-400", image: "/icons/Trash.png", trailing: true },
]

export { apps, type App }
