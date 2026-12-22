// Runs the app's own demo data ("mock brain") inside the page, so its real screens work with no server.
// Written for this repository. It stands in for apps/web/dev/mock-server.ts of the source app.
import { Effect, Layer, ManagedRuntime } from "effect"
import { RpcSerialization, RpcServer } from "effect/rpc"
import { Socket, SocketServer } from "effect/socket"
import { OpenBotRpcs } from "@openbot/contracts"
import { MockBrain } from "../source/apps/web/dev/mock/brain.ts"
import { ACCENTS, desktopScene, RfbSession } from "../source/apps/web/dev/mock/rfb.ts"
import { seed } from "../source/apps/web/dev/mock/seed.ts"

const NO_ICON = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="

/** One end of an in-page WebSocket. */
class PipeSocket extends EventTarget {
  static readonly CONNECTING = 0
  static readonly OPEN = 1
  static readonly CLOSING = 2
  static readonly CLOSED = 3
  readyState = 0
  binaryType: BinaryType = "blob"
  readonly bufferedAmount = 0
  readonly extensions = ""
  readonly protocol = ""
  onopen: ((e: Event) => void) | null = null
  onmessage: ((e: MessageEvent) => void) | null = null
  onclose: ((e: CloseEvent) => void) | null = null
  onerror: ((e: Event) => void) | null = null
  peer: PipeSocket | undefined
  constructor(readonly url: string) {
    super()
  }
  emit(e: Event) {
    const on = (this as unknown as Record<string, ((e: Event) => void) | null>)[`on${e.type}`]
    on?.call(this, e)
    this.dispatchEvent(e)
  }
  open() {
    if (this.readyState !== 0) return
    this.readyState = 1
    this.emit(new Event("open"))
  }
  send(data: string | ArrayBufferLike | ArrayBufferView) {
    if (this.readyState !== 1) return
    const copy =
      typeof data === "string"
        ? data
        : ArrayBuffer.isView(data)
          ? new Uint8Array(data.buffer as ArrayBuffer, data.byteOffset, data.byteLength).slice().buffer
          : data.slice(0)
    const to = this.peer
    setTimeout(() => {
      if (to?.readyState === 1) to.emit(new MessageEvent("message", { data: copy }))
    })
  }
  close(code = 1000, reason = "") {
    if (this.readyState >= 2) return
    for (const s of [this, this.peer]) {
      if (!s || s.readyState >= 2) continue
      s.readyState = 3
      setTimeout(() => s.emit(new CloseEvent("close", { code, reason, wasClean: true })))
    }
  }
}

// A locked-down frame refuses browser storage, which the app expects. Keep it in memory there.
for (const name of ["localStorage", "sessionStorage"] as const) {
  try {
    void window[name].length
  } catch {
    const kept = new Map<string, string>()
    const memory: Storage = {
      get length() {
        return kept.size
      },
      clear: () => kept.clear(),
      getItem: (k) => kept.get(k) ?? null,
      key: (i) => [...kept.keys()][i] ?? null,
      removeItem: (k) => void kept.delete(k),
      setItem: (k, v) => void kept.set(k, String(v)),
    }
    Object.defineProperty(window, name, { value: memory, configurable: true })
  }
}

export interface Demo {
  readonly brain: MockBrain
  readonly stop: () => void
}

