import { createContext, useContext } from "react"
import type { Lang, T } from "./strings"
import type { Points } from "./points"
import { zhTime } from "./strings"

export type Route =
  // account
  | "splash" | "intro" | "login" | "loginOtp"
  | "signupPhone" | "signupOtp" | "signupPassword" | "signupMyKad" | "signupSelfie" | "signupDetails" | "signupReview"
  | "resetPhone" | "resetOtp" | "resetNew" | "resetDone"
  | "profile" | "support" | "supportForm" | "supportSent" | "supportCheck" | "supportRequest" | "terms" | "privacyPolicy" | "offer" | "autoTopup" | "autoTopupApprove" | "topupRedirect" | "topupAgent"
  | "deleteAccount" | "deleteBank" | "deletePassword" | "deleteDone"
  | "pocketSettings" | "notifSettings" | "language" | "privacy" | "changePassword" | "changePhone" | "changePhoneOtp" | "changePin"
  // buyer
  | "home" | "notifications" | "topup" | "topupDonePocket" | "topupDoneOnline"
  | "pay" | "payAmount" | "paySuccess" | "tapFail" | "codeExpired" | "cantRead"
  | "payOnline" | "payConfirm" | "payPin" | "payOnlineSuccess" | "payShowCode"
  | "activity" | "paymentDetails" | "syncDetails" | "waitingLong" | "syncing"
  // seller
  | "sellerSignIn" | "sellerSetup" | "sellerStep1" | "sellerStep2" | "sellerStep3" | "sellerStep4" | "sellerReady"
  | "sellerHome" | "receive" | "receiveCode" | "received" | "payoutS" | "payoutDone" | "sellerActivity" | "marketSummary"
  // festive money
  | "festive" | "festiveSent" | "festiveOpen"
  // transport fares
  | "fares" | "farePay" | "fareTicket"
  // across the border
  | "border" | "borderScan" | "borderConfirm" | "borderDone"
  // points
  | "points" | "pointsItem" | "voucherShow" | "pointsHelp" | "sellerVoucher"

export type TxStatus = "confirmed" | "waiting" | "failed"
export type Method = "tap" | "scan" | "duitnow" | "online" | "balance" | "fpx" | "agent"
export type Tx = {
  id: string
  kind: "payment" | "topup" | "refund" | "sale" | "payout"
  name: string
  amount: number
  /** Shown under the name, without the source, e.g. "Today, 10:12 AM" */
  when: string
  /** Group heading in History */
  day: "today" | "yesterday" | "18 Dec"
  method: Method
  from: "pocket" | "online"
  status: TxStatus
  ref: string
  date: string
  waitingDays?: number
  /** Bank used for an online banking top-up, e.g. "CIMB" */
  bank?: string
  /** Agent shop for a cash top-up */
  agent?: string
  /** Made by auto top-up or pocket auto-refill */
  auto?: boolean
  /** Where a top-up went */
  to?: "pocket" | "online"
  /** Festive money sent or received */
  gift?: { theme: string; message: string; to: string; from?: string; dir: "out" | "in"; /** Sent only: opened by the other person, or returned after 48 hours */ claim?: "open" | "opened" | "returned"; openedAt?: string }
  /** Transport fare: route, passengers and ticket number */
  fare?: { route: string; pax: number; ticket: string }
  /** Paid across the border: the foreign amount and the rate used */
  cross?: { cur: "IDR"; foreign: number; rate: number; place: string }
  /** Points used to pay part of this payment */
  ptsUsed?: number
}

/** Festive money sent to this user. Opening it within 48 hours claims it; after that it goes back to the sender. */
export type Gift = { from: string; amount: number; theme: string; /** Left out: the theme's own greeting */ message?: string; sent: string; state: "new" | "opened" | "expired" }
export const INITIAL_GIFT: Gift = { from: "Rosnah binti Abu", amount: 50, theme: "raya", sent: "22 Dec 2026, 8:30 AM", state: "new" }
/** When festive money sent at this time goes back to the sender */
export const claimBy = (sent: string) => shiftDate(sent, 48 * 60)

export type Demo = {
  online: boolean
  pocketState: "normal" | "low" | "paused"
  scan: "ok" | "expired" | "unreadable"
  tap: "ok" | "fail"
  sync: "ok" | "fail"
  buyerPays: "pocket" | "online"
  autoTopup: "ok" | "declined"
  voucherScan: "ok" | "used"
}

