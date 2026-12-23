/* BorneoLink Points: state, earning, spending (oldest first) and refunds. */
import type { Tx } from "./store"

export type PtBatch = { id: string; pts: number; expires: string }
export type PtEventKind = "earn" | "spend" | "voucher" | "cashback" | "expire" | "refund"
export type PtEvent = { id: string; kind: PtEventKind; label: string; pts: number; date: string }
export type MyVoucher = { id: string; item: string; code: string; validUntil: string; used?: string }
export type Points = {
  batches: PtBatch[]
  /** Points that go below zero after a refund; new points fill this first */
  debt: number
  /** Points from no-internet payments that are still waiting to sync */
  pending: { txId: string; label: string; pts: number; date: string }[]
  history: PtEvent[]
  vouchers: MyVoucher[]
}

export const PTS_PER_RM = 100 // 100 points = RM1
export const NEW_EXPIRY = "30 Jun 2027" // points earned this month expire at the end of the 6th month

export const INITIAL_POINTS: Points = {
  batches: [
    { id: "b1", pts: 120, expires: "31 Dec 2026" },
    { id: "b2", pts: 520, expires: "31 Mar 2027" },
    { id: "b3", pts: 600, expires: "30 Jun 2027" },
  ],
  debt: 0,
  pending: [
    { txId: "w1", label: "Tamu Segar", pts: 15, date: "22 Dec 2026, 10:12 AM" },
    { txId: "w2", label: "Abang Rahim", pts: 12, date: "21 Dec 2026, 4:05 PM" },
    { txId: "w3", label: "Bot Ekspres Kapit", pts: 20, date: "21 Dec 2026, 7:40 AM" },
  ],
  history: [
    { id: "e1", kind: "earn", label: "Kedai Kopi Lim", pts: 6, date: "22 Dec 2026, 10:12 AM" },
    { id: "e2", kind: "earn", label: "Sayur Mak Ina", pts: 12, date: "21 Dec 2026, 4:05 PM" },
    { id: "e3", kind: "earn", label: "Gerai Ikan Pak Ali", pts: 8, date: "18 Dec 2026, 3:20 PM" },
    { id: "e4", kind: "voucher", label: "v1", pts: -200, date: "15 Dec 2026, 6:40 PM" },
    { id: "e5", kind: "voucher", label: "f2", pts: -180, date: "10 Dec 2026, 8:05 AM" },
    { id: "e6", kind: "refund", label: "Kedai Runcit Ah Seng", pts: -10, date: "5 Dec 2026, 11:30 AM" },
    { id: "e7", kind: "expire", label: "", pts: -35, date: "30 Nov 2026, 11:59 PM" },
  ],
  vouchers: [
    { id: "mv1", item: "v1", code: "BLV-7Q4K", validUntil: "14 Jan 2027" },
    { id: "mv2", item: "f2", code: "BLV-3M8D", validUntil: "9 Jan 2027", used: "20 Dec 2026, 3:12 PM" },
  ],
}

/** A refund took back points that were already spent */
export const NEGATIVE_POINTS: Points = {
  ...INITIAL_POINTS,
  batches: [],
  debt: 30,
  history: [{ id: "n1", kind: "refund", label: "Kedai Runcit Ah Seng", pts: -45, date: "22 Dec 2026, 2:10 PM" }, ...INITIAL_POINTS.history],
}

export const balanceOf = (p: Points) => p.batches.reduce((s, b) => s + b.pts, 0) - p.debt
export const pendingOf = (p: Points) => p.pending.reduce((s, x) => s + x.pts, 0)
export const rmOf = (pts: number) => Math.floor(pts) / PTS_PER_RM
/** Points a payment earns: 1 for every whole RM1 */
export const earnFor = (tx: Tx) => (tx.kind === "payment" && !tx.gift ? Math.floor(tx.amount) : 0)

export function stamp() {
  const d = new Date()
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
  return `${d.getDate()} ${d.toLocaleString("en-US", { month: "short" })} ${d.getFullYear()}, ${time}`
}

/** Add points: they pay off any debt first, then go into this month's batch. */
export function addPoints(p: Points, pts: number, event: PtEvent): Points {
  let left = pts
  let debt = p.debt
  const pay = Math.min(debt, left); debt -= pay; left -= pay
  const batches = [...p.batches]
  if (left > 0) {
    const i = batches.findIndex((b) => b.expires === NEW_EXPIRY)
    if (i >= 0) batches[i] = { ...batches[i], pts: batches[i].pts + left }
    else batches.push({ id: `b${Date.now()}`, pts: left, expires: NEW_EXPIRY })
  }
  return { ...p, batches, debt, history: [event, ...p.history] }
}

/** Take points away, oldest first (FIFO). If there aren't enough, the rest becomes debt. */
export function takePoints(p: Points, pts: number, event: PtEvent): Points {
  let left = pts
  const batches = p.batches.map((b) => ({ ...b }))
  for (const b of batches) { const use = Math.min(b.pts, left); b.pts -= use; left -= use; if (!left) break }
  return { ...p, batches: batches.filter((b) => b.pts > 0), debt: p.debt + left, history: [event, ...p.history] }
}

/** Keep points in step with payments: new payments earn (or wait for sync), synced payments release their points. */
export function syncPoints(p: Points, before: Tx[], after: Tx[]): Points {
  let next = p
  const old = new Map(before.map((x) => [x.id, x]))
  for (const tx of after) {
    const pts = earnFor(tx)
    if (!pts) continue
    const was = old.get(tx.id)
    if (!was) {
      if (tx.status === "waiting") next = { ...next, pending: [{ txId: tx.id, label: tx.name, pts, date: tx.date }, ...next.pending] }
      else if (tx.status === "confirmed") next = addPoints(next, pts, { id: `e${tx.id}`, kind: "earn", label: tx.name, pts, date: tx.date })
    } else if (was.status !== "confirmed" && tx.status === "confirmed") {
      const pend = next.pending.find((x) => x.txId === tx.id)
      if (pend) {
        next = { ...next, pending: next.pending.filter((x) => x.txId !== tx.id) }
        next = addPoints(next, pend.pts, { id: `e${tx.id}`, kind: "earn", label: tx.name, pts: pend.pts, date: stamp() })
      }
    }
  }
  return next
}

export function markVoucherUsed(p: Points, id: string): Points {
  return { ...p, vouchers: p.vouchers.map((v) => (v.id === id ? { ...v, used: stamp() } : v)) }
}
