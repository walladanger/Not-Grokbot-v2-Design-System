import * as Lucide from "lucide-react"
import { Copy, Ellipsis, EyeOff, Globe, Monitor, Paperclip, Pencil, Pin, Plus, Search, ShieldCheck, Trash2, X, ArrowUp, ArrowUpRight, Mic, Clock, ChevronRight } from "lucide-react"
import { type CSSProperties, type ReactNode, useState } from "react"
import { createRoot } from "react-dom/client"
import {
  ActivityRow, Avatar, AvatarColors, AvatarPicker, AvatarShapes, AvatarStack, Bubble, botTintStyle, Card, CardActions, CardBody, CardHeader, CardLink, CardTable,
  CommandPalette, CommandPaletteBody, Dialog, DialogBody, DialogFooter, DialogHeader, DialogPanel, EventChip, EventLine, HeaderPill, Icon, IconButton, iconSizes, KeyBadge, LabelChip,
  Menu, MenuItem, MenuLabel, MenuPanel, MenuSeparator, NewDivider, OptionRow, PillButton, Popover, SegmentedTabs, Select, Sheet, SheetField, ShimmerText, Spinner,
  StatusPill, Switch, TextArea, TextField, Timestamp, Toast, Toaster, Tooltip, TooltipSurface, UnreadDot, useToast,
} from "../src/index.ts"
import { Group, Labeled, Page, Section, Swatch } from "./kit.tsx"
import data from "./data.json"
import iconPng from "../assets/app-icons/icon.png"
import iconSvg from "../assets/app-icons/icon.svg"
import touch from "../assets/app-icons/apple-touch-icon.png"
import tray from "../assets/app-icons/tray.png"
import tray2 from "../assets/app-icons/tray@2x.png"
import web192 from "../assets/app-icons/web-app-192.png"
import web512 from "../assets/app-icons/web-app-512.png"
import used from "./icons.json"
import { LiveApp } from "../screens/demo/LiveApp.tsx"
import { type Scene, scenes } from "../screens/demo/scenes.ts"
import { Screens } from "./Screens.tsx"

const t = data.tokens
const colors = Object.entries(t.color) as [string, { light?: string; dark?: string; alias?: string }][]
const hues = ["red", "orange", "yellow", "green", "cyan", "blue", "purple", "magenta", "brown"]
const pick = (f: (n: string) => boolean) => colors.filter(([n]) => f(n))
const families: [string, (n: string) => boolean][] = [
  ["Surfaces", (n) => /^(pane|chrome|sidebar|elevated.*|scrim|hover|active|bubble-.*)$/.test(n)],
  ["Fills", (n) => /^(primary|secondary|quaternary)/.test(n)],
  ["Text", (n) => /^fg/.test(n)],
  ["Icons", (n) => /^icon/.test(n)],
  ["Lines and focus", (n) => /^(line|focus)/.test(n)],
  ["Accent", (n) => /^accent/.test(n)],
  ["Danger", (n) => /^danger/.test(n)],
  ["Success", (n) => /^success/.test(n)],
  ["Warning", (n) => /^warn/.test(n)],
  ["Bot hues", (n) => hues.some((h) => n === h || n.startsWith(h + "-"))],
  ["Avatar bodies", (n) => /^avatar/.test(n)],
  ["Shadow colors", (n) => /^sh-/.test(n)],
]
const swatchGrid = "grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-x-4 gap-y-3"
const nav = [["color", "Color"], ["type", "Typography"], ["space", "Spacing and layout"], ["shape", "Corners, borders, shadows"], ["motion", "Motion"], ["buttons", "Buttons"], ["chat", "Chat"], ["cards", "Cards"], ["forms", "Forms"], ["overlays", "Menus and dialogs"], ["avatars", "Avatars"], ["appstyles", "App styles"], ["screens", "Full screens"], ["icons", "Icons"], ["images", "App icons"], ["mobile", "iPhone app"], ["desktop", "Desktop app"], ["gaps", "Gaps and rights"]] as const

