// Run after `bun install` in ../design-system: bun ../archive/preview/build.ts  →  writes ../index.html
import { bundle } from "../../design-system/preview/bundle.ts"
import { cp, mkdir } from "node:fs/promises"
const here = new URL("./", import.meta.url).pathname
const ds = new URL("../../design-system/", import.meta.url).pathname
// The unused avatar expressions live in the files as they were before trimming; rebuild that version here.
const tmp = `${ds}.archive-build`
await mkdir(tmp, { recursive: true })
await cp(`${ds}src`, `${tmp}/src`, { recursive: true })
await cp(`${here}../components/before-trimming`, `${tmp}/src`, { recursive: true })
await cp(`${ds}preview/kit.tsx`, `${tmp}/page/kit.tsx`)
await cp(`${here}gallery.tsx`, `${tmp}/page/gallery.tsx`)
await cp(`${here}../images`, `${tmp}/images`, { recursive: true })
await cp(`${here}../tokens`, `${tmp}/tokens`, { recursive: true })
await cp(`${here}data.json`, `${tmp}/page/data.json`)
await Bun.write(`${tmp}/gallery.css`, (await Bun.file(`${here}../tokens/unused-tokens.css`).text()).replaceAll("@theme {", "@theme static {") + (await Bun.file(`${here}gallery.css`).text()))
await bundle({ entry: `${tmp}/page/gallery.tsx`, css: `${tmp}/gallery.css`, out: `${here}../index.html`, title: "Archive gallery", tmp })
