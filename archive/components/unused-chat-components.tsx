// Unused parts of packages/ui/src/primitives/chat.tsx. Code is verbatim; only the import lines were added.
import type { ReactNode } from "react"
import { cn } from "../../design-system/src/cn.ts"
import type { BubblePosition, BubbleSide } from "../../design-system/src/primitives/chat.tsx"

/** Position of item `index` in a run of `length` consecutive same-side items. */
export const groupPosition = (index: number, length: number): BubblePosition =>
  length <= 1 ? "single" : index === 0 ? "first" : index === length - 1 ? "last" : "middle"

/** Vertical stack for a transcript: bubbles stack 4 px apart within a group; new groups add margin. */
export function BubbleGroup({
  side,
  children,
  className,
}: {
  readonly side: BubbleSide
  readonly children: ReactNode
  readonly className?: string
}): ReactNode {
  return (
    <div className={cn("flex flex-col gap-1", side === "user" ? "items-end" : "items-start", className)}>
      {children}
    </div>
  )
}

export function TypingDots({ className }: { readonly className?: string }): ReactNode {
  return (
    <span className={cn("inline-flex h-7 items-center gap-1", className)} aria-label="Typing" role="status">
      <span className="size-1.5 animate-dot rounded-full bg-fg-tertiary [animation-delay:-.32s]" />
      <span className="size-1.5 animate-dot rounded-full bg-fg-tertiary [animation-delay:-.16s]" />
      <span className="size-1.5 animate-dot rounded-full bg-fg-tertiary" />
    </span>
  )
}

/** Unread count badge (danger soft). */
export function CountBadge({ count, className }: { readonly count: number; readonly className?: string }): ReactNode {
  return (
    <span
      className={cn(
        "inline-flex h-[18px] min-w-[22px] items-center justify-center rounded-full bg-danger-soft px-1.5 text-xs font-medium text-danger-fg tabular-nums hairline border-line-quaternary",
        className,
      )}
    >
      {count > 99 ? "99+" : count}
    </span>
  )
}