function Replay({ name, value }: { name: string; value: string }) {
  const [k, setK] = useState(0)
  const loop = value.includes("infinite")
  return (
    <button type="button" onClick={() => setK(k + 1)} className="flex min-w-0 flex-col gap-2 rounded-2xl bg-secondary p-3 text-start hover:bg-secondary-hover">
      <span className="flex h-14 w-full items-center justify-center overflow-hidden">
        {name === "shimmer" ? <ShimmerText>Reading files</ShimmerText> : <span key={k} className="size-9 rounded-xl bg-primary" style={{ animation: `var(--animate-${name})` }} />}
      </span>
      <span className="text-sm">{name}{loop ? "" : " (click to replay)"}</span>
      <span className="font-mono text-2xs break-words text-fg-secondary">{value}</span>
    </button>
  )
}
function EaseDemo({ name, value }: { name: string; value: string }) {
  const [on, setOn] = useState(false)
  return (
    <button type="button" onClick={() => setOn(!on)} className="flex flex-col gap-2 rounded-2xl bg-secondary p-3 text-start hover:bg-secondary-hover">
      <span className="block w-full"><span className="block size-5 rounded-full bg-primary" style={{ marginInlineStart: on ? "calc(100% - 20px)" : 0, transition: `margin .7s var(--ease-${name})` }} /></span>
      <span className="text-sm">{name} (click to run)</span><span className="font-mono text-2xs text-fg-secondary">{value}</span>
    </button>
  )
}
function ToastButtons() {
  const { toast } = useToast()
  return <PillButton onClick={() => toast({ title: "Routine saved", tone: "success", icon: ShieldCheck })}>Show a live toast</PillButton>
}
const Approval = ({ state }: { state: "pending" | "allowed" | "denied" | "expired" }) => (
  <Card className="max-w-none">
    <CardHeader title="Allow this Bot to run a command?" status={state === "pending" ? <StatusPill tone="warn">Needs approval</StatusPill> : state === "allowed" ? <StatusPill tone="success" dot>Always allowed</StatusPill> : state === "denied" ? <StatusPill tone="danger" dot>Denied</StatusPill> : <StatusPill dot>Expired</StatusPill>} />
    <CardBody>Archive 14 old build folders.</CardBody>
    <CardLink>View the full request</CardLink>
    {state === "pending" && <CardActions><PillButton variant="primary" size="card">Allow once</PillButton><PillButton size="card">Always allow</PillButton><PillButton variant="tertiary" size="card" className="ms-auto">Deny</PillButton></CardActions>}
  </Card>
)
const palette = AvatarShapes.slice(0, 5).map((s, i) => ({ id: s, label: `${s[0]!.toUpperCase()}${s.slice(1)} Bot`, group: "Bots", leading: <Avatar shape={s} color={AvatarColors[i + 2]!} size={22} />, ...(i === 1 ? { trailing: <UnreadDot /> } : {}) }))

