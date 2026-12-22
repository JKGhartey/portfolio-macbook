import type { Grouping, View } from "@/components/macos/finder"

// One Projects window's state. It lives in Desktop's window list (several windows can be open), so the window's
// toolbar and the menu bar drive the same state
type FinderData = {
  nav: { stack: string[]; index: number } // back/forward work like a browser: visited places and where we are in it
  selected: string | null
  view: View
  grouping: Grouping
  searching: boolean
  query: string
  findRequest: number // bumped by each Find (⌘F, Edit ▸ Find) so the field takes focus even when it's already showing
}

type FinderState = ReturnType<typeof finderState>

// Every window starts in icons, Case Studies included: Gallery shows a group (Renmo) as its first study only,
// so the others would be hidden. Gallery stays one click away in the toolbar (finder/case-overview.tsx)
function newFinder(placeId = "recents", find = false): FinderData {
  return {
    nav: { stack: [placeId], index: 0 },
    selected: null,
    view: "icons",
    grouping: "kind",
    searching: find,
    query: "",
    findRequest: find ? 1 : 0,
  }
}

// The window's state plus its actions. `update` applies a change to this window's data; `onVisit` hears every
// place the window goes to (the Dock's recent folders)
function finderState(
  data: FinderData,
  update: (change: (d: FinderData) => FinderData) => void,
  onVisit?: (placeId: string) => void
) {
  const { nav } = data
  const placeId = nav.stack[nav.index]
  const set = (patch: Partial<FinderData>) =>
    update((d) => ({ ...d, ...patch }))

  // `view` and `select` let opening a case-study folder land in Gallery with Read Me selected
  function go(id: string, opts: { view?: View; select?: string } = {}) {
    update((d) => ({
      ...d,
      view: opts.view ?? d.view,
      nav:
        id === d.nav.stack[d.nav.index]
          ? d.nav
          : {
              stack: [...d.nav.stack.slice(0, d.nav.index + 1), id],
              index: d.nav.index + 1,
            },
      selected: opts.select ?? null,
      query: "",
      searching: false,
    }))
    onVisit?.(id)
  }

  function step(delta: 1 | -1) {
    update((d) => ({
      ...d,
      nav: {
        ...d.nav,
        index: Math.min(
          Math.max(d.nav.index + delta, 0),
          d.nav.stack.length - 1
        ),
      },
      selected: null,
    }))
  }

  return {
    placeId,
    canBack: nav.index > 0,
    canForward: nav.index < nav.stack.length - 1,
    selected: data.selected,
    view: data.view,
    grouping: data.grouping,
    searching: data.searching,
    query: data.query,
    findRequest: data.findRequest,
    find: () =>
      update((d) => ({
        ...d,
        searching: true,
        findRequest: d.findRequest + 1,
      })),
    go,
    step,
    select: (selected: string | null) => set({ selected }),
    setView: (view: View) => set({ view }),
    setGrouping: (grouping: Grouping) => set({ grouping }),
    setSearching: (searching: boolean) => set({ searching }),
    setQuery: (query: string) => set({ query }),
  }
}

export { finderState, newFinder, type FinderData, type FinderState }
