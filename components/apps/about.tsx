import Image from "next/image"
import { MapPin } from "lucide-react"

import { OWNER } from "@/components/macos/about-panel"
import { PROFILE } from "@/lib/profile"

// The About app, in either shell: photo, name, bio and where to find me. The resume holds the work history
function About() {
  return (
    <div className="mx-auto max-w-[520px] px-6 pt-8 pb-10">
      <div className="flex flex-col items-center text-center">
        <Image
          src={PROFILE.avatar}
          alt=""
          width={96}
          height={96}
          className="size-24 rounded-full bg-neutral-100 object-cover shadow-[0_0_0_0.5px_rgb(0_0_0/0.15)] dark:bg-neutral-800"
        />
        <h2 className="mt-4 text-[1.5rem] font-bold tracking-[-0.01em]">{OWNER.name}</h2>
        <p className="text-[0.9375rem] text-neutral-500 dark:text-neutral-400">{OWNER.role}</p>
        <p className="mt-1 flex items-center gap-1 text-[0.8125rem] text-neutral-500 dark:text-neutral-400">
          <MapPin aria-hidden className="size-3.5" />
          {PROFILE.location}
        </p>
      </div>
      <div className="mt-6 space-y-3 text-[0.9375rem] leading-relaxed">
        {PROFILE.bio.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      <ul className="mt-6 flex flex-wrap justify-center gap-2">
        {[{ label: "Email", url: `mailto:${PROFILE.email}` }, ...PROFILE.links].map((l) => (
          <li key={l.label}>
            <a
              href={l.url}
              target={l.url.startsWith("http") ? "_blank" : undefined}
              rel="noreferrer"
              className="flex h-8 items-center rounded-full bg-black/[0.05] px-4 text-[0.8125rem] font-medium outline-none hover:bg-black/[0.08] focus-visible:ring-2 focus-visible:ring-tint dark:bg-white/[0.08] dark:hover:bg-white/[0.12]"
            >
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

export { About }
