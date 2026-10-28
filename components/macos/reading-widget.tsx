import Image from "next/image"
import { BookOpen } from "lucide-react"

import { getBook } from "@/lib/reading"

// The macOS small widget: half the Spotify card's width, so two sit side by side in the 364px column
const smallWidget =
  "relative isolate flex h-[170px] w-[calc(50%-8px)] shrink-0 overflow-hidden rounded-[22px] p-3.5 text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.15),0_10px_30px_rgb(0_0_0/0.25)] outline-none select-none focus-visible:ring-2 focus-visible:ring-white/70"

// Small widget: the book being read, its cover over a blurred copy like the Spotify card
async function ReadingWidget() {
  const book = await getBook()

  const body = (
    <>
      {book.cover && (
        <Image
          src={book.cover}
          alt=""
          fill
          sizes="174px"
          className="-z-10 scale-125 object-cover blur-2xl brightness-[0.45] saturate-150"
        />
      )}
      <span className="flex items-start justify-between">
        <span className="relative h-24 w-16 overflow-hidden rounded-[4px] bg-white/10 shadow-[0_4px_14px_rgb(0_0_0/0.45)]">
          {book.cover ? (
            <Image src={book.cover} alt={`${book.title} cover`} fill sizes="64px" className="object-cover" />
          ) : (
            <BookOpen aria-hidden className="absolute inset-0 m-auto size-7 text-white/40" strokeWidth={1.5} />
          )}
        </span>
        <span className="text-[0.6875rem] font-semibold tracking-wide text-white/60 uppercase">Reading</span>
      </span>
      <span className="min-w-0">
        <span className="line-clamp-2 text-sm leading-tight font-semibold">{book.title}</span>
        <span className="mt-0.5 block truncate text-xs text-white/65">{book.author}</span>
      </span>
    </>
  )

  const className = `${smallWidget} flex-col justify-between bg-[#181818]`
  const label = `Reading: ${book.title} by ${book.author}`

  return book.url ? (
    <a href={book.url} target="_blank" rel="noreferrer" aria-label={`${label}. Open in Apple Books`} className={className}>
      {body}
    </a>
  ) : (
    <section aria-label={label} className={className}>
      {body}
    </section>
  )
}

export { ReadingWidget, smallWidget }
