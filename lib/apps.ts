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
  // Opens this link instead of a window (openLink)
  url?: string
}

// Ask Me (components/apps/ask-me.tsx) and the "Ask" rows in Spotlight and iOS Search stay out of sight until
// app/api/ask answers with a model: until then every question would end in "isn't connected yet"
const ASK_ME_LIVE = false

// Apps I use: their icons open the app's own site in a new tab, so visitors can check them out
const apps: App[] = [
  { id: "about", title: "About", icon: UserRound, gradient: "from-sky-400 to-blue-600", image: "/icons/About.png" },
  { id: "contacts", title: "Contacts", icon: BookUser, gradient: "from-neutral-100 to-neutral-300", image: "/icons/Contacts.png" },
  { id: "projects", title: "Projects", icon: FolderOpen, gradient: "from-cyan-300 to-sky-500", image: "/icons/Finder.png", permanent: true },
  { id: "notes", title: "Notes", icon: StickyNote, gradient: "from-yellow-200 to-amber-400", image: "/icons/Notes.png" },
  { id: "reminders", title: "Reminders", icon: ListChecks, gradient: "from-neutral-50 to-neutral-200", image: "/icons/Reminders.png", url: "https://apps.apple.com/app/reminders/id1108187841" },
  // Opens a month view for booking a call with me (components/apps/calendar.tsx)
  { id: "calendar", title: "Calendar", icon: CalendarDays, gradient: "from-neutral-50 to-neutral-200", image: "/icons/Calendar.png" },
  { id: "notion", title: "Notion", icon: BookOpen, gradient: "from-neutral-100 to-neutral-300", image: "/icons/Notion.png", url: "https://www.notion.com" },
  { id: "notion-calendar", title: "Notion Calendar", icon: CalendarDays, gradient: "from-neutral-50 to-neutral-200", image: "/icons/Notion Calendar.png", url: "https://www.notion.com/product/calendar" },
  { id: "obsidian", title: "Obsidian", icon: Gem, gradient: "from-violet-500 to-purple-800", image: "/icons/Obsidian.png", url: "https://obsidian.md" },
  { id: "contact", title: "Contact", icon: Mail, gradient: "from-blue-400 to-indigo-600", image: "/icons/Mail.png", badge: 1 },
  // The guided tour's banners arrive from Messages (components/macos/tour), so it stays in the Dock
  { id: "messages", title: "Messages", icon: MessageCircle, gradient: "from-green-400 to-green-600", image: "/icons/Messages.png" },
  { id: "iphone-mirroring", title: "iPhone Mirroring", icon: Smartphone, gradient: "from-neutral-200 to-neutral-400", image: "/icons/iPhone Mirroring.png" },
  { id: "terminal", title: "Terminal", icon: SquareTerminal, gradient: "from-neutral-600 to-neutral-900", image: "/icons/Terminal.png" },
  { id: "cursor", title: "Cursor", icon: CodeXml, gradient: "from-neutral-700 to-neutral-950", image: "/icons/Cursor.png" },
  { id: "figma", title: "Figma", icon: PenTool, gradient: "from-neutral-100 to-neutral-300", image: "/icons/Figma.png", url: "https://www.figma.com" },
  { id: "postman", title: "Postman", icon: Send, gradient: "from-orange-400 to-orange-600", image: "/icons/Postman.png", url: "https://www.postman.com" },
  { id: "claude", title: "Claude", icon: Sparkles, gradient: "from-orange-400 to-orange-600", image: "/icons/Claude.png", url: "https://claude.ai" },
  { id: "chatgpt", title: "ChatGPT", icon: MessageCircle, gradient: "from-neutral-100 to-neutral-300", image: "/icons/ChatGPT.png", url: "https://chatgpt.com" },
  { id: "links", title: "Links", icon: Compass, gradient: "from-teal-300 to-blue-500", image: "/icons/Safari.png" },
  { id: "chrome", title: "Chrome", icon: Globe, gradient: "from-red-400 to-yellow-400", image: "/icons/Chrome.png", url: "https://www.google.com/chrome/" },
  { id: "dia", title: "Dia", icon: Globe, gradient: "from-amber-100 to-yellow-300", image: "/icons/Dia.png", url: "https://www.diabrowser.com" },
  { id: "aside", title: "Aside", icon: Globe, gradient: "from-neutral-100 to-neutral-300", image: "/icons/Aside.png", url: "https://aside.com" },
  { id: "spotify", title: "Spotify", icon: Music, gradient: "from-green-500 to-green-700", image: "/icons/Spotify.png", url: "https://open.spotify.com" },
  { id: "discord", title: "Discord", icon: MessagesSquare, gradient: "from-indigo-400 to-indigo-600", image: "/icons/Discord.png", url: "https://discord.com" },
  ...(ASK_ME_LIVE ? [{ id: "assistant", title: "Ask Me", icon: Sparkles, gradient: "from-fuchsia-400 to-indigo-600", image: "/icons/Siri.png" }] : []),
  { id: "settings", title: "System Settings", icon: Settings, gradient: "from-neutral-400 to-neutral-600", image: "/icons/Settings.png" },
  { id: "resume", title: "Resume", icon: FileText, gradient: "from-orange-300 to-orange-500", image: "/icons/Pages.png", trailing: true },
  { id: "trash", title: "Trash", icon: Trash2, gradient: "from-neutral-200 to-neutral-400", image: "/icons/TrashFull.png", trailing: true, permanent: true },
]

const appById = (id: string) => apps.find((app) => app.id === id)

const openLink = (url: string) => window.open(url, "_blank", "noopener")

export { appById, apps, ASK_ME_LIVE, openLink, type App }
