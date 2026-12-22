// Bundles one React page into one self-contained HTML file (scripts, styles, fonts and images inlined).
import tailwind from "bun-plugin-tailwind"
import { rm } from "node:fs/promises"

const mime: Record<string, string> = { woff2: "font/woff2", png: "image/png", svg: "image/svg+xml", webp: "image/webp" }

/** The copied app files keep their original imports; this points them at the copies in this folder. */
const sourcePackages = (root: string): Bun.BunPlugin => ({
  name: "source-packages",
  setup(build) {
    const at: Record<string, string> = {
      "@openbot/ui": "src/index.ts",
      "@openbot/client": "screens/source/packages/client/src/index.ts",
      "@openbot/contracts": "screens/source/packages/contracts/src/index.ts",
      "@openbot/app-model": "screens/source/packages/app-model/src/index.ts",
    }
    build.onResolve({ filter: /^@openbot\// }, (a) => (at[a.path] ? { path: root + at[a.path] } : undefined))
    build.onResolve({ filter: /^node:fs$/ }, () => ({ path: `${root}screens/demo/fs.ts` }))
  },
})

export const bundle = async (o: { entry: string; css: string; out: string; title: string; tmp: string }) => {
  const root = new URL("../", import.meta.url).pathname
  // The app's own stylesheet imports the package by name; point it at this folder's copy instead.
  const app = (await Bun.file(`${root}app/app.css`).text())
    .replace('@import "@openbot/ui/styles.css";', '@import "../src/styles.css" theme(static);')
    .replace('@source "../";', "")
    .replaceAll("@theme {", "@theme static {") // keep every token, even ones only shown by name
  const css = `${o.tmp}/page.css`
  await Bun.write(css, app + "\n" + (await Bun.file(o.css).text()))
  const res = await Bun.build({
    entrypoints: [o.entry, css],
    outdir: `${o.tmp}/dist`,
    plugins: [tailwind, sourcePackages(root)],
    minify: true,
    target: "browser",
    naming: { asset: "[name]-[hash].[ext]" },
    define: { "process.env.NODE_ENV": '"production"' },
  })
  if (!res.success) throw new AggregateError(res.logs, "build failed")
  const inline = async (text: string) => {
    for (const a of res.outputs.filter((x) => x.kind === "asset" && !x.path.endsWith(".css"))) {
      const name = a.path.split("/").pop()!
      const uri = `data:${mime[name.split(".").pop()!]};base64,${Buffer.from(await a.arrayBuffer()).toString("base64")}`
      text = text.replaceAll(`../${name}`, uri).replaceAll(`./${name}`, uri)
    }
    return text
  }
  const js = await inline(await res.outputs.find((x) => x.path.endsWith(".js"))!.text())
  const sheets = await Promise.all(res.outputs.filter((x) => x.path.endsWith(".css")).map((x) => x.text()))
  const style = await inline(sheets.join("\n"))
  const html = [
    '<!doctype html><html lang="en" data-theme="dark"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${o.title}</title><link rel="icon" href="data:,"><style>`,
    style,
    '</style></head><body><div id="root"></div><script type="module">',
    js.replaceAll("</script", "<\\/script"),
    "</script></body></html>\n",
  ].join("")
  await Bun.write(o.out, html)
  await rm(o.tmp, { recursive: true, force: true })
  console.log(o.out, `${Math.round(html.length / 1024)} KB`)
}
