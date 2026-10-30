import type { Metadata } from "next"
import { Geist_Mono, Inter, Nunito_Sans } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { OWNER, PROFILE, SITE_URL } from "@/lib/profile"
import { cn } from "@/lib/utils";

const nunitoSansHeading = Nunito_Sans({subsets:['latin'],variable:'--font-heading'});

const inter = Inter({subsets:['latin'],variable:'--font-sans'})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

const description =
  "Senior frontend engineer in Accra, Tech Lead at Renmo Homes. This portfolio is a working Mac: open the case studies, notes and résumé from the desktop."

const title = `${OWNER.name}, ${OWNER.role}`

// The preview image is app/opengraph-image.png and the icons are app/icon.svg, apple-icon.png and favicon.ico,
// all resolved against the live domain. SITE_URL follows Vercel's production domain, so the canonical moves with it
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  applicationName: OWNER.name,
  authors: [{ name: OWNER.name, url: SITE_URL }],
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: OWNER.name, locale: "en_US", type: "website" },
  twitter: { card: "summary_large_image", title, description },
}

// Tells search engines who the site is about (schema.org Person), from the same profile the About app shows
const [city, country] = PROFILE.location.split(", ")
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: OWNER.name,
  jobTitle: OWNER.role,
  url: SITE_URL,
  image: `${SITE_URL}${PROFILE.avatar}`,
  address: { "@type": "PostalAddress", addressLocality: city, addressCountry: country },
  worksFor: { "@type": "Organization", name: PROFILE.experience[0].company },
  sameAs: PROFILE.links.map((l) => l.url),
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    // The desktop fills the screen and never scrolls, so a trackpad swipe mustn't rubber-band it either
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("antialiased", fontMono.variable, "font-sans", inter.variable, nunitoSansHeading.variable, "macos:overscroll-none")}
    >
      {/* Extensions (e.g. ColorZilla's cz-shortcut-listen) add attributes to body before hydration */}
      <body suppressHydrationWarning>
        <script
          type="application/ld+json"
          // Escape "<" so profile text can never close the script tag
          dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }}
        />
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  )
}
