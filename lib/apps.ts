import {
  BookOpen,
  BookUser,
  CalendarDays,
  CodeXml,
  Compass,
  FileText,
  FolderOpen,
  Gem,
  Globe,
  ListChecks,
  Mail,
  MessageCircle,
  MessagesSquare,
  Music,
  PenTool,
  Send,
  Settings,
  Smartphone,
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
  // Always in the Dock, like macOS Finder and Trash: no Remove from Dock
  permanent?: boolean
  // A tool I use: listed in Finder's Applications, kept off the Dock, and never opened (it's there to be seen)
  tool?: true
  // Not kept in the Mac Dock: its icon shows (before the divider) only while it has a window, like a macOS app
  // opened from a file
  transient?: true
}

// Ask Me (components/apps/ask-me.tsx) and the "Ask" rows in Spotlight and iOS Search. Off hides them all; on, they need
// AI_GATEWAY_API_KEY set (app/api/ask), or every question ends in "email this question"
const ASK_ME_LIVE = true

// The Dock only holds apps that open something on this site; the tools I use (tool: true) sit in Finder's Applications
const apps: App[] = [
  { id: "about", title: "About", icon: UserRound, gradient: "from-sky-400 to-blue-600", image: "/icons/About.png" },
  { id: "contacts", title: "Contacts", icon: BookUser, gradient: "from-neutral-100 to-neutral-300", image: "/icons/Contacts.png" },
  { id: "projects", title: "Projects", icon: FolderOpen, gradient: "from-cyan-300 to-sky-500", image: "/icons/Finder.png", permanent: true },
  { id: "notes", title: "Notes", icon: StickyNote, gradient: "from-yellow-200 to-amber-400", image: "/icons/Notes.png" },
  { id: "reminders", title: "Reminders", icon: ListChecks, gradient: "from-neutral-50 to-neutral-200", image: "/icons/Reminders.png", tool: true },
  // Opens a month view for booking a call with me (components/apps/calendar.tsx)
  { id: "calendar", title: "Calendar", icon: CalendarDays, gradient: "from-neutral-50 to-neutral-200", image: "/icons/Calendar.png" },
  { id: "notion", title: "Notion", icon: BookOpen, gradient: "from-neutral-100 to-neutral-300", image: "/icons/Notion.png", tool: true },
  { id: "notion-calendar", title: "Notion Calendar", icon: CalendarDays, gradient: "from-neutral-50 to-neutral-200", image: "/icons/Notion Calendar.png", tool: true },
  { id: "obsidian", title: "Obsidian", icon: Gem, gradient: "from-violet-500 to-purple-800", image: "/icons/Obsidian.png", tool: true },
  { id: "contact", title: "Contact", icon: Mail, gradient: "from-blue-400 to-indigo-600", image: "/icons/Mail.png", badge: 1 },
  // The guided tour's banners arrive from Messages (components/macos/tour), so it stays in the Dock
  { id: "messages", title: "Messages", icon: MessageCircle, gradient: "from-green-400 to-green-600", image: "/icons/Messages.png" },
  { id: "iphone-mirroring", title: "iPhone Mirroring", icon: Smartphone, gradient: "from-neutral-200 to-neutral-400", image: "/icons/iPhone Mirroring.png" },
  { id: "terminal", title: "Terminal", icon: SquareTerminal, gradient: "from-neutral-600 to-neutral-900", image: "/icons/Terminal.png" },
  { id: "cursor", title: "Cursor", icon: CodeXml, gradient: "from-neutral-700 to-neutral-950", image: "/icons/Cursor.png" },
  { id: "figma", title: "Figma", icon: PenTool, gradient: "from-neutral-100 to-neutral-300", image: "/icons/Figma.png", tool: true },
  { id: "postman", title: "Postman", icon: Send, gradient: "from-orange-400 to-orange-600", image: "/icons/Postman.png", tool: true },
  { id: "claude", title: "Claude", icon: Sparkles, gradient: "from-orange-400 to-orange-600", image: "/icons/Claude.png", tool: true },
  { id: "chatgpt", title: "ChatGPT", icon: MessageCircle, gradient: "from-neutral-100 to-neutral-300", image: "/icons/ChatGPT.png", tool: true },
  { id: "links", title: "Links", icon: Compass, gradient: "from-teal-300 to-blue-500", image: "/icons/Safari.png" },
  { id: "chrome", title: "Chrome", icon: Globe, gradient: "from-red-400 to-yellow-400", image: "/icons/Chrome.png", tool: true },
  { id: "dia", title: "Dia", icon: Globe, gradient: "from-amber-100 to-yellow-300", image: "/icons/Dia.png", tool: true },
  { id: "aside", title: "Aside", icon: Globe, gradient: "from-neutral-100 to-neutral-300", image: "/icons/Aside.png", tool: true },
  { id: "spotify", title: "Spotify", icon: Music, gradient: "from-green-500 to-green-700", image: "/icons/Spotify.png", tool: true },
  { id: "discord", title: "Discord", icon: MessagesSquare, gradient: "from-indigo-400 to-indigo-600", image: "/icons/Discord.png", tool: true },
  ...(ASK_ME_LIVE ? [{ id: "assistant", title: "Ask Me", icon: Sparkles, gradient: "from-fuchsia-400 to-indigo-600", image: "/icons/Siri.png" }] : []),
  { id: "settings", title: "System Settings", icon: Settings, gradient: "from-neutral-400 to-neutral-600", image: "/icons/Settings.png" },
  // Case studies' Read Mes open in Pages; on its own it opens the best work's
  { id: "pages", title: "Pages", icon: FileText, gradient: "from-orange-300 to-orange-500", image: "/icons/Pages.png" },
  // Opens files: Resume.pdf and the screenshots on the Mac, every case-study file on iPad. In the Dock only while open
  { id: "preview", title: "Preview", icon: FileText, gradient: "from-sky-300 to-blue-500", image: "/icons/Preview.png", transient: true },
  // Resume.pdf: a shortcut that opens it in Preview, so on the Mac its window (and Dock icon) is Preview's
  { id: "resume", title: "Resume", icon: FileText, gradient: "from-sky-300 to-blue-500", image: "/icons/Preview.png", transient: true },
  { id: "trash", title: "Trash", icon: Trash2, gradient: "from-neutral-200 to-neutral-400", image: "/icons/TrashFull.png", trailing: true, permanent: true },
]

const appById = (id: string) => apps.find((app) => app.id === id)

// Finder's Applications: the tools I work with every day. Cursor is the one that opens (on this site's own source)
const TOOLS = apps.filter((app) => app.tool || app.id === "cursor").sort((a, b) => a.title.localeCompare(b.title))

const openLink = (url: string) => window.open(url, "_blank", "noopener")

export { appById, apps, ASK_ME_LIVE, openLink, TOOLS, type App }
