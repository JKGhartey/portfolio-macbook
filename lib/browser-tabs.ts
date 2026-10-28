// The Links window's tabs: one per site, plus Safari's Start Page, which leads to the sites and their stories
// (components/case-study/start-page.tsx). Shaped like a case-study Doc of kind "web", so it opens in the one browser window

type Tabs = { slug: string; tabs?: string[] }

// The Start Page's tab. No project has this slug, so it never clashes with a site
const START_PAGE = "start"

// The browser window after opening a site: a new tab at the end, or its existing tab brought to the front
const openTab = (browser: Tabs | undefined, slug: string) => {
  const tabs = browser?.tabs ?? []
  return { kind: "web" as const, slug, tabs: tabs.includes(slug) ? tabs : [...tabs, slug] }
}

// After closing a tab: the front tab stays, unless it was the one closed; then the tab to its right comes forward
// (or its left, at the end), like Safari. Null when the last tab closes the window
function closeTab(browser: Tabs, slug: string) {
  const tabs = browser.tabs ?? [browser.slug]
  const rest = tabs.filter((t) => t !== slug)
  if (!rest.length) {
    return null
  }
  const at = tabs.indexOf(slug)
  const front = browser.slug === slug ? rest[Math.min(at, rest.length - 1)] : browser.slug
  return { kind: "web" as const, slug: front, tabs: rest }
}

export { closeTab, openTab, START_PAGE }
