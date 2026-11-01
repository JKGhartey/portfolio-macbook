import { Download } from "lucide-react"

import { PROFILE } from "@/lib/profile"

const capsule =
  "flex h-9 items-center gap-1.5 rounded-full px-4 text-[0.875rem] font-medium outline-none focus-visible:ring-2 focus-visible:ring-tint"

// The Resume app, in either shell: the CV in the browser's own PDF viewer, Preview-style. Browsers that can't show
// a PDF inline (Android Chrome) get the fallback inside <object> instead
function Resume() {
  return (
    <div className="relative h-full bg-neutral-100 dark:bg-neutral-900">
      <object data={`${PROFILE.resume}#view=FitH&navpanes=0`} type="application/pdf" aria-label="Resume" className="size-full">
        <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
          <p className="text-[0.9375rem] text-neutral-500 dark:text-neutral-400">This browser can&apos;t show the PDF here.</p>
          <a href={PROFILE.resume} target="_blank" rel="noreferrer" className={`${capsule} bg-selection text-white`}>
            Open Resume
          </a>
        </div>
      </object>
      <a
        href={PROFILE.resume}
        download
        className={`${capsule} material-popover absolute right-4 bottom-4 shadow-[0_2px_10px_rgb(0_0_0/0.15)]`}
      >
        <Download aria-hidden className="size-4" />
        Download
      </a>
    </div>
  )
}

export { Resume }