/** Starts a fresh brain and points the page's WebSocket, /api requests and /api images at it. */
export const startDemo = (options: { readonly theme: "dark" | "light"; readonly empty?: boolean }): Demo => {
  const brain = new MockBrain()
  brain.origin = "https://openbot.example"
  if (options.empty) brain.firstRun = true
  else seed(brain)
  brain.roster.apply({ type: "settings.updated", settings: { ...brain.settings, theme: options.theme } })

  let accept: (s: PipeSocket) => void = () => {}
  const waiting: PipeSocket[] = []
  const server = SocketServer.SocketServer.of({
    address: { _tag: "TcpAddress", hostname: "in-page", port: 0 } as never,
    run: ((handler: (s: Socket.Socket) => Effect.Effect<unknown>) =>
      Effect.gen(function* () {
        const context = yield* Effect.context<never>()
        const run = Effect.runForkWith(context)
        accept = (ws) =>
          void run(Effect.flatMap(Socket.fromWebSocket(Effect.succeed(ws as unknown as WebSocket)), handler))
        for (const ws of waiting.splice(0)) accept(ws)
        return yield* Effect.never
      })) as never,
  })
  const runtime = ManagedRuntime.make(
    RpcServer.layer(OpenBotRpcs, { disableFatalDefects: true }).pipe(
      Layer.provide(OpenBotRpcs.toLayer(brain.handlers() as never)),
      Layer.provide(RpcServer.layerProtocolSocketServer),
      Layer.provide(RpcSerialization.layerJson),
      Layer.provide(Layer.succeed(SocketServer.SocketServer)(server)),
    ) as Layer.Layer<never>,
  )
  accept = (ws) => void waiting.push(ws)
  void runtime.runPromise(Effect.void)

  /** The mock's fake desktop, for the "watch the Bot's computer" views. */
  const desktop = (ws: PipeSocket, botId: string, mode: "view" | "control") => {
    const look = brain.desktopViewerCheck(botId, mode)
    const broken = brain.desktopBroken.get(botId)
    if (!look.ok || broken !== undefined) return ws.close(1011, look.ok ? broken : look.text)
    const width = 1920
    const height = 1200
    const session = new RfbSession({
      width,
      height,
      name: `${brain.bot(botId)?.name ?? "Bot"}'s computer`,
      scene: desktopScene({ width, height, accent: ACCENTS[look.accent] ?? ACCENTS["blue"]!, page: look.page }),
      control: mode === "control",
      onInput: () => {},
    })
    const leave = brain.joinDesktop(botId, { mode, close: (code, reason) => ws.close(code, reason) })
    ws.addEventListener("close", leave)
    ws.addEventListener("message", (e) => {
      const data = (e as MessageEvent).data as string | ArrayBuffer
      for (const out of session.receive(typeof data === "string" ? new TextEncoder().encode(data) : new Uint8Array(data)))
        ws.send(out)
      if (session.closed) ws.close(1011, "unsupported RFB message")
    })
    ws.send(session.greeting())
  }

  const open = new Set<PipeSocket>()
  // Returns a plain PipeSocket, not a subclass: noVNC only looks one prototype deep for the socket methods.
  const connect = function (url: string | URL): PipeSocket {
    const near = new PipeSocket(String(url))
    const far = new PipeSocket(near.url)
    far.peer = near
    near.peer = far
    open.add(near)
    const { pathname, searchParams } = new URL(near.url)
    setTimeout(() => {
      far.open()
      near.open()
      if (pathname === "/rpc") return accept(far)
      const bot = /^\/ws\/computer\/([^/]+)/.exec(pathname)?.[1]
      if (bot) return desktop(far, decodeURIComponent(bot), searchParams.get("mode") === "control" ? "control" : "view")
      far.close(1011, "Not part of this demo")
    })
    return near
  }
  Object.assign(connect, { CONNECTING: 0, OPEN: 1, CLOSING: 2, CLOSED: 3 })

  const attachment = (url: string) => brain.attachments.get(/\/api\/attachments\/([^/?#]+)/.exec(url)?.[1] ?? "")
  const blobs = new Map<string, string>()
  const local = (src: string): string => {
    if (src.includes("/api/favicon")) return NO_ICON
    const a = attachment(src)
    if (!a) return src
    let url = blobs.get(src)
    if (!url) blobs.set(src, (url = URL.createObjectURL(new Blob([a.bytes as BlobPart], { type: a.mime }))))
    return url
  }
  const real = { fetch: window.fetch, setAttribute: Element.prototype.setAttribute }
  const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src")!
  window.WebSocket = connect as unknown as typeof WebSocket
  window.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = input instanceof Request ? input.url : String(input)
    if (url.startsWith("blob:") || url.startsWith("data:")) return real.fetch(input, init)
    const a = attachment(url)
    return a
      ? new Response(a.bytes as BodyInit, { headers: { "content-type": a.mime } })
      : new Response("Not part of this demo", { status: 404 })
  }) as typeof fetch
  Object.defineProperty(HTMLImageElement.prototype, "src", {
    ...src,
    set(this: HTMLImageElement, value: string) {
      src.set!.call(this, local(String(value)))
    },
  })
  Element.prototype.setAttribute = function (name: string, value: string) {
    real.setAttribute.call(this, name, this instanceof HTMLImageElement && name === "src" ? local(String(value)) : value)
  }

  return {
    brain,
    stop: () => {
      for (const ws of open) ws.close()
      // The in-page WebSocket stays: the app may still try to reconnect while it closes, and must not reach the network.
      accept = (ws) => ws.close()
      window.fetch = real.fetch
      Element.prototype.setAttribute = real.setAttribute
      Object.defineProperty(HTMLImageElement.prototype, "src", src)
      for (const url of blobs.values()) URL.revokeObjectURL(url)
      void runtime.dispose()
    },
  }
}
