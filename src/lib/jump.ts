/** One way to move around the page, used by the nav, the command bar, the hero chips and the section rail. */

export const STAGE_IDS = ['analyst', 'ba', 'bi', 'ai'] as const
export type StageId = (typeof STAGE_IDS)[number]

const SHOW_STAGE = 'mg:show-stage'
const STAGE_CHANGED = 'mg:stage-changed'

export const isStage = (id: string): id is StageId => (STAGE_IDS as readonly string[]).includes(id)

/** Scroll to a section. A stage id also switches the pipeline to that stage. */
export function jumpTo(id: string) {
  if (isStage(id)) {
    window.dispatchEvent(new CustomEvent(SHOW_STAGE, { detail: STAGE_IDS.indexOf(id) }))
    document.getElementById('stages')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    return
  }
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export function onShowStage(fn: (i: number) => void) {
  const h = (e: Event) => fn((e as CustomEvent<number>).detail)
  window.addEventListener(SHOW_STAGE, h)
  return () => window.removeEventListener(SHOW_STAGE, h)
}

export function announceStage(i: number) {
  window.dispatchEvent(new CustomEvent(STAGE_CHANGED, { detail: i }))
}

export function onStageChanged(fn: (i: number) => void) {
  const h = (e: Event) => fn((e as CustomEvent<number>).detail)
  window.addEventListener(STAGE_CHANGED, h)
  return () => window.removeEventListener(STAGE_CHANGED, h)
}

/** In-page links like href="#ba" go through jumpTo, so stage links switch the pipeline too. */
export function interceptHashLinks() {
  const h = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return
    const a = (e.target as HTMLElement).closest?.('a[href^="#"]') as HTMLAnchorElement | null
    if (!a) return
    const id = a.getAttribute('href')!.slice(1)
    if (!isStage(id)) return
    e.preventDefault()
    history.replaceState(null, '', '#' + id)
    jumpTo(id)
  }
  document.addEventListener('click', h)
  return () => document.removeEventListener('click', h)
}
