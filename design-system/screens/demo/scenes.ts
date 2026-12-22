// The screens shown in the preview. Written for this repository, after the source app's own
// screenshot scenes (apps/web/test/shoot.ts and shoot-mobile.ts).
export interface Step {
  readonly click: string
  readonly text?: string
}
export interface Scene {
  readonly id: string
  readonly title: string
  readonly group: "Chat" | "Finding and starting" | "Details and computers" | "Settings" | "First run" | "Phone"
  readonly route: string
  readonly steps?: ReadonlyArray<Step>
  readonly empty?: boolean
  readonly phone?: boolean
}
const details = { click: '[aria-label="View conversation details"]' }
const account = { click: '[aria-label="Account"]' }
const settings = [account, { click: '[role="menuitem"]', text: "Computers" }]
const page = (id: string) => [...settings, { click: `[data-testid="settings-nav-${id}"]` }]
const phonePage = [account, { click: '[role="menuitem"]', text: "Settings" }]

export const scenes: ReadonlyArray<Scene> = [
  { id: "chat", title: "Chat with sidebar", group: "Chat", route: "#/c/cnv_chief" },
  { id: "group", title: "Group chat", group: "Chat", route: "#/c/cnv_launch" },
  { id: "forms", title: "Forms and questions in chat", group: "Chat", route: "#/c/cnv_travel" },
  { id: "steps", title: "Bot working through steps", group: "Chat", route: "#/c/cnv_release", steps: [{ click: "button", text: "5 steps" }] },
  { id: "working", title: "Bot at work", group: "Chat", route: "#/c/cnv_inbox" },
  { id: "error", title: "Error in chat", group: "Chat", route: "#/c/cnv_data" },
  { id: "handoff", title: "Bot asks for help", group: "Chat", route: "#/c/cnv_scout" },
  { id: "composer-menu", title: "Message box menu", group: "Chat", route: "#/c/cnv_chief", steps: [{ click: '[aria-label="Composer actions"]' }] },
  { id: "new-chat", title: "New chat", group: "Finding and starting", route: "#/new" },
  { id: "search", title: "Search", group: "Finding and starting", route: "#/c/cnv_chief", steps: [{ click: 'button[aria-label="Search"]' }] },
  { id: "account-menu", title: "Account menu", group: "Finding and starting", route: "#/c/cnv_chief", steps: [account] },
  { id: "connect-apps", title: "Connect apps", group: "Finding and starting", route: "#/c/cnv_chief", steps: [{ click: "button", text: "Connect apps" }] },
  { id: "details", title: "Conversation details", group: "Details and computers", route: "#/c/cnv_chief", steps: [details] },
  { id: "details-library", title: "Details, library", group: "Details and computers", route: "#/c/cnv_chief", steps: [details, { click: '[role="tab"]', text: "Library" }] },
  { id: "details-computer", title: "Details, computer", group: "Details and computers", route: "#/c/cnv_chief", steps: [details, { click: '[role="tab"]', text: "Computer" }] },
  { id: "computer", title: "Watching a Bot's computer", group: "Details and computers", route: "#/c/cnv_chief", steps: [details, { click: '[role="tab"]', text: "Computer" }, { click: '[data-testid="screen-thumbnail"]' }] },
  { id: "settings-general", title: "General", group: "Settings", route: "#/c/cnv_chief", steps: page("general") },
  { id: "settings-profiles", title: "Profiles", group: "Settings", route: "#/c/cnv_chief", steps: page("profiles") },
  { id: "settings-harnesses", title: "Harnesses", group: "Settings", route: "#/c/cnv_chief", steps: page("harnesses") },
  { id: "settings-computers", title: "Computers", group: "Settings", route: "#/c/cnv_chief", steps: settings },
  { id: "settings-permissions", title: "Permissions", group: "Settings", route: "#/c/cnv_chief", steps: page("permissions") },
  { id: "settings-skills", title: "Skills", group: "Settings", route: "#/c/cnv_chief", steps: page("skills") },
  { id: "settings-usage", title: "Usage", group: "Settings", route: "#/c/cnv_chief", steps: page("usage") },
  { id: "settings-about", title: "About", group: "Settings", route: "#/c/cnv_chief", steps: page("updates") },
  { id: "onboarding", title: "Welcome", group: "First run", route: "#/", empty: true },
  { id: "onboarding-harnesses", title: "Choose what runs your Bots", group: "First run", route: "#/", empty: true, steps: [{ click: '[data-testid="onboarding-start"]' }] },
  { id: "phone-home", title: "Home", group: "Phone", route: "#/", phone: true },
  { id: "phone-chat", title: "Chat", group: "Phone", route: "#/c/cnv_chief", phone: true },
  { id: "phone-group", title: "Group chat", group: "Phone", route: "#/c/cnv_launch", phone: true },
  { id: "phone-details", title: "Details", group: "Phone", route: "#/c/cnv_chief", phone: true, steps: [details] },
  { id: "phone-settings", title: "Settings", group: "Phone", route: "#/", phone: true, steps: phonePage },
  { id: "phone-new-chat", title: "New chat", group: "Phone", route: "#/new", phone: true },
]

const visible = (e: Element) => e.getClientRects().length > 0
/** Runs a scene's steps on the live app. Waits up to 6 s for each control; resolves to the first missing one. */
export const play = async (steps: ReadonlyArray<Step> = [], cancelled: () => boolean): Promise<Step | undefined> => {
  for (const step of steps) {
    const until = Date.now() + 6000
    for (;;) {
      if (cancelled()) return undefined
      const css = step.click
      const hit = [...document.querySelectorAll<HTMLElement>(css)].find((e) => visible(e) && (!step.text || !!e.textContent?.includes(step.text)))
      if (hit) {
        for (const type of ["pointerdown", "mousedown", "pointerup", "mouseup"] as const)
          hit.dispatchEvent(new (type.startsWith("p") ? PointerEvent : MouseEvent)(type, { bubbles: true, cancelable: true, button: 0 }))
        hit.click()
        await new Promise((r) => setTimeout(r, 350))
        break
      }
      if (Date.now() > until) return step
      await new Promise((r) => setTimeout(r, 60))
    }
  }
  return undefined
}
