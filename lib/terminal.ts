// The Terminal app's commands. Pure: the component passes in who I am and what I've built, so this runs under node --test

type Me = {
  name: string
  role: string
  location: string
  bio: string
  email: string
  links: { label: string; url: string }[]
  skills: Record<string, string>
  experience: { role: string; company: string; period: string }[]
  projects: { name: string; title: string; url?: string }[]
}

const HELP: [string, string][] = [
  ["whoami", "who I am"],
  ["skills", "what I work with"],
  ["experience", "where I've worked"],
  ["projects", "what I've built (open them in Projects)"],
  ["contact", "how to reach me"],
  ["clear", "clear the screen"],
]

const pad = (rows: [string, string][]) => {
  const width = Math.max(...rows.map(([a]) => a.length)) + 2
  return rows.map(([a, b]) => a.padEnd(width) + b)
}

// One line typed at the prompt → what it prints, or "clear"
function run(line: string, me: Me): string[] | "clear" {
  const [command = "", ...args] = line.trim().split(/\s+/)
  switch (command.toLowerCase()) {
    case "":
      return []
    case "help":
      return pad(HELP)
    case "whoami":
      return [`${me.name} · ${me.role}, ${me.location}`, "", me.bio]
    case "skills":
      return pad(Object.entries(me.skills))
    case "experience":
      return pad(me.experience.map((e) => [e.period, `${e.role}, ${e.company}`]))
    case "projects":
      return me.projects.flatMap((p) => [p.name, `  ${p.title}`, ...(p.url ? [`  ${p.url}`] : [])])
    case "contact":
      return pad([["email", me.email], ...me.links.map((l): [string, string] => [l.label.toLowerCase(), l.url])])
    case "clear":
      return "clear"
    case "echo":
      return [args.join(" ")]
    case "sudo":
      return ["Nice try. This incident will be reported."]
    default:
      return [`zsh: command not found: ${command}`, "Type `help` to see what's here."]
  }
}

export { run, type Me }
