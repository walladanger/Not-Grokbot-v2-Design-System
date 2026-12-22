// Mounts the app's real <App/> on demo data, with a slim bar to change screen or go back.
// Written for this repository. It stands in for apps/web/src/main.tsx of the source app.
import { RegistryProvider } from "@effect/atom-react"
import { ArrowLeft } from "lucide-react"
import { lazy, Suspense, useEffect, useState } from "react"
import { PillButton, Toaster } from "../../src/index.ts"
import { type Demo, startDemo } from "./brain.ts"
import { play, type Scene, scenes } from "./scenes.ts"

// Loaded on first use: the app reads the address when its modules start.
const App = lazy(() => import("../source/apps/web/src/app/App.tsx").then((m) => ({ default: m.App })))

export function LiveApp({ scene, bar, onScene, onExit }: { scene: Scene; bar: boolean; onScene: (s: Scene) => void; onExit: () => void }) {
  const [ready, setReady] = useState(false)
  const [missing, setMissing] = useState(false)
  useEffect(() => {
    let off = false
    const theme = document.documentElement.dataset.theme === "light" ? "light" : "dark"
    history.replaceState(null, "", scene.route)
    const demo: Demo = startDemo({ theme, empty: scene.empty ?? false })
    document.documentElement.classList.add("live-app")
    setReady(true)
    void (async () => {
      const until = Date.now() + 10_000
      while (!off && Date.now() < until && !document.querySelector('nav[aria-label="Bots"] [data-row], nav[aria-label="Bots"] [data-bot], [data-testid="onboarding"]'))
        await new Promise((r) => setTimeout(r, 60))
      if (off) return
      window.dispatchEvent(new HashChangeEvent("hashchange"))
      await new Promise((r) => setTimeout(r, 400))
      const failed = await play(scene.steps, () => off)
      if (off) return
      setMissing(failed !== undefined)
      document.documentElement.dataset.scene = failed ? "missing" : scene.id
    })()
    return () => {
      off = true
      delete document.documentElement.dataset.scene
      document.documentElement.classList.remove("live-app")
      demo.stop()
    }
  }, [scene])
  return (
    <div className="flex h-full flex-col bg-pane text-fg">
      {bar && (
        <div className="flex h-12 shrink-0 items-center gap-3 border-b-[0.5px] border-line bg-chrome px-3">
          <PillButton size="sm" leadingIcon={ArrowLeft} onClick={onExit}>Back</PillButton>
          <label className="flex min-w-0 items-center gap-2 text-sm text-fg-secondary">
            <span className="max-sm:sr-only">Screen</span>
            <select id="scene" value={scene.id} onChange={(e) => onScene(scenes.find((s) => s.id === e.target.value)!)} className="h-8 min-w-0 rounded-lg bg-secondary px-2 text-base text-fg">
              {scenes.filter((s) => !s.phone).map((s) => <option key={s.id} value={s.id}>{s.group}: {s.title}</option>)}
            </select>
          </label>
          <span className="min-w-0 flex-1 truncate text-end text-xs text-fg-secondary max-sm:hidden">{missing ? "This screen did not open fully. Try it by hand." : "Sample data. Nothing is saved or sent."}</span>
        </div>
      )}
      <div className="relative min-h-0 flex-1" data-live-app>
        {ready && <RegistryProvider><Toaster><Suspense fallback={null}><App /></Suspense></Toaster></RegistryProvider>}
      </div>
    </div>
  )
}
