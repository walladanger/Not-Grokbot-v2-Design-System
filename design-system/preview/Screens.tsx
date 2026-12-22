// "Full screens" section: pictures of every screen, each opening the real app on sample data.
import { type Scene, scenes } from "../screens/demo/scenes.ts"
import { Group, Section } from "./kit.tsx"
import shots from "./shots.ts"

const groups = [...new Set(scenes.map((s) => s.group))]
export const Screens = ({ open }: { open: (s: Scene) => void }) => (
  <Section id="screens" title="Full screens" note="The app's real screens, running on the sample data that comes with its code. Select one to open it and click around. Names, chats and accounts are made up.">
    {groups.map((g) => (
      <Group key={g} title={g} className={g === "Phone" ? "grid grid-cols-2 gap-5 sm:grid-cols-3 xl:grid-cols-6" : "grid gap-5 sm:grid-cols-2 xl:grid-cols-3"}>
        {scenes.filter((s) => s.group === g).map((s) => {
          const picture = (["dark", "light"] as const).map((t) => <img key={t} data-shot={t} src={shots[`${s.id}-${t}`]} alt="" loading="lazy" className="w-full" />)
          const box = "block w-full overflow-hidden rounded-xl hairline border-line"
          return s.phone ? (
            <figure key={s.id} className="min-w-0"><span className={box}>{picture}</span><figcaption className="mt-1.5 text-sm">{s.title}</figcaption></figure>
          ) : (
            <button key={s.id} type="button" onClick={() => open(s)} data-open={s.id} className="group min-w-0 text-start">
              <span className={`${box} group-hover:border-fg-secondary`}>{picture}</span><span className="mt-1.5 block text-sm">{s.title}</span>
            </button>
          )
        })}
      </Group>
    ))}
    <p className="text-sm text-fg-secondary">Phone screens are pictures here. On a phone, or in a narrow window, the live app uses its phone layout.</p>
  </Section>
)
