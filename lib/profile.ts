// Who the portfolio is about, for the About, Resume and Contact apps. Copied from ~/Projects/portfolio-3
// (constants/social.ts, about.ts) and the CV.

// Name and role, shown across the apps and in the site's metadata
const OWNER = { name: "Jerome Ghartey", role: "Senior Product Engineer" }

const PROFILE = {
  email: "gharteyjerome@gmail.com",
  // Shown as written; links strip the spaces (tel:) or keep only the digits (wa.me). Empty leaves the row out
  phone: "+233 59 603 6149",
  whatsapp: "+233 20 521 2244",
  location: "Accra, Ghana",
  // The one line under the name on the desktop's name card
  pitch: "I build fintech and AI products trusted by 2,000+ users.",
  avatar: "/avatar/notion-face.png",
  resume: "/resume/Jerome_Ghartey_Senior_Product_Engineer_CV.pdf",
  links: [
    { label: "LinkedIn", url: "https://linkedin.com/in/gharteyjerome" },
    { label: "GitHub", url: "https://github.com/JKGhartey" },
  ],
  // This site's own repo, linked from About This Mac
  source: "https://github.com/JKGhartey/portfolio-macbook",
  // From the CV's Core Skills, for Terminal's `skills`
  skills: {
    Frontend: "React, TypeScript, Next.js, JavaScript (ES6+), HTML5, CSS3, Tailwind CSS, Shadcn UI, Radix, responsive design",
    "Architecture & UX": "Component libraries and design systems, state management, workflow and form design, Figma-to-code, accessibility",
    "Integration & quality": "REST APIs, authentication (JWT, OAuth), Jest, React Testing Library, Playwright, Git, GitHub Actions CI/CD, code review",
  },
  // From LinkedIn, latest first, for Terminal's `experience`. The full history is content/resume/experience.md
  experience: [
    { role: "Technical Lead", company: "Renmo Homes", period: "Jul 2025 – now" },
    { role: "Full Stack Engineer", company: "Renmo Homes", period: "Mar 2025 – Jul 2025" },
    { role: "Frontend Engineer", company: "Papermap", period: "Jan 2025 – now" },
    { role: "Frontend Developer", company: "Symliq Developers", period: "Jan 2024 – Dec 2024" },
    { role: "Frontend Engineer, Gen AI", company: "Katterodt LLC", period: "May 2022 – Mar 2025" },
  ],
  // Start Here on the desktop and the tour's first stop. Terminal's whoami prints the first
  bio: [
    "I'm a senior product engineer in Accra, leaning frontend. At Renmo Homes I'm the frontend Tech Lead, so the apps a pay-monthly fintech runs on are mine to get right. Renmo is my full-time job. I also build the frontend at Papermap, an AI data platform for small teams, on contract, and on the side I co-founded BalliQ, a football trivia game for iOS and Android.",
    "It started with sci-fi films. I grew up on glowing screens and futuristic interfaces, and I wanted to build that kind of thing. I didn't expect it to start with a hex code. HTML got me in, but CSS hooked me: change one colour and the whole page feels different. Then JavaScript made things move, and that was it for me. I taught myself by cloning the apps I used every day, like YouTube, Netflix and Discord, until people started paying me to build real ones. Next I built my own UI library, then moved into backend and product, because I wanted to understand everything behind the screen and not just the screen itself.",
    "I care how things feel, not just how they look. This site is the proof: it's a Mac on a laptop and iOS on a phone or tablet, and in both you can catch any animation mid-flight and send it back. I built it from scratch: on a laptop, open Cursor in the Dock to read the source. The notes explain how it works.",
    "Lately I'm learning how to work with AI properly. I use agents to test products the way a real customer would: they play every role in a flow, tell me where it breaks, and write the user manual once it doesn't.",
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

// The live site, for metadata, robots.txt and the sitemap. Vercel sets the production domain at build time; localhost elsewhere
const SITE_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000"

export { mailto, OWNER, PROFILE, SITE_URL, vcard, whatsappLink }