function Components() {
  const [tab, setTab] = useState("details"), [on, setOn] = useState(true), [sel, setSel] = useState("dark"), [dlg, setDlg] = useState(false), [pal, setPal] = useState(false), [open, setOpen] = useState(true)
  const [av, setAv] = useState<{ shape: string; color: string }>({ shape: "blob", color: "cyan" })
  const [tint, setTint] = useState("cyan")
  return (
    <>
      <Section id="buttons" title="Buttons" note="Hover, press or tab through any button to see its live states.">
        <Group title="Pill button variants">{(["primary", "secondary", "ghost", "tertiary", "outline", "accent", "accent-soft", "danger", "danger-soft"] as const).map((v) => <PillButton key={v} variant={v}>{v}</PillButton>)}</Group>
        <Group title="Disabled">{(["primary", "secondary", "ghost", "outline", "accent", "accent-soft", "danger", "danger-soft"] as const).map((v) => <PillButton key={v} variant={v} disabled>{v}</PillButton>)}</Group>
        <Group title="Sizes, icons and loading">{(["xs", "sm", "md", "card", "lg"] as const).map((s) => <PillButton key={s} size={s} leadingIcon={Plus}>{s}</PillButton>)}<PillButton trailingIcon={ArrowUpRight}>trailing icon</PillButton><PillButton loading>loading</PillButton><Spinner /></Group>
        <Group title="Icon button variants, sizes and shapes">{(["ghost", "secondary", "elevated", "primary", "accent"] as const).map((v) => <IconButton key={v} icon={ArrowUp} label={v} variant={v} />)}<span className="w-3" />{([20, 24, 28, 36, 44] as const).map((s) => <IconButton key={s} icon={Search} label={`${s} px`} size={s} variant="secondary" />)}<IconButton icon={Copy} label="square" shape="square" size={28} variant="secondary" /><IconButton icon={Mic} label="disabled" disabled variant="secondary" /></Group>
        <Group title="Header pill"><HeaderPill avatar={<Avatar shape="blob" color="cyan" size={24} />}>Chief of Staff</HeaderPill></Group>
      </Section>
      <Section id="chat" title="Chat" note="Pick a bot color to see how it tints the accent, your bubble and the send button.">
        <Group>{AvatarColors.map((c) => <button key={c} type="button" aria-pressed={tint === c} aria-label={`Tint ${c}`} onClick={() => setTint(c)} className="rounded-full p-1 aria-pressed:bg-active"><Avatar shape="blob" color={c} size={28} /></button>)}</Group>
        <div className="flex max-w-[720px] flex-col gap-1 rounded-3xl p-4 hairline border-line-secondary" style={botTintStyle(tint) as CSSProperties}>
          <Timestamp>Today 9:41 AM</Timestamp>
          <Bubble side="bot" position="first">First in a run</Bubble><Bubble side="bot" position="middle">Middle of a run, with a little more text</Bubble><Bubble side="bot" position="last">Last in a run</Bubble>
          <Bubble side="user" position="first" className="mt-2">Clean up the old build folders.</Bubble><Bubble side="user" position="middle">Keep the last three.</Bubble><Bubble side="user" position="last">Thanks!</Bubble>
          <NewDivider /><Bubble side="bot">A single bubble</Bubble><Bubble side="bot" emojiOnly>👍</Bubble>
          <EventLine>Created routine <EventChip leading={<Icon icon={Clock} size="sm" />}>Morning briefing</EventChip></EventLine>
          <ActivityRow avatar={<Avatar shape="blob" color={tint} size={28} working expression="inspecting" eyeColor="var(--ob-pane)" />} label="Running a command" />
          <div className="mt-2 flex items-center gap-2 rounded-composer bg-elevated p-2 text-fg-quaternary hairline border-line-secondary shadow-composer"><IconButton icon={Plus} label="Composer actions" size={28} variant="secondary" /><span className="flex-1 text-lg leading-5">Message</span><IconButton icon={ArrowUp} label="Send" size={28} variant="accent" /></div>
        </div>
        <Group title="Badges and status">{(["neutral", "accent", "success", "warn", "danger"] as const).map((x) => <StatusPill key={x} tone={x} dot>{x}</StatusPill>)}<StatusPill tone="accent" spinner>Running</StatusPill><LabelChip>Research</LabelChip><UnreadDot /><KeyBadge>⌘K</KeyBadge><KeyBadge variant="option">A</KeyBadge></Group>
      </Section>
      <Section id="cards" title="Cards">
        <div className="grid items-start gap-3 md:grid-cols-2">
          <Card className="max-w-none"><CardHeader title="Which venue should I hold?" onClose={() => {}} /><Sheet><OptionRow optionKey="A">Marina House</OptionRow><OptionRow optionKey="B" selected>Hillside Lodge</OptionRow><OptionRow optionKey="C">Hold all three</OptionRow></Sheet><TextField aria-label="Your answer" placeholder="Type your own answer" /></Card>
          <Approval state="pending" /><Approval state="allowed" /><Approval state="denied" /><Approval state="expired" />
          <Card variant="elevated" className="max-w-none"><CardHeader title="Elevated card" subtitle="Used outside the chat" icon={<Icon icon={Monitor} />} /><Sheet><SheetField label="Model">Opus</SheetField><SheetField label="Computer">This computer</SheetField></Sheet></Card>
        </div>
        <Group title="Table" className="max-w-[720px]"><CardTable columns={["Bot", "Role"]} rows={[["Research Scout", "Weekly digest"], ["Release Engineer", "Builds and release notes"]]} /></Group>
      </Section>
      <Section id="forms" title="Forms">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <TextField label="Default" defaultValue="Chief of Staff" /><TextField label="With help text" placeholder="Add a label" description="Shown next to the name" /><TextField label="Error" defaultValue="not a url" error="Enter a valid URL" /><TextField label="Disabled" defaultValue="Can't edit" disabled /><TextField label="Small" size="sm" placeholder="Small field" /><TextArea label="Text area" rows={3} defaultValue="Keep the calendar tidy." />
        </div>
        <Group title="Switch"><Switch checked={on} onCheckedChange={setOn} label="Toggle" /><Switch checked={false} label="Off" /><Switch checked disabled label="Disabled on" /><Switch checked={false} disabled label="Disabled off" /></Group>
        <Group title="Select"><Select label="Theme" value={sel} onValueChange={setSel} options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }, { value: "system", label: "Follow System" }]} /><Select label="Disabled" disabled value="a" options={[{ value: "a", label: "Disabled" }]} /></Group>
        <Group title="Segmented tabs">{(["plain", "track"] as const).map((v) => <SegmentedTabs key={v} variant={v} label={v} value={tab} onValueChange={setTab} tabs={[{ value: "details", label: "Details" }, { value: "library", label: "Library" }, { value: "computer", label: "Computer" }, { value: "off", label: "Disabled", disabled: true }]} />)}</Group>
      </Section>
      <Section id="overlays" title="Menus and dialogs">
        <Group title="Open the live versions">
          <Menu label="Bot menu" trigger={(p) => <PillButton {...p}>Menu</PillButton>}><MenuItem icon={Pencil}>Rename</MenuItem><MenuItem icon={Trash2} danger>Delete</MenuItem></Menu>
          <Popover label="Popover" trigger={(p) => <PillButton {...p}>Popover</PillButton>}><div className="p-3 text-base">Popover content</div></Popover>
          <Tooltip content="Opens the search palette"><PillButton onClick={() => setPal(true)} leadingIcon={Search}>Search palette</PillButton></Tooltip>
          <PillButton onClick={() => setDlg(true)}>Dialog</PillButton><ToastButtons />
        </Group>
        <Group title="Resting surfaces" className="flex flex-wrap items-start gap-4">
          <MenuPanel label="Bot actions"><MenuLabel>Bot</MenuLabel><MenuItem icon={Pin} active>Pin (active)</MenuItem><MenuItem icon={EyeOff} disabled>Hide (disabled)</MenuItem><MenuItem checked>Checked</MenuItem><MenuItem icon={Globe} trailing={<ChevronRight size={12} />}>Move to</MenuItem><MenuSeparator /><MenuItem icon={Trash2} danger>Delete Bot</MenuItem></MenuPanel>
          <div className="flex flex-col items-start gap-3"><TooltipSurface>Tooltip</TooltipSurface>{(["neutral", "success", "warn", "danger"] as const).map((x) => <Toast key={x} title={`Toast, ${x}`} tone={x} icon={x === "danger" ? X : ShieldCheck} />)}</div>
          <DialogPanel width={360} label="Delete Bot" className="max-w-full"><DialogHeader title="Delete this Bot?" description="This removes its routines and memory." onClose={() => {}} /><DialogFooter><PillButton>Cancel</PillButton><PillButton variant="danger">Delete</PillButton></DialogFooter></DialogPanel>
          <DialogPanel width={480} height={300} label="Search" className="max-w-full"><CommandPaletteBody open onOpenChange={() => {}} items={palette} /></DialogPanel>
        </Group>
        <Dialog open={dlg} onOpenChange={setDlg} label="Example"><DialogHeader title="New session?" description="Memory and files stay." onClose={() => setDlg(false)} /><DialogBody>The next turn starts fresh.</DialogBody><DialogFooter><PillButton onClick={() => setDlg(false)}>Cancel</PillButton><PillButton variant="primary" onClick={() => setDlg(false)}>New session</PillButton></DialogFooter></Dialog>
        <CommandPalette open={pal} onOpenChange={setPal} items={palette} />
      </Section>
      <Section id="avatars" title="Avatars" note="13 shapes in 11 colors. The source describes this artwork as original to the project.">
        <Group className="overflow-x-auto pb-2 scrollbar-thin"><div className="flex w-max flex-col gap-2">{AvatarColors.map((c) => <div key={c} className="flex items-center gap-2"><span className="w-16 text-sm text-fg-secondary">{c}</span>{AvatarShapes.map((s) => <Avatar key={s} shape={s} color={c} size={44} label={`${c} ${s}`} />)}</div>)}<div className="flex gap-2 ps-[72px]">{AvatarShapes.map((s) => <span key={s} className="w-11 text-center text-2xs text-fg-secondary">{s}</span>)}</div></div></Group>
        <Group title="Expressions, motion and placeholder" className="flex flex-wrap items-end gap-6"><Labeled label="neutral"><Avatar shape="blob" color="cyan" size={64} /></Labeled><Labeled label="inspecting"><Avatar shape="blob" color="cyan" size={64} expression="inspecting" /></Labeled><Labeled label="working"><Avatar shape="flower" color="magenta" size={64} working /></Labeled><Labeled label="idle blink"><Avatar shape="star" color="violet" size={64} idle /></Labeled><Labeled label="ghost"><Avatar shape="house" color="gray" size={64} ghost /></Labeled></Group>
        <Group title="Status marks, groups and sizes" className="flex flex-wrap items-end gap-4">{(["working", "attention", "offline", "error", "unread"] as const).map((s) => <Labeled key={s} label={s}><Avatar shape="square" color="green" size={36} status={s} statusRingClassName="ring-pane" /></Labeled>)}<Labeled label="group"><AvatarStack size={36} outlineColor="var(--ob-pane)" avatars={[{ shape: "blob", color: "cyan" }, { shape: "cloud", color: "orange" }, { shape: "hex", color: "blue" }]} /></Labeled>{[16, 20, 28, 36, 56, 72].map((s) => <Labeled key={s} label={s}><Avatar shape="cloud" color="orange" size={s} /></Labeled>)}</Group>
        <Group title="Picker"><div className="w-[300px] rounded-2xl bg-elevated p-3 hairline border-line-secondary shadow-popover"><AvatarPicker shape={av.shape} color={av.color} onChange={setAv} /></div></Group>
      </Section>
      <Section id="appstyles" title="App styles" note="Classes from the web app's own stylesheet.">
        <Group title="Bot message text" className="max-w-[620px] rounded-bubble bg-bubble-agent px-3 py-2 text-lg"><div className="ob-md"><p>A <strong>bold</strong> word, <em>emphasis</em>, <code>inline code</code> and a <a href="#appstyles">link</a>.</p><ul><li>A list item</li><li data-task="done">A finished task</li></ul><blockquote>A quoted line</blockquote><pre><code>bun run build</code></pre><hr className="ob-md-hr" /><div className="ob-md-table"><table className="text-start [&_th]:text-start"><thead><tr><th>Name</th><th>Role</th></tr></thead><tbody><tr><td>Scout</td><td>Research</td></tr></tbody></table></div><span className="ob-md-img-fallback">Image could not load</span></div></Group>
        <Group title="Accordion"><div className="w-full max-w-[420px]"><PillButton size="sm" aria-expanded={open} onClick={() => setOpen(!open)}>3 steps</PillButton><div className="ob-accordion mt-2" {...(open ? { "data-open": "" } : {})}><div className="text-base text-fg-secondary">Read files, ran a command, wrote a summary.</div></div></div></Group>
        <Group title="Error tray"><div className="ob-tray max-w-[420px] rounded-4xl px-3 py-2.5 text-base">The last message could not be sent.</div></Group>
        <Group title="Action sheet rows"><div className="ob-sheet w-[320px] rounded-2xl bg-elevated p-1.5 hairline border-line-secondary"><MenuItem icon={Copy}>Copy</MenuItem><MenuItem icon={Paperclip}>Attach</MenuItem></div></Group>
      </Section>
    </>
  )
}
const px = (n: number) => `${n} px`
const Img = ({ src, w, label, bg = "" }: { src: string; w: number; label: ReactNode; bg?: string }) => <Labeled label={label}><img src={src} width={w} height={w} alt="" className={bg} /></Labeled>

