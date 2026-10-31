import * as React from "react"
import Image from "next/image"

import { WRITE_UPS } from "@/components/case-study/content"
import { entryOf } from "@/lib/case-studies"
import { parseMarkdown, type Block, type Inline } from "@/lib/markdown"

// Finder's thumbnail of a Pages document: the Read Me's real first page, laid out on US Letter paper (612×792pt) and
// scaled down to `height`. At icon size the text reads as grey texture, as on a Mac. Paper stays white in dark mode
const PAPER = { width: 612, height: 792 }

const plain = (inline: Inline[]) => inline.map((i) => i.text).join("")

// `imageSizes`: an image's on-screen width, so the gallery's large page doesn't get icon-sized, blurry images
function PageBlock({ block, imageSizes }: { block: Block; imageSizes: string }) {
  switch (block.type) {
    case "heading":
      return <h2 className="mt-5 mb-2 text-[17px] font-bold">{block.text}</h2>
    case "paragraph":
    case "quote":
      return <p className="mb-3">{plain(block.inline)}</p>
    case "list":
      return (
        <ul className="mb-3 list-disc pl-5">
          {block.items.map((item, i) => (
            <li key={i}>{plain(item)}</li>
          ))}
        </ul>
      )
    case "image":
      return (
        <span className="relative mb-3 block aspect-[16/10] w-full">
          <Image src={block.src} alt="" fill sizes={imageSizes} className="object-cover object-top" />
        </span>
      )
    case "code":
      return <pre className="mb-3 font-mono text-[9px] text-neutral-600">{block.text}</pre>
    default:
      return null
  }
}

function PageThumb({ slug, height }: { slug: string; height: number }) {
  const study = entryOf(slug)!
  const blocks = React.useMemo(() => parseMarkdown(WRITE_UPS[slug]).slice(0, 8), [slug])
  const scale = height / PAPER.height
  const imageSizes = `${Math.ceil((PAPER.width - 108) * scale)}px` // the paper's width inside its 54pt margins
  return (
    <span
      className="relative block shrink-0 overflow-hidden bg-white shadow-[0_0_0_0.5px_rgb(0_0_0/0.18),0_1px_3px_rgb(0_0_0/0.3)]"
      style={{ width: PAPER.width * scale, height }}
    >
      <span
        aria-hidden
        className="absolute top-0 left-0 block origin-top-left p-[54px] text-[11px] leading-[1.45] text-neutral-800"
        style={{ width: PAPER.width, height: PAPER.height, transform: `scale(${scale})` }}
      >
        <span className="mb-4 block text-[26px] leading-tight font-bold text-black">
          {"title" in study ? study.title : study.name}
        </span>
        {blocks.map((block, i) => (
          <PageBlock key={i} block={block} imageSizes={imageSizes} />
        ))}
      </span>
    </span>
  )
}

export { PageThumb }
