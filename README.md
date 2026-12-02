# Manav Gandhi: portfolio

Personal portfolio of Manav Gandhi, AI-native analytics and BI engineer (Mumbai).

**Status:** setup done; the full site is being built.

## Stack

- React + Vite + TypeScript
- Tailwind CSS v4 + shadcn/ui (Radix, Nova preset), so 21st.dev components drop in
- Motion (`import { motion } from "motion/react"`)
- Hosted on Vercel

## Run locally

Requires Node 24+.

```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # production build into dist/
```

## Checks

- `ci`: lint + build on every push and pull request.
- `aireview`: AI review of every pull request with [Lauv24/aireview](https://github.com/Lauv24/aireview) (needs the `GEMINI_API_KEY` repository secret).

The UI/UX Pro Max design skill lives in `.claude/skills/ui-ux-pro-max` (MIT, source in `SOURCE.txt`).
