// Who the portfolio is about, for the About, Résumé and Contact apps. Copied from ~/Projects/portfolio-3
// (constants/social.ts, about.ts) and the CV; bio paragraphs are drafts for the owner to rewrite.
// Name and role live in OWNER (components/macos/about-panel.tsx)

const PROFILE = {
  email: "gharteyjerome@gmail.com",
  // Shown as written; links strip the spaces (tel:) or keep only the digits (wa.me). Empty leaves the row out
  phone: "+233 59 603 6149",
  whatsapp: "+233 20 521 2244",
  location: "Accra, Ghana",
  avatar: "/avatar/notion-face.png",
  resume: "/resume/Jerome_Ghartey_Senior_Frontend_Developer_CV.pdf",
  links: [
    { label: "LinkedIn", url: "https://linkedin.com/in/gharteyjerome" },
    { label: "GitHub", url: "https://github.com/JKGhartey" },
  ],
  // From the CV's Core Expertise, for Terminal's `skills`
  skills: {
    Frontend: "React, Next.js, TypeScript, JavaScript, HTML5, CSS3, Tailwind CSS, Shadcn UI, Material UI, Chakra UI, Framer Motion",
    "State, data & testing": "Redux Toolkit, Zustand, TanStack Query, REST, GraphQL, Zod, Jest, React Testing Library, Playwright",
    Leadership: "Component architecture, reusable UI patterns, accessible interfaces, code review, release coordination",
    "Integration & delivery": "Node.js, Express, FastAPI, PostgreSQL, MongoDB, Supabase, Prisma, OpenAI API, Vercel, Docker, GitHub Actions",
  },
  // From the CV, latest first, for Terminal's `experience`
  experience: [
    { role: "Tech Lead", company: "Renmo Homes", period: "Mar 2025 – now" },
    { role: "Frontend Developer", company: "PapermapAI", period: "Oct 2024 – now" },
    { role: "Frontend Engineer, Gen AI", company: "Katterodt LLC", period: "May 2023 – Mar 2025" },
  ],
  // draft: owner to rewrite. Start Here on the desktop and the tour's first stop.
  // todo(owner): how I got into frontend
  bio: [
    "I'm a senior frontend engineer in Accra. I'm the frontend Tech Lead at Renmo Homes, where I own the apps a pay-monthly fintech runs on, and I build the frontend at Papermap, an AI data platform for small teams.",
    "I'm particular about how things feel, not just how they look. This Mac is the proof: every window here can be grabbed mid-animation, and the Genie effect pours a window into the Dock. The notes explain how.",
    "I'm always learning, and lately that means AI. I use agents to test products the way a real customer would, playing every role in a flow and writing the user manual once it works.",
  ],
}

const mailto = (subject = "", body = "") =>
  `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`

// A vCard 3.0 for Contacts' "Add to Contacts": phones and Contacts apps import it as a new card.
// Name and role come in from OWNER; the location splits into the address's city and country
function vcard(name: string, role: string) {
  const [given, ...family] = name.split(" ")
  const [city, country] = PROFILE.location.split(", ")
  return [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${family.join(" ")};${given};;;`,
    `FN:${name}`,
    `TITLE:${role}`,
    `EMAIL;TYPE=INTERNET:${PROFILE.email}`,
    ...(PROFILE.phone ? [`TEL;TYPE=CELL:${PROFILE.phone}`] : []),
    // item1.X-ABLabel names the number "WhatsApp" in Apple's Contacts; other apps just keep it as a second number
    ...(PROFILE.whatsapp ? [`item1.TEL:${PROFILE.whatsapp}`, "item1.X-ABLabel:WhatsApp"] : []),
    ...PROFILE.links.map((l) => `URL:${l.url}`),
    `ADR;TYPE=WORK:;;;${city};;;${country}`,
    "END:VCARD",
  ].join("\r\n")
}

const whatsappLink = (number: string) => `https://wa.me/${number.replace(/\D/g, "")}`

export { mailto, PROFILE, vcard, whatsappLink }
