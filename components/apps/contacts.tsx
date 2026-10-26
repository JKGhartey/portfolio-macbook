import Image from "next/image"
import { UserPlus } from "lucide-react"

import { OWNER } from "@/components/macos/about-panel"
import { PROFILE, vcard, whatsappLink } from "@/lib/profile"

// The Contacts app, in either shell: my card, macOS Contacts style. Each value is a link that does its job
// (call, mail, open the profile); Add to Contacts downloads the card as a .vcf, which phones import directly
function Contacts() {
  const rows = [
    PROFILE.phone && { label: "Mobile", value: PROFILE.phone, href: `tel:${PROFILE.phone.replaceAll(" ", "")}` },
    PROFILE.whatsapp && { label: "WhatsApp", value: PROFILE.whatsapp, href: whatsappLink(PROFILE.whatsapp) },
    { label: "Email", value: PROFILE.email, href: `mailto:${PROFILE.email}` },
    ...PROFILE.links.map((l) => ({ label: l.label, value: l.url.replace("https://", ""), href: l.url })),
    { label: "Location", value: PROFILE.location },
  ].filter((r) => !!r)

  return (
    <div className="mx-auto max-w-[460px] px-6 pt-8 pb-10">
      <div className="flex flex-col items-center text-center">
        <Image
          src={PROFILE.avatar}
          alt=""
          width={88}
          height={88}
          className="size-22 rounded-full bg-neutral-100 object-cover shadow-[0_0_0_0.5px_rgb(0_0_0/0.15)] dark:bg-neutral-800"
        />
        <h2 className="mt-3 text-[1.375rem] font-bold">{OWNER.name}</h2>
        <p className="text-[0.875rem] text-neutral-500 dark:text-neutral-400">{OWNER.role}</p>
      </div>
      <dl className="mt-6 divide-y divide-black/[0.07] rounded-xl bg-black/[0.03] px-4 text-[0.875rem] dark:divide-white/10 dark:bg-white/[0.05]">
        {rows.map((r) => (
          <div key={r.label} className="flex min-h-11 items-center gap-4 py-2">
            <dt className="w-20 shrink-0 text-right text-[0.75rem] text-neutral-500 dark:text-neutral-400">{r.label}</dt>
            <dd className="min-w-0 truncate">
              {"href" in r && r.href ? (
                <a
                  href={r.href}
                  target={r.href.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                  className="text-tint outline-none hover:underline focus-visible:ring-2 focus-visible:ring-tint"
                >
                  {r.value}
                </a>
              ) : (
                r.value
              )}
            </dd>
          </div>
        ))}
      </dl>
      <a
        href={`data:text/vcard;charset=utf-8,${encodeURIComponent(vcard(OWNER.name, OWNER.role))}`}
        download={`${OWNER.name}.vcf`}
        className="mx-auto mt-6 flex h-9 w-fit items-center gap-1.5 rounded-full bg-tint px-4 text-[0.875rem] font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-tint focus-visible:ring-offset-2"
      >
        <UserPlus aria-hidden className="size-4" />
        Add to Contacts
      </a>
    </div>
  )
}

export { Contacts }
