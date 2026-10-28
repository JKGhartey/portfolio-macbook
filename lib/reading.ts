// The book Jerome is reading now. Apple Books shares nothing, so this is set by hand: when he starts a new book,
// change these two lines. The cover and store link come from Apple's own catalogue.
// draft: owner to replace (placeholder book)
const reading = { title: "The Design of Everyday Things", author: "Don Norman" }

type Book = typeof reading & { cover: string | null; url: string | null }

type Search = { results: { artworkUrl100: string; trackViewUrl: string }[] }

function fromSearch(search: Search) {
  const match = search.results[0]
  return {
    // Apple serves any size from the same path; 400px covers the 64px cover at 2x and the blurred backdrop
    cover: match?.artworkUrl100.replace(/100x100bb/, "400x400bb") ?? null,
    url: match?.trackViewUrl.split("?")[0] ?? null,
  }
}

// Never fails: without a match the widget shows a book icon and doesn't link anywhere
async function getBook(): Promise<Book> {
  const url = new URL("https://itunes.apple.com/search")
  url.search = new URLSearchParams({
    term: `${reading.title} ${reading.author}`,
    media: "ebook",
    entity: "ebook",
    limit: "1",
  }).toString()
  try {
    // The book only changes on a redeploy, so a day's cache never shows the wrong cover for long
    const res = await fetch(url, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(3000) })
    return { ...reading, ...(res.ok ? fromSearch((await res.json()) as Search) : { cover: null, url: null }) }
  } catch {
    return { ...reading, cover: null, url: null }
  }
}

export { fromSearch, getBook }
export type { Book }