export type Sale = { id: string; buyer: string; amount: number; when: string; date: string; day: "today" | "yesterday" | "older"; method: "tap" | "scan" | "online"; status: TxStatus; ref?: string }
export type Note = { title: string; body?: string; tone?: "success" | "info"; onClick?: () => void }
export type Sales = { cash: number; ready: number; list: Sale[] }
export const INITIAL_SALES: Sales = {
  cash: 47,
  ready: 47,
  list: [
    { id: "s1", buyer: "89", amount: 15, when: "10:12 AM", date: "22 Dec 2026, 10:12 AM", day: "today", method: "tap", status: "waiting" },
    { id: "s2", buyer: "12", amount: 18, when: "9:40 AM", date: "22 Dec 2026, 9:40 AM", day: "today", method: "scan", status: "waiting" },
    { id: "s3", buyer: "53", amount: 12, when: "5:30 PM", date: "21 Dec 2026, 5:30 PM", day: "yesterday", method: "tap", status: "waiting" },
    // Confirmed today; the RM47.00 ready to move is from earlier days (Seller home: RM47 cash + RM79 digital = RM126)
    { id: "s5", buyer: "61", amount: 34, when: "8:15 AM", date: "22 Dec 2026, 8:15 AM", day: "today", method: "online", status: "confirmed" },
  ],
}

export type AppState = {
  lang: Lang
  t: T
  demo: Demo
  setDemo: (d: Partial<Demo>) => void
  account: "buyer" | "seller"
  setAccount: (a: "buyer" | "seller") => void
  pocket: number
  setPocket: (n: number) => void
  balance: number
  setBalance: (n: number) => void
  txs: Tx[]
  setTxs: (f: (txs: Tx[]) => Tx[]) => void
  gift: Gift
  setGift: (g: Partial<Gift>) => void
  sellerReady: boolean
  setSellerReady: (b: boolean) => void
  sales: Sales
  setSales: (s: Partial<Sales>) => void
  points: Points
  setPoints: (f: (p: Points) => Points) => void
  /** Data passed between screens */
  params: Record<string, unknown>
  route: Route
  go: (r: Route, params?: Record<string, unknown>) => void
  replace: (r: Route, params?: Record<string, unknown>) => void
  /** Go to a top-level tab and clear history */
  root: (r: Route, params?: Record<string, unknown>) => void
  back: () => void
  setLang: (l: Lang) => void
  /** Pop-down notification at the top of the phone */
  notify: (n: Note) => void
}

export const AppContext = createContext<AppState | null>(null)
export function useApp() {
  const v = useContext(AppContext)
  if (!v) throw new Error("no app")
  return v
}

export const POCKET_MAX = 250
export const OFFLINE_LIMIT = 50

