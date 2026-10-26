import Image from "next/image"

import { cn } from "@/lib/utils"

import { FOLDER_ICON, type Entry } from "./entries"

// A project folder or a case-study file. Folder.png is a 144×188 Dock export (icon in the top square); the file icons
// are square; screenshots get Finder's white-framed thumbnail
function EntryIcon({ entry, size }: { entry: Entry; size: "icon" | "row" | "strip" }) {
  if (entry.thumb) {
    const box = { icon: "h-[50px] w-[72px] border-[3px]", row: "h-3 w-4 border", strip: "h-[38px] w-[54px] border-2" }[size]
    return (
      <span className={cn("relative shrink-0 border-white shadow-[0_1px_3px_rgb(0_0_0/0.3)]", box)}>
        <Image src={entry.icon} alt="" fill sizes="72px" className="object-cover object-top" />
      </span>
    )
  }
  return (
    <span className={cn("relative shrink-0", { icon: "size-16", row: "size-4", strip: "size-11" }[size])}>
      <Image
        src={entry.icon}
        alt=""
        fill
        sizes="64px"
        className={entry.icon === FOLDER_ICON ? "object-cover object-top" : "object-contain"}
      />
    </span>
  )
}

export { EntryIcon }
