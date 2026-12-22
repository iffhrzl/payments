import { createContext, useContext } from "react"
import type { Lang, T } from "./strings"

export type Route =
  // account
  | "splash" | "intro" | "login" | "loginOtp"
  | "signupPhone" | "signupOtp" | "signupPassword" | "signupMyKad" | "signupSelfie" | "signupDetails" | "signupReview"
  | "resetPhone" | "resetOtp" | "resetNew" | "resetDone"
  | "profile" | "lostHelp" | "lostSelfie" | "lostFrozen"
  // buyer
  | "home" | "notifications" | "topup" | "topupDonePocket" | "topupDoneOnline"
  | "pay" | "payAmount" | "paySuccess" | "tapFail" | "codeExpired" | "cantRead"
  | "payOnline" | "payConfirm" | "payPin" | "payOnlineSuccess" | "payShowCode"
  | "activity" | "paymentDetails" | "syncDetails" | "waitingLong" | "syncing" | "allConfirmed"
  // seller
  | "sellerSignIn" | "sellerSetup" | "sellerStep1" | "sellerStep2" | "sellerStep3" | "sellerStep4" | "sellerReady"
  | "sellerHome" | "receive" | "receiveCode" | "received" | "payoutS" | "payoutDone" | "sellerActivity"

export type TxStatus = "confirmed" | "waiting" | "failed"
export type Method = "tap" | "scan" | "duitnow" | "online"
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
}

export type Demo = {
  online: boolean
  pocketState: "normal" | "low" | "paused"
  scan: "ok" | "expired" | "unreadable"
  tap: "ok" | "fail"
  sync: "ok" | "fail"
  buyerPays: "pocket" | "online"
}

export type Sale = { id: string; buyer: string; amount: number; when: string; method: "tap" | "scan" | "online"; status: TxStatus }
export type Sales = { cash: number; ready: number; list: Sale[] }
export const INITIAL_SALES: Sales = {
  cash: 47,
  ready: 47,
  list: [
    { id: "s1", buyer: "89", amount: 15, when: "Today, 10:12", method: "tap", status: "waiting" },
    { id: "s2", buyer: "12", amount: 18, when: "Today, 09:40", method: "scan", status: "waiting" },
    { id: "s3", buyer: "53", amount: 12, when: "Yesterday", method: "tap", status: "waiting" },
    // Confirmed today; the RM47.00 ready to move is from earlier days (Seller home: RM47 cash + RM79 digital = RM126)
    { id: "s5", buyer: "61", amount: 34, when: "Today, 08:15", method: "online", status: "confirmed" },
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
  sellerReady: boolean
  setSellerReady: (b: boolean) => void
  sales: Sales
  setSales: (s: Partial<Sales>) => void
  /** Data passed between screens */
  params: Record<string, unknown>
  route: Route
  go: (r: Route, params?: Record<string, unknown>) => void
  replace: (r: Route, params?: Record<string, unknown>) => void
  /** Go to a top-level tab and clear history */
  root: (r: Route, params?: Record<string, unknown>) => void
  back: () => void
  setLang: (l: Lang) => void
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
export function cleanAmount(s: string) {
  // Malay keypads often type a comma for the decimal point
  const c = s.replace(/,/g, ".").replace(/[^\d.]/g, "")
  const [a, ...rest] = c.split(".")
  return rest.length ? `${a.slice(0, 5)}.${rest.join("").slice(0, 2)}` : a.slice(0, 5)
}

export const INITIAL_TXS: Tx[] = [
  { id: "w1", kind: "payment", name: "Tamu Segar", amount: 15, when: "Today, 10:12 AM", day: "today", method: "tap", from: "pocket", status: "waiting", ref: "#BL-8241", date: "22 Dec 2026, 10:12 AM" },
  { id: "w2", kind: "payment", name: "Abang Rahim", amount: 12, when: "Yesterday, 4:05 PM", day: "yesterday", method: "scan", from: "pocket", status: "waiting", ref: "#BL-8236", date: "21 Dec 2026, 4:05 PM" },
  { id: "w3", kind: "payment", name: "Bot Ekspres Kapit", amount: 20, when: "Yesterday, 7:40 AM", day: "yesterday", method: "tap", from: "pocket", status: "waiting", ref: "#BL-8229", date: "21 Dec 2026, 7:40 AM" },
  { id: "h1", kind: "payment", name: "Kedai Kopi Lim", amount: 6.5, when: "10:12", day: "today", method: "tap", from: "pocket", status: "confirmed", ref: "#BL-8240", date: "22 Dec 2026, 10:12 AM" },
  { id: "h2", kind: "topup", name: "Top up pocket", amount: 50, when: "09:30", day: "today", method: "online", from: "online", status: "confirmed", ref: "BL-TU-8302", date: "22 Dec 2026, 9:30 AM" },
  { id: "h3", kind: "payment", name: "Sayur Mak Ina", amount: 12, when: "16:05", day: "yesterday", method: "scan", from: "pocket", status: "confirmed", ref: "#BL-8233", date: "21 Dec 2026, 4:05 PM" },
  { id: "h4", kind: "payment", name: "Gerai Ikan Pak Ali", amount: 8, when: "15:20", day: "18 Dec", method: "tap", from: "pocket", status: "confirmed", ref: "#BL-8201", date: "18 Dec 2026, 3:20 PM" },
]

/** Pad a typed amount to 2 decimals when the box loses focus, e.g. ".5" -> "0.50" */
export function padAmount(s: string) {
  return s.trim() === "" ? "" : parseAmount(s).toFixed(2)
}
