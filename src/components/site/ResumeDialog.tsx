import { Download, ExternalLink } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { onOpenResume } from '@/lib/resume'
import { RESUME_URL } from '@/lib/site'

/** The resume opens over the page. Phones get download and open buttons, since they rarely show PDFs inline. */
export function ResumeDialog() {
  const [open, setOpen] = useState(false)
  useEffect(() => onOpenResume(() => setOpen(true)), [])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="flex h-[92dvh] w-[min(64rem,calc(100vw-1.5rem))] max-w-none flex-col gap-3 border-white/10 bg-[#0f1115] p-3 sm:max-w-none sm:p-4">
        <div className="flex flex-wrap items-center gap-2 pr-10">
          <DialogTitle className="font-display text-lg font-semibold">Resume</DialogTitle>
          <DialogDescription className="sr-only">Manav Gandhi's resume as a PDF</DialogDescription>
          <div className="ml-auto flex gap-2">
            <a
              href={RESUME_URL}
              download="Manav_Gandhi_Resume.pdf"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-lime px-3 text-sm font-semibold text-background"
            >
              <Download className="size-4" aria-hidden /> Download PDF
            </a>
            <a
              href={RESUME_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-white/15 px-3 text-sm hover:border-lime/50"
            >
              <ExternalLink className="size-4" aria-hidden /> Open
            </a>
          </div>
        </div>
        <object data={`${RESUME_URL}#view=FitH`} type="application/pdf" className="min-h-0 w-full flex-1 rounded-lg bg-white" aria-label="Resume PDF">
          <div className="grid h-full place-items-center p-6 text-center text-sm text-muted-foreground">
            <p>
              Your browser can't show the PDF here.{' '}
              <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className="text-lime underline">
                Open it in a new tab
              </a>
              .
            </p>
          </div>
        </object>
      </DialogContent>
    </Dialog>
  )
}