function MobileTheme({ mode }: { mode: "light" | "dark" }) {
  const c = t.mobile[mode] as Record<string, string>
  return (
    <div className="min-w-0 rounded-3xl p-4 hairline border-line" style={{ background: c.bg, color: c.fg }}>
      <h3 className="mb-3 text-base font-medium">{mode === "light" ? "Light" : "Dark"}</h3>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2.5">{Object.entries(c).map(([n, v]) => <div key={n} className="flex items-center gap-2"><span className="size-7 shrink-0 rounded-md" style={{ background: v, border: `1px solid ${c.line}` }} /><span className="min-w-0"><span className="block truncate text-xs">{n}</span><span className="block truncate font-mono text-[10px]" style={{ color: c.fgSecondary }}>{v}</span></span></div>)}</div>
    </div>
  )
}

function App({ open }: { open: (s: Scene) => void }) {
  return (
    <Page title="Design system" nav={nav} intro="Everything the app uses, drawn with its own code and values. Names match the source. The button at the top right switches theme.">
      <Section id="color" title="Color" note="Values are shown as light / dark.">{families.map(([title, f]) => <Group key={title} title={title} className={swatchGrid}>{pick(f).map(([n, v]) => <Swatch key={n} name={n} css={v.alias ?? `var(--ob-${n})`} {...(v.light ? { light: v.light, dark: v.dark! } : {})} />)}</Group>)}</Section>
      <Section id="type" title="Typography"><Group className="flex flex-col gap-4">{Object.entries(t.text).reverse().map(([n, v]) => <div key={n} className="grid items-baseline gap-x-6 gap-y-1 sm:grid-cols-[minmax(0,1fr)_220px]"><span style={{ fontSize: v.size, lineHeight: v.lineHeight, letterSpacing: v.letterSpacing }}>Your Bots are ready to work</span><span className="font-mono text-2xs text-fg-secondary">{n}: {v.size} / {v.lineHeight} / {v.letterSpacing}</span></div>)}</Group><Group title="Families" className="flex flex-col gap-3"><div className="text-xl">Inter Variable: Aa Bb Cc 0123456789</div><div className="font-mono text-xl">Geist Mono Variable: Aa Bb Cc 0123456789</div></Group><Group title="Weights" className="flex flex-wrap gap-6 text-xl"><span className="font-normal">Regular 400</span><span className="font-medium">Medium 500</span><span className="font-semibold">Semibold 600</span></Group></Section>
      <Section id="space" title="Spacing and layout" note="The app defines no spacing tokens. These are the standard Tailwind steps found in its code, with how often each appears.">
        <Group className="flex flex-col gap-1.5">{data.spacing.filter((s) => s.px > 0).map((s) => <div key={s.step} className="flex items-center gap-3"><span className="w-12 text-end font-mono text-xs">{px(s.px)}</span><span className="h-3 rounded-xs bg-primary" style={{ width: s.px }} /><span className="text-xs text-fg-secondary">{s.uses} uses</span></div>)}</Group>
        <Group title="Screen sizes" className="flex flex-col gap-1.5 text-base">{Object.entries(t.breakpoint).map(([n, v]) => <div key={n}>{n}: <span className="text-fg-secondary">{v}</span></div>)}</Group>
        <Group title="Desktop layout" className="overflow-x-auto"><div className="flex h-40 min-w-[560px] overflow-hidden rounded-2xl text-sm hairline border-line-secondary"><div className="flex w-[22%] items-center justify-center bg-sidebar text-center">Sidebar<br />280 px</div><div className="flex flex-1 items-center justify-center bg-pane text-center">Chat<br />up to 960 px</div><div className="flex w-[25%] items-center justify-center border-s-[0.5px] border-line-tertiary bg-chrome text-center">Details<br />320 px</div></div></Group>
      </Section>
      <Section id="shape" title="Corners, borders and shadows">
        <Group title="Corner radius" className="flex flex-wrap gap-4">{Object.entries(t.radius).map(([n, v]) => <Labeled key={n} label={`${n}: ${v}`}><span className="block h-16 w-24 bg-secondary hairline border-line" style={{ borderRadius: v }} /></Labeled>)}</Group>
        <Group title="Borders" className="flex flex-wrap gap-4">{["line", "line-secondary", "line-tertiary", "line-quaternary"].map((n) => <Labeled key={n} label={`${n}, 0.5 px`}><span className="block h-14 w-28 rounded-xl" style={{ border: `.5px solid var(--ob-${n})` }} /></Labeled>)}</Group>
        <Group title="Shadows" className="flex flex-wrap gap-8 rounded-3xl bg-pane py-4">{Object.keys(t.shadow).map((n) => <Labeled key={n} label={n}><span className="block h-20 w-32 rounded-2xl bg-elevated" style={{ boxShadow: `var(--shadow-${n})` }} /></Labeled>)}</Group>
        <p className="text-sm text-fg-secondary">In the dark theme most shadow colors are fully transparent, so elevated surfaces rely on fill and border instead.</p>
      </Section>
      <Section id="motion" title="Motion" note="Animations shorten to almost nothing when the device asks for reduced motion.">
        <Group title="Animations" className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3">{Object.entries(t.animate).map(([n, v]) => <Replay key={n} name={n} value={v} />)}</Group>
        <Group title="Easing" className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3">{Object.entries(t.ease).map(([n, v]) => <EaseDemo key={n} name={n} value={v} />)}</Group>
      </Section>
      <Components />
      <Screens open={open} />
      <Section id="icons" title="Icons" note={`${Object.keys(used).length} Lucide icons at a stroke width of 2.`}>
        <Group title="Sizes">{(Object.keys(iconSizes) as (keyof typeof iconSizes)[]).map((s) => <Labeled key={s} label={`${s}: ${iconSizes[s][1]} px in ${iconSizes[s][0]} px`}><Icon icon={Search} size={s} /></Labeled>)}</Group>
        <Group className="grid grid-cols-[repeat(auto-fill,minmax(112px,1fr))] gap-2">{Object.keys(used).sort().map((n) => { const G = (Lucide as unknown as Record<string, Lucide.LucideIcon>)[n]!; return <div key={n} className="flex min-w-0 flex-col items-center gap-2 rounded-xl px-1 py-3 hover:bg-hover"><G size={20} /><span className="max-w-full truncate text-2xs text-fg-secondary" title={n}>{n}</span></div> })}</Group>
      </Section>
      <Section id="images" title="App icons"><Group className="flex flex-wrap items-end gap-6"><Img src={iconPng} w={128} label="Desktop and iPhone, 1024 px" /><Img src={iconSvg} w={96} label="Web favicon, SVG" /><Img src={touch} w={90} label="Home screen, 180 px" /><Img src={web192} w={96} label="Web app, 192 px" /><Img src={web512} w={96} label="Web app, 512 px" /><Img src={tray} w={32} label="Tray, 32 px" /><Img src={tray2} w={32} label="Tray, 64 px" /></Group><p className="text-sm text-fg-secondary">The macOS icon.icns file is included too, but browsers can't display that format.</p></Section>
      <Section id="mobile" title="iPhone app" note="Theme values from the iPhone app. Its glass effect is drawn by iOS and can't be shown here.">
        <div className="grid gap-3 lg:grid-cols-2"><MobileTheme mode="light" /><MobileTheme mode="dark" /></div>
        <Group title="Icon names" className="overflow-x-auto"><table className="w-full min-w-[480px] text-sm"><thead><tr className="text-start text-fg-secondary"><th className="py-1 text-start font-medium">App name</th><th className="text-start font-medium">Apple SF Symbol</th><th className="text-start font-medium">Material Symbol</th></tr></thead><tbody>{data.mobileIcons.map((i) => <tr key={i.name} className="border-t-[0.5px] border-line-secondary"><td className="py-1.5">{i.name}</td><td className="font-mono text-xs">{i.ios}</td><td className="font-mono text-xs">{i.web}</td></tr>)}</tbody></table></Group>
      </Section>
      <Section id="desktop" title="Desktop app" note="The desktop app shows the web app. Its one page of its own is the connect screen, which has separate colors."><Group><DesktopConnect /></Group></Section>
      <Section id="gaps" title="Gaps and rights">
        <ul className="flex max-w-[72ch] list-disc flex-col gap-2 ps-5 text-base">
          <li>There are no spacing tokens, and no named border-width tokens beyond the 0.5 px hairline.</li>
          <li>The app asks for mention colors named violet-fg, black-fg and gray-fg, but they are not defined. Those mentions fall back to the surrounding text color.</li>
          <li>Full screens run on the sample data in the app's own code. Voice calls, the terminal and website icons need a real server, so they do not work here.</li>
          <li>The Slack logo is used by the app but left out by request.</li>
          <li>The code is MIT licensed, copyright Leke Dobruna. Keep the LICENSE file with any copy.</li>
          <li>The source says its color, size and motion values were measured from Grok Bot 0.70.2, so treat the overall look as derived, not original.</li>
          <li>Lucide icons (ISC) and the Inter and Geist Mono fonts (SIL Open Font License) belong to their authors.</li>
        </ul>
      </Section>
    </Page>
  )
}
function DesktopConnect() {
  return (
    <div className="grid w-full gap-3 sm:grid-cols-2">{[["Light", "#fff", "#111", "#6b6b6b", "#e6e6e6", "#f6f6f6"], ["Dark", "#111", "#f3f3f3", "#9a9a9a", "#262626", "#1a1a1a"]].map(([n, bg, fg, muted, line, card]) => (
      <div key={n} className="flex flex-col items-center rounded-3xl px-6 py-8 text-center hairline border-line" style={{ background: bg, color: fg, font: '15px/1.45 -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, system-ui, sans-serif' }}>
        <img src={iconPng} alt="" width={64} height={64} style={{ borderRadius: 16 }} />
        <h3 style={{ fontSize: 20, fontWeight: 600, margin: "18px 0 6px" }}>Allow this computer</h3><p style={{ color: muted, margin: "0 0 18px" }}>Check that your browser shows this code.</p>
        <div style={{ font: "600 28px/1 ui-monospace, Menlo, monospace", letterSpacing: ".12em", background: card, border: `1px solid ${line}`, borderRadius: 14, padding: "16px 0", width: "100%", maxWidth: 360, marginBottom: 18 }}>ABCD</div>
        <span style={{ border: `1px solid ${line}`, borderRadius: 999, padding: "9px 18px", fontWeight: 500 }}>Open the browser again</span>
      </div>))}
    </div>
  )
}
// `?scene=<id>` opens one screen without the bar (used to take the pictures).
const asked = scenes.find((s) => s.id === new URLSearchParams(location.search).get("scene"))
function Root() {
  const [scene, setScene] = useState<Scene | undefined>(asked)
  if (!scene) return <Toaster><App open={setScene} /></Toaster>
  return <LiveApp key={scene.id} scene={scene} bar={!asked} onScene={setScene} onExit={() => {
    history.replaceState(null, "", "#screens")
    setScene(undefined)
    setTimeout(() => document.getElementById("screens")?.scrollIntoView(), 50)
  }} />
}
createRoot(document.getElementById("root")!).render(<Root />)
