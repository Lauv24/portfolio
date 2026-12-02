// One tiny signal so any "Resume" button can open the viewer without prop drilling.
const EVT = 'mg:open-resume'

export function openResume(e?: { preventDefault: () => void; metaKey?: boolean; ctrlKey?: boolean }) {
  // ctrl/cmd-click still opens the PDF in a new tab, as a link should
  if (e?.metaKey || e?.ctrlKey) return
  e?.preventDefault()
  window.dispatchEvent(new Event(EVT))
}

export function onOpenResume(fn: () => void) {
  window.addEventListener(EVT, fn)
  return () => window.removeEventListener(EVT, fn)
}
