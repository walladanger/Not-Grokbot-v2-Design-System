// Stands in for node:fs in the page: the demo data reads one file, the app icon, as a sample attachment.
import icon from "../../assets/app-icons/apple-touch-icon.png"
export const readFileSync = (): Uint8Array => Uint8Array.from(atob(icon.slice(icon.indexOf(",") + 1)), (c) => c.charCodeAt(0))
