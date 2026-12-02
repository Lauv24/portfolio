// Sample data only: the same made-up POs the finance-agent demo uses.
// Each chip starts as the messy thing that arrives in an inbox and
// lands as the clean value that gets written to the sheet.

export type Tone = 'plain' | 'ok' | 'bad'

export interface Chip {
  id: string
  messy: string
  clean: string
  tone: Tone
}

export interface Row {
  type: string
  cells: [Chip, Chip, Chip, Chip]
}

const chip = (id: string, messy: string, clean: string, tone: Tone = 'plain'): Chip => ({
  id,
  messy,
  clean,
  tone,
})

export const ROWS: Row[] = [
  {
    type: 'PO',
    cells: [
      chip('r1-ref', 'PO_SAMPLE-0042.pdf', 'SAMPLE-0042'),
      chip('r1-client', 'Fwd: Re: PO attached', 'Sample Traders'),
      chip('r1-value', 'Rs.125000/-', '1,25,000'),
      chip('r1-status', 'unread', 'row written', 'ok'),
    ],
  },
  {
    type: 'PO',
    cells: [
      chip('r2-ref', 'scan_0412.jpg', 'SAMPLE-0063'),
      chip('r2-client', 'photo, 12° tilt', 'Arvind Fabricators'),
      chip('r2-value', '86.5k??', '86,500'),
      chip('r2-status', 'no text layer', 'read by OCR', 'ok'),
    ],
  },
  {
    type: 'PO',
    cells: [
      chip('r3-ref', 'doc_final_v3.pdf', 'SAMPLE-0077'),
      chip('r3-client', '"Hi, attached"', 'Kiran Steel Works'),
      chip('r3-value', '2,40,000.00 INR', '2,40,000'),
      chip('r3-status', 'no PO wording', 'found by content', 'ok'),
    ],
  },
  {
    type: 'PO',
    cells: [
      chip('r4-ref', 'PO_SAMPLE-0042 (again)', 'SAMPLE-0042'),
      chip('r4-client', 'RE: RE: resent', 'Sample Traders'),
      chip('r4-value', '1.25L', '1,25,000'),
      chip('r4-status', '???', 'duplicate: blocked', 'bad'),
    ],
  },
]

export const CHIPS: Chip[] = ROWS.flatMap((r) => r.cells)

// Deterministic "random" scatter so the mess looks the same on every load
// and server/client never disagree.
function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0) / 4294967295
}

export interface Scatter {
  left: number // % of board width
  top: number // % of board height
  rotate: number // deg
  drift: number // px amplitude of the idle float
  delay: number // s
}

export function scatterFor(id: string, round: number): Scatter {
  const a = hash(id + ':x:' + round)
  const b = hash(id + ':y:' + round)
  const c = hash(id + ':r:' + round)
  return {
    left: 2 + a * 62,
    top: 4 + b * 84,
    rotate: (c - 0.5) * 30,
    drift: 4 + c * 8,
    delay: a * 0.6,
  }
}

// Monthly PO value, sample data (INR lakh).
export const BARS = [38, 52, 44, 61, 57, 73, 66, 82, 77, 91, 86, 100]
