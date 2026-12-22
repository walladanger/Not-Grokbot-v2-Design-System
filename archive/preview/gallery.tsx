import { CloudDownload, MessagesSquare } from "lucide-react"
import { useState } from "react"
import { createRoot } from "react-dom/client"
import { Avatar, Bubble, BubbleGroup, CountBadge, groupPosition, TypingDots } from "../src/index.ts"
import { Group, Labeled, Page, Section, Swatch } from "./kit.tsx"
import data from "./data.json"
import chatDark from "../images/screenshots/chat-dark.webp"
import chatLight from "../images/screenshots/chat-light.webp"
import computer from "../images/screenshots/computer.webp"
import group from "../images/screenshots/group.webp"
import harnesses from "../images/screenshots/harnesses.webp"
import phone from "../images/screenshots/phone.webp"

const shots = [["chat-dark", chatDark, "2880 × 2080"], ["chat-light", chatLight, "2880 × 2080"], ["group", group, "2880 × 1800"], ["harnesses", harnesses, "2880 × 1800"], ["computer", computer, "2880 × 1800"], ["phone", phone, "1179 × 2556"]] as const
const nav = [["shots", "Promotional images"], ["icons", "Icons"], ["motion", "Animations"], ["avatars", "Avatar options"], ["parts", "Components"], ["tokens", "Colors and shapes"], ["empty", "Nothing found"]] as const

function Motion({ label, style, move }: { label: string; style: string; move?: boolean }) {
  const [k, setK] = useState(0)
  return (
    <button type="button" onClick={() => setK(k + 1)} className="flex flex-col gap-3 rounded-2xl bg-secondary p-3 text-start hover:bg-secondary-hover">
      <span className="flex h-12 w-full items-center">{move ? <span className="block size-6 rounded-full bg-primary" style={{ marginInlineStart: k % 2 ? "calc(100% - 24px)" : 0, transition: `margin .8s ${style}` }} /> : <span key={k} className="mx-auto size-10 rounded-xl bg-primary" style={{ animation: style }} />}</span>
      <span className="text-sm">{label} (click to run)</span>
    </button>
  )
}
const App = () => (
  <Page title="Archive" nav={nav} intro="Kept as backup and inspiration. The app does not use anything on this page.">
    <Section id="shots" title="Promotional images" note="README screenshots with made-up demo data. Click one for the original file."><div className="grid items-start gap-5 md:grid-cols-2">{shots.map(([n, src, size]) => <a key={n} href={`images/screenshots/${n}.webp`} className="block min-w-0"><img src={src} alt={`${n} screenshot`} loading="lazy" className={n === "phone" ? "w-56 rounded-2xl" : "w-full rounded-2xl"} /><span className="mt-2 block text-sm">{n}.webp <span className="text-fg-secondary">{size}</span></span></a>)}</div></Section>
    <Section id="icons" title="Icons"><Group className="flex flex-wrap gap-8"><Labeled label="messages-square: removed from an earlier version"><MessagesSquare size={28} /></Labeled><Labeled label="cloud-download: component gallery only"><CloudDownload size={28} /></Labeled></Group></Section>
    <Section id="motion" title="Animations"><div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3"><Motion label="pop-in" style="var(--animate-pop-in)" />{Object.keys(data.ease).map((n) => <Motion key={n} move label={`${n} easing`} style={`var(--ease-${n})`} />)}</div></Section>
    <Section id="avatars" title="Avatar options"><Group title="Expressions" className="flex flex-wrap gap-6">{(["happy", "surprised", "sleepy"] as const).map((e) => <Labeled key={e} label={e}><Avatar shape="blob" color="cyan" size={72} expression={e} /></Labeled>)}</Group><Group title="Gaze" className="flex flex-wrap gap-6">{(["left", "right", "up", "down"] as const).map((e) => <Labeled key={e} label={e}><Avatar shape="hex" color="blue" size={72} gaze={e} /></Labeled>)}</Group></Section>
    <Section id="parts" title="Components"><Group title="Typing dots"><TypingDots /></Group><Group title="Count badge"><CountBadge count={3} /><CountBadge count={128} /></Group><Group title="Bubble group" className="max-w-[520px]"><BubbleGroup side="bot">{["First", "Middle", "Last"].map((x, i) => <Bubble key={x} side="bot" position={groupPosition(i, 3)}>{x} message in a run</Bubble>)}</BubbleGroup></Group><p className="max-w-[68ch] text-base text-fg-secondary">The source repo's own component gallery is saved as code in the component-gallery folder.</p></Section>
    <Section id="tokens" title="Colors and shapes" note="Values are shown as light / dark."><div className="grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-3">{data.colors.map((c) => <Swatch key={c.name} name={c.name} light={c.light} dark={c.dark} css={`light-dark(${c.light}, ${c.dark})`} />)}</div><Group className="flex flex-wrap gap-8"><Labeled label="radius xs: 2 px"><span className="block h-16 w-28 bg-secondary hairline border-line" style={{ borderRadius: "var(--radius-xs)" }} /></Labeled><Labeled label="shadow window"><span className="block h-16 w-28 rounded-2xl bg-elevated" style={{ boxShadow: "var(--shadow-window)" }} /></Labeled></Group></Section>
    <Section id="empty" title="Nothing found"><p className="max-w-[68ch] text-base text-fg-secondary">The source repo and its full history hold no banners, store art, mockups, videos, GIFs, Lottie files or separate logo files. No web addresses were supplied, so nothing was collected from the web.</p></Section>
  </Page>
)
createRoot(document.getElementById("root")!).render(<App />)
