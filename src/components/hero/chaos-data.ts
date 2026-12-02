// Sample data only. One row per role: a raw payment dump (analyst), a vague
// request (business analyst), a stray spreadsheet (BI) and a scanned PO (AI).
// Each chip starts as the messy thing that arrives and lands as the clean value.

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
    type: 'TXN',
    cells: [
      chip('r1-src', 'upi_dump_0412.csv', 'UPI payment'),
      chip('r1-what', 'MRCH_77??', 'Merchant 77'),
      chip('r1-val', '9999.00 x6', '6 in 2 min'),
      chip('r1-out', 'unscored', 'flag: velocity', 'bad'),
    ],
  },
  {
    type: 'SPEC',
    cells: [
      chip('r2-src', 'call_notes.docx', 'Event spec'),
      chip('r2-what', '"track usage?"', 'asset_scanned'),
      chip('r2-val', 'every click??', 'per site/day'),
      chip('r2-out', 'vague ask', 'spec signed off', 'ok'),
    ],
  },
  {
    type: 'KPI',
    cells: [
      chip('r3-src', 'Sheet1 (3).xlsx', 'Revenue table'),
      chip('r3-what', 'clnt grp: ?', 'Client group A'),
      chip('r3-val', '1.25L', '1,25,000'),
      chip('r3-out', 'no chart', 'on dashboard', 'ok'),
    ],
  },
  {
    type: 'PO',
    cells: [
      chip('r4-src', 'scan_0412.jpg', 'SAMPLE-0063'),
      chip('r4-what', '"Hi, attached"', 'Kiran Steel Works'),
      chip('r4-val', '86.5k??', '86,500'),
      chip('r4-out', 'no text layer', 'read by OCR + LLM', 'ok'),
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

// A clean monthly trend, sample data.
export const BARS = [38, 52, 44, 61, 57, 73, 66, 82, 77, 91, 86, 100]
