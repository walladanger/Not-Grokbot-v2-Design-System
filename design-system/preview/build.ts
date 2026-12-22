// bun install && bun preview/build.ts  →  writes ../index.html
import { bundle } from "./bundle.ts"
const root = new URL("../", import.meta.url).pathname
await bundle({
  entry: `${root}preview/preview.tsx`,
  css: `${root}preview/preview.css`,
  out: `${root}index.html`,
  title: "Design system preview",
  tmp: `${root}.build`,
})
