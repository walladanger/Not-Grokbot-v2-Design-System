// Page furniture shared by both previews. Not part of the design system.
import { Moon, Sun } from "lucide-react"
import { type ReactNode, useEffect, useState } from "react"
import { IconButton } from "../src/index.ts"

export function Page({ title, intro, nav, children }: { title: string; intro: ReactNode; nav: ReadonlyArray<readonly [string, string]>; children: ReactNode }) {
  const [theme, setTheme] = useState(new URLSearchParams(location.search).get("theme") === "light" || document.documentElement.dataset.theme === "light" ? "light" : "dark")
  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  return (
    <div className="min-h-screen bg-pane">
      <header className="sticky top-0 z-40 border-b-[0.5px] border-line-secondary bg-chrome">
        <div className="mx-auto flex h-14 max-w-[1240px] items-center gap-4 px-5">
          <strong className="shrink-0 text-base font-medium">{title}</strong>
          <span className="min-w-0 flex-1" />
          <IconButton icon={theme === "dark" ? Sun : Moon} label={theme === "dark" ? "Use the light theme" : "Use the dark theme"} variant="elevated" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} />
        </div>
        <nav aria-label="Sections" className="mx-auto flex max-w-[1240px] gap-1 overflow-x-auto px-3 pb-2 scrollbar-thin lg:hidden">
          {nav.map(([id, label]) => <a key={id} href={`#${id}`} className="shrink-0 rounded-full px-2.5 py-1 text-sm text-fg-secondary hover:bg-hover hover:text-fg">{label}</a>)}
        </nav>
      </header>
      <div className="mx-auto flex max-w-[1240px] gap-10 px-5">
        <nav aria-label="Sections" className="sticky top-14 hidden h-[calc(100vh-56px)] w-44 shrink-0 flex-col gap-0.5 overflow-y-auto py-8 scrollbar-thin lg:flex">
          {nav.map(([id, label]) => <a key={id} href={`#${id}`} className="rounded-lg px-2 py-1.5 text-base text-fg-secondary hover:bg-hover hover:text-fg">{label}</a>)}
        </nav>
        <main className="min-w-0 flex-1 py-8 pb-24">
          <div className="max-w-[68ch] text-lg text-fg-secondary">{intro}</div>
          {children}
        </main>
      </div>
    </div>
  )
}
export const Section = ({ id, title, note, children }: { id: string; title: string; note?: ReactNode; children: ReactNode }) => (
  <section id={id} className="scroll-mt-28 pt-12 lg:scroll-mt-16">
    <h2 className="text-2xl font-medium">{title}</h2>
    {note && <p className="mt-1 max-w-[68ch] text-base text-fg-secondary">{note}</p>}
    <div className="mt-5 flex flex-col gap-7">{children}</div>
  </section>
)
export const Group = ({ title, children, className = "flex flex-wrap items-center gap-3" }: { title?: string; children: ReactNode; className?: string }) => (
  <div className="min-w-0">
    {title && <h3 className="mb-2.5 text-base font-medium">{title}</h3>}
    <div className={className}>{children}</div>
  </div>
)
export const Labeled = ({ label, children }: { label: ReactNode; children: ReactNode }) => (
  <div className="flex min-w-0 flex-col items-start gap-1.5">{children}<span className="text-xs text-fg-secondary">{label}</span></div>
)
export const Swatch = ({ name, light, dark, css }: { name: string; light?: string; dark?: string; css: string }) => (
  <div className="flex min-w-0 items-center gap-2.5">
    <span className="size-10 shrink-0 rounded-lg hairline border-line" style={{ background: css }} />
    <span className="min-w-0"><span className="block truncate text-sm">{name}</span><span className="block truncate font-mono text-2xs text-fg-secondary">{light ? `${light} / ${dark}` : css}</span></span>
  </div>
)