export function rm(n: number) {
  return n.toLocaleString("en-MY", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
export function parseAmount(s: string) {
  const n = Number.parseFloat(s)
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0
}
/** Keep only digits and one dot with up to 2 decimals */
/** Amounts are typed like a till: digits fill from the right, so 1 → 0.01, 12 → 0.12, 123 → 1.23 */
export function cleanAmount(s: string) {
  const d = s.replace(/\D/g, "").replace(/^0+/, "").slice(0, 7)
  return d ? (Number(d) / 100).toFixed(2) : ""
}

export const INITIAL_TXS: Tx[] = [
  { id: "w1", kind: "payment", name: "Tamu Segar", amount: 15, when: "Today, 10:12 AM", day: "today", method: "tap", from: "pocket", status: "waiting", ref: "#BL-8241", date: "22 Dec 2026, 10:12 AM" },
  { id: "w2", kind: "payment", name: "Abang Rahim", amount: 12, when: "Yesterday, 4:05 PM", day: "yesterday", method: "scan", from: "pocket", status: "waiting", ref: "#BL-8236", date: "21 Dec 2026, 4:05 PM" },
  { id: "w3", kind: "payment", name: "Bot Ekspres Kapit", amount: 20, when: "Yesterday, 7:40 AM", day: "yesterday", method: "tap", from: "pocket", status: "waiting", ref: "#BL-8229", date: "21 Dec 2026, 7:40 AM" },
  { id: "h1", kind: "payment", name: "Kedai Kopi Lim", amount: 6.5, when: "10:12", day: "today", method: "tap", from: "pocket", status: "confirmed", ref: "#BL-8240", date: "22 Dec 2026, 10:12 AM" },
  { id: "h2", kind: "topup", name: "Top up pocket", amount: 50, when: "09:30", day: "today", method: "balance", from: "online", to: "pocket", status: "confirmed", ref: "BL-TU-8302", date: "22 Dec 2026, 9:30 AM" },
  { id: "h3", kind: "payment", name: "Sayur Mak Ina", amount: 12, when: "16:05", day: "yesterday", method: "scan", from: "pocket", status: "confirmed", ref: "#BL-8233", date: "21 Dec 2026, 4:05 PM" },
  { id: "h5", kind: "topup", name: "Top up online balance", amount: 100, when: "09:05", day: "18 Dec", method: "fpx", bank: "CIMB", from: "online", to: "online", status: "confirmed", ref: "BL-TU-8288", date: "18 Dec 2026, 9:05 AM" },
  { id: "h4", kind: "payment", name: "Gerai Ikan Pak Ali", amount: 8, when: "15:20", day: "18 Dec", method: "tap", from: "pocket", status: "confirmed", ref: "#BL-8201", date: "18 Dec 2026, 3:20 PM" },
]

/** Pad a typed amount to 2 decimals when the box loses focus, e.g. ".5" -> "0.50" */
export function padAmount(s: string) {
  return s.trim() === "" ? "" : parseAmount(s).toFixed(2)
}

const MONTHS: Record<string, [string, string]> = {
  Jan: ["January", "Januari"], Feb: ["February", "Februari"], Mar: ["March", "Mac"], Apr: ["April", "April"], May: ["May", "Mei"], Jun: ["June", "Jun"],
  Jul: ["July", "Julai"], Aug: ["August", "Ogos"], Sep: ["September", "September"], Oct: ["October", "Oktober"], Nov: ["November", "November"], Dec: ["December", "Disember"],
}
/** "22 Dec 2026, 10:12 AM" -> { day: "22 December", time: "10:12 AM" } (BM: "22 Disember", "10:12 PG") */
export function splitDate(date: string, lang: Lang) {
  const m = date.match(/^(\d+) (\w{3})(?: \d{4})?,? ?(.*)$/)
  if (!m) return { day: date, time: "" }
  if (lang === "zh") {
    const mi = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].indexOf(m[2]) + 1
    return { day: `${mi}月${m[1]}日`, time: zhTime(m[3]) }
  }
  const month = MONTHS[m[2]]?.[lang === "en" ? 0 : 1] ?? m[2]
  const time = lang === "en" ? m[3] : m[3].replace(" AM", " PG").replace(" PM", " PTG")
  return { day: `${m[1]} ${month}`, time }
}

/** "22 Dec 2026, 10:12 AM" moved by some minutes, in the same format */
export function shiftDate(date: string, mins: number) {
  const m = date.match(/^(\d+) (\w{3}) (\d{4}), (\d+):(\d+) (AM|PM)$/)
  if (!m) return date
  const mon = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].indexOf(m[2])
  let h = Number(m[4]) % 12 + (m[6] === "PM" ? 12 : 0)
  const d = new Date(Number(m[3]), mon, Number(m[1]), h, Number(m[5]) + mins)
  h = d.getHours()
  const mo = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][d.getMonth()]
  return `${d.getDate()} ${mo} ${d.getFullYear()}, ${h % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`
}

/** Screens that already showed their loading skeleton this session */
export const loadedOnce = new Set<string>()
/** Set when the user asks to delete their account; logging in again cancels it */
export const deletion = { pending: false }
/** Notifications marked as read this session */
export const readState = { updates: false, offers: false }
/** Auto top-up of the online balance from a bank (DuitNow AutoDebit style approval) */
export const autoTopup = { on: false, paused: false, mode: "schedule" as "schedule" | "low", freq: "monthly" as "weekly" | "monthly", day: 25, weekday: 1, below: 50, amount: 100, bank: 1, lastFailed: false }
/** Refill the no-internet pocket from the online balance whenever the phone is online */
export const pocketRefill = { on: false, below: 20, to: 100 }
export function resetAuto() {
  Object.assign(autoTopup, { on: false, paused: false, mode: "schedule", freq: "monthly", day: 25, weekday: 1, below: 50, amount: 100, bank: 1, lastFailed: false })
  Object.assign(pocketRefill, { on: false, below: 20, to: 100 })
}

export type SupportRequest = { ref: string; topic: string; date: string; status: "checking" | "resolved"; phone: string }
/** Support requests this account has sent (newest first) */
export const supportRequests: SupportRequest[] = [
  { ref: "BL-SUP-1987", topic: "topicPayment", date: "10 Dec 2026, 3:12 PM", status: "resolved", phone: "12-345 6789" },
]

/** Parse "22 Dec 2026, 10:12 AM" into a Date */
export function parseDate(date: string) {
  const m = date.match(/^(\d+) (\w{3}) (\d{4})/)
  if (!m) return new Date(2026, 11, 22)
  return new Date(Number(m[3]), ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].indexOf(m[2]), Number(m[1]))
}
/** "Today" in this prototype */
export const TODAY = new Date(2026, 11, 22)

/** Market mode session. Cash sales recorded there are listed alongside digital ones. */
export const market: { startedAt: Date | null; endedAt: Date | null; cash: { id: string; amount: number; when: string }[] } = { startedAt: null, endedAt: null, cash: [] }
export function resetMarket() { market.startedAt = null; market.endedAt = null; market.cash = [] }
