import * as React from "react"

// While a window covers the iPad's Dock it stays tucked away, as in iPadOS 26. A swipe up from the bottom edge (or a
// mouse at the edge, or Tab) brings it up over the window; a press anywhere else tucks it away again
function useDockPeek(covered: boolean) {
  const [peek, setPeek] = React.useState(false)
  const ref = React.useRef<HTMLDivElement>(null)
  const swipeFrom = React.useRef<number | null>(null)

  React.useEffect(() => {
    if (!peek) {
      return
    }
    const away = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) {
        setPeek(false)
      }
    }
    document.addEventListener("pointerdown", away, true)
    return () => document.removeEventListener("pointerdown", away, true)
  }, [peek])

  return {
    shown: !covered || peek,
    dock: {
      ref,
      onFocus: () => setPeek(true),
      onPointerLeave: (event: React.PointerEvent) => event.pointerType === "mouse" && setPeek(false),
    },
    edge: {
      onPointerDown(event: React.PointerEvent) {
        swipeFrom.current = event.clientY
        event.currentTarget.setPointerCapture(event.pointerId)
      },
      onPointerMove(event: React.PointerEvent) {
        if (swipeFrom.current !== null && swipeFrom.current - event.clientY > 20) {
          swipeFrom.current = null
          setPeek(true)
        }
      },
      onPointerUp: () => (swipeFrom.current = null),
      onPointerEnter: (event: React.PointerEvent) => event.pointerType === "mouse" && setPeek(true),
    },
  }
}

export { useDockPeek }
