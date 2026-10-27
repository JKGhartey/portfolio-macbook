import type { Metadata } from "next"
import { Geist, Geist_Mono, Inter, Nunito_Sans } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { SITE_URL } from "@/lib/profile"
import { cn } from "@/lib/utils";

const nunitoSansHeading = Nunito_Sans({subsets:['latin'],variable:'--font-heading'});

const inter = Inter({subsets:['latin'],variable:'--font-sans'})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

const description =
  "Senior frontend engineer in Accra, Tech Lead at Renmo Homes. This portfolio is a working Mac: open the case studies, notes and résumé from the desktop."

// The preview image is app/opengraph-image.png, resolved against the live domain
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Jerome Ghartey, Frontend Engineer",
  description,
  openGraph: { title: "Jerome Ghartey, Frontend Engineer", description, type: "website" },
  twitter: { card: "summary_large_image" },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("antialiased", fontMono.variable, "font-sans", inter.variable, nunitoSansHeading.variable)}
    >
      {/* Extensions (e.g. ColorZilla's cz-shortcut-listen) add attributes to body before hydration */}
      <body suppressHydrationWarning>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  )
}
