import { useEffect, useState } from "react"
import { rm, splitDate, useApp } from "../store"
import type { AppState, Tx } from "../store"
import type { StringKey } from "../strings"
import { Screen } from "../layout"
import { Alert, Button, Chip, Details, IconTile, Mark, ResultHeader, Switch, Tabs, Tag } from "../ui"
import { Icon } from "../icons"
import type { IconName } from "../icons"
import { CameraView, FakeQr } from "./buyer"
import { PTS_PER_RM, balanceOf, earnFor, markVoucherUsed, pendingOf, rmOf, stamp, takePoints } from "../points"
import type { MyVoucher } from "../points"

/* ---------- catalogue (sample rewards) ---------- */

export type ItemKind = "seller" | "fare" | "cash"
export type Item = { id: string; kind: ItemKind; seller?: string; place?: string; value: number; pts: number; min?: number; fare?: "boat" | "taxi" | "bus"; title?: StringKey; banner?: boolean }
export const CATALOG: Item[] = [
  { id: "v1", banner: true, kind: "seller", seller: "Tamu Segar", place: "Kapit", value: 2, pts: 200 },
  { id: "v2", banner: true, kind: "seller", seller: "Kedai Kopi Lim", place: "Kapit", value: 2, pts: 150, title: "freeKopi" },
  { id: "v3", banner: true, kind: "seller", seller: "Kedai Runcit Ah Seng", place: "Kapit", value: 3, pts: 280, min: 20 },
  { id: "f1", banner: true, kind: "fare", seller: "Rejang Express", value: 5, pts: 450, fare: "boat" },
  { id: "f2", kind: "fare", seller: "Kapit Jetty Taxi", value: 2, pts: 180, fare: "taxi" },
  { id: "c1", banner: true, kind: "cash", value: 5, pts: 500 },
  { id: "c2", banner: true, kind: "cash", value: 10, pts: 1000 },
]
export const itemOf = (id: string) => CATALOG.find((x) => x.id === id) ?? CATALOG[0]
export function itemTitle(app: AppState, it: Item) {
  const { t } = app
  if (it.title) return t(it.title)
  if (it.kind === "cash") return t("cashbackRm", { a: rm(it.value) })
  if (it.kind === "fare") return t("fareOffRm", { a: rm(it.value) })
  return it.min ? t("offRmMin", { a: rm(it.value), m: rm(it.min) }) : t("offRm", { a: rm(it.value) })
}
const itemIcon = (it: Item): IconName => (it.kind === "cash" ? "wallet" : it.kind === "fare" ? "boat" : "receive")
/** Offer banner if there is one, otherwise the icon tile. Images live in public/img/reward-<id>.jpg */
function RewardArt({ it, size = "row" }: { it: Item; size?: "row" | "hero" }) {
  const [broken, setBroken] = useState(false)
  if (!it.banner || broken) return size === "hero" ? <IconTile icon={itemIcon(it)} size={64} iconSize={32} /> : <IconTile icon={itemIcon(it)} />
  const style = size === "hero"
    ? { width: "100%", aspectRatio: "4 / 3", borderRadius: 12 }
    : { width: 64, height: 48, borderRadius: 8, flex: "none" as const }
  return <img src={img(`reward-${it.id}.jpg`)} alt="" onError={() => setBroken(true)} style={{ ...style, objectFit: "cover", border: "1px solid var(--border-subtle)", display: "block" }} />
}
const img = (p: string) => `${import.meta.env.BASE_URL}img/${p}`
const fmt = (n: number) => n.toLocaleString("en-MY")
function longDate(date: string, app: AppState) {
  const d = splitDate(date, app.lang)
  const y = date.match(/\d{4}/)?.[0] ?? ""
  return app.lang === "zh" ? `${y}年${d.day}` : `${d.day} ${y}`
}

/** "You earn 15 points" under a receipt */
export function PointsEarned({ tx }: { tx: Tx }) {
  const app = useApp()
  const pts = earnFor(tx)
  if (!pts) return null
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: 12, borderRadius: 12, background: "var(--bg-brand-subtle)" }}>
      <Icon name="gift" size={20} color="var(--icon-brand)" />
      <span className="t-b14 c-primary" style={{ flex: 1 }}>{tx.status === "confirmed" ? app.t("youEarnPts", { n: pts }) : app.t("ptsOnTheWay", { n: pts })}</span>
    </div>
  )
}

/** Card on Home */
export function PointsCard() {
  const app = useApp()
  const { t, points } = app
  const bal = balanceOf(points)
  const soon = points.batches.find((b) => b.expires === "31 Dec 2026")
  return (
    <button type="button" onClick={() => app.go("points")} style={{ display: "flex", alignItems: "center", gap: 12, padding: 16, borderRadius: 12, border: "1px solid var(--border-subtle)", background: "var(--bg-surface)", textAlign: "left" }}>
      <IconTile icon="gift" />
      <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
        <span className="t-c12 c-secondary">{t("pointsName")}</span>
        <span className="t-b16sb c-primary">{t("nPoints", { n: fmt(bal) })}</span>
        {soon && <span className="t-c12 c-warning">{t("expireOn", { n: fmt(soon.pts), d: longDate(soon.expires, app) })}</span>}
      </span>
      <Icon name="chevron" size={20} color="var(--icon-secondary)" stroke={1.67} />
    </button>
  )
}

/* ---------- hub ---------- */

export function Points() {
  const app = useApp()
  const { t, points } = app
  const [tab, setTab] = useState(Number(app.params.tab ?? 0))
  const [cat, setCat] = useState(0)
  const bal = balanceOf(points)
  const pending = pendingOf(points)
  const soon = points.batches.find((b) => b.expires === "31 Dec 2026")
  const cats: (ItemKind | null)[] = [null, "seller", "fare", "cash"]
  const items = CATALOG.filter((x) => !cats[cat] || x.kind === cats[cat])
  const live = points.vouchers.filter((v) => !v.used)
  return (
    <Screen back title={t("pointsName")} contentStyle={{ gap: 16 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 6, padding: 16, borderRadius: 12, background: "var(--bg-brand)" }}>
        <span className="t-c12 c-on-brand" style={{ opacity: 0.8 }}>{t("yourPoints")}</span>
        <span className="t-amount-lg c-on-brand">{fmt(bal)}</span>
        <span className="t-c12 c-on-brand" style={{ opacity: 0.8 }}>{bal >= 0 ? t("worthRm", { a: rm(rmOf(bal)) }) : t("belowZero")}</span>
        {pending > 0 && <span className="t-c12sb c-on-brand">{t("pendingPts", { n: fmt(pending) })}</span>}
      </div>
      {points.debt > 0 && <Alert type="warning" title={t("negTitle", { n: fmt(points.debt) })}>{t("negText")}</Alert>}
      {soon && <Alert type="warning" title={t("expireOn", { n: fmt(soon.pts), d: longDate(soon.expires, app) })}>{t("expireText")}</Alert>}
      <Tabs tabs={[t("rewardsTab"), t("myVouchersN", { n: live.length }), t("history")]} active={tab} onChange={setTab} />
      {tab === 0 && (
        <>
          <div className="h-scroll" style={{ gap: 8 }}>
            {[t("filterAll"), t("catSellers"), t("catFares"), t("catCashback")].map((c, i) => <Chip key={i} grow={false} selected={cat === i} onClick={() => setCat(i)}>{c}</Chip>)}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {items.map((it) => {
              const short = it.pts - bal
              return (
                <button key={it.id} type="button" onClick={() => app.go("pointsItem", { id: it.id })} style={{ display: "flex", alignItems: "center", gap: 12, padding: 16, borderRadius: 12, border: "1px solid var(--border-subtle)", background: "var(--bg-surface)", textAlign: "left" }}>
                  <RewardArt it={it} />
                  <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
                    <span className="t-b14sb c-primary">{itemTitle(app, it)}</span>
                    <span className="t-c12 c-secondary">{it.kind === "cash" ? t("toOnlineBalance") : it.seller}</span>
                  </span>
                  <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 2 }}>
                    <span className="t-b14sb c-brand">{t("nPts", { n: fmt(it.pts) })}</span>
                    {short > 0 && <span className="t-c12 c-secondary">{t("needMore", { n: fmt(short) })}</span>}
                  </span>
                </button>
              )
            })}
          </div>
          <span className="t-c12 c-secondary">{t("sampleRewards")}</span>
        </>
      )}
      {tab === 1 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {points.vouchers.length ? points.vouchers.map((v) => {
            const it = itemOf(v.item)
            return (
              <button key={v.id} type="button" onClick={() => app.go("voucherShow", { id: v.id })} style={{ display: "flex", alignItems: "center", gap: 12, padding: 16, borderRadius: 12, border: "1px solid var(--border-subtle)", background: v.used ? "var(--bg-subtle)" : "var(--bg-surface)", textAlign: "left", opacity: v.used ? 0.7 : 1 }}>
                <RewardArt it={it} />
                <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
                  <span className="t-b14sb c-primary">{itemTitle(app, it)}</span>
                  <span className="t-c12 c-secondary">{it.seller} · {v.used ? t("usedOn", { d: splitDate(v.used, app.lang).day }) : t("validUntil2", { d: longDate(v.validUntil, app) })}</span>
                  <span style={{ marginTop: 4 }}>{v.used ? <Tag status="info" dot={false}>{t("usedTag")}</Tag> : <Tag status="confirmed">{t("worksOffline")}</Tag>}</span>
                </span>
                <Icon name="chevron" size={20} color="var(--icon-secondary)" stroke={1.67} />
              </button>
            )
          }) : <p className="t-b14 c-secondary" style={{ margin: 0 }}>{t("noVouchers")}</p>}
        </div>
      )}
      {tab === 2 && (
        <div style={{ display: "flex", flexDirection: "column" }}>
          {[
            ...points.pending.map((x) => ({ id: `p${x.txId}`, title: x.label, sub: `${splitDate(x.date, app.lang).day} · ${t("waitingToSync")}`, pts: x.pts, faded: true })),
            ...points.history.map((e) => ({ id: e.id, title: eventTitle(app, e.kind, e.label), sub: splitDate(e.date, app.lang).day, pts: e.pts, faded: false })),
          ].map((r) => (
            <div key={r.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: "1px solid var(--border-subtle)", opacity: r.faded ? 0.7 : 1 }}>
              <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
                <span className="t-b14sb c-primary">{r.title}</span>
                <span className="t-c12 c-secondary">{r.sub}</span>
              </span>
              <span className={`t-b14sb ${r.pts > 0 ? "c-brand" : "c-primary"}`}>{r.pts > 0 ? "+" : "−"}{fmt(Math.abs(r.pts))}</span>
            </div>
          ))}
        </div>
      )}
      <Button type="tertiary" icon="help" onClick={() => app.go("pointsHelp")}>{t("howPointsWork")}</Button>
    </Screen>
  )
}
function eventTitle(app: AppState, kind: string, label: string) {
  const { t } = app
  if (kind === "voucher") return t("claimedX", { x: itemTitle(app, itemOf(label)) })
  if (kind === "cashback") return t("cashbackRm", { a: label })
  if (kind === "expire") return t("ptsExpired")
  if (kind === "refund") return t("refundTookBack", { name: label })
  if (kind === "spend") return t("usedToPay", { name: label })
  return label
}

/* ---------- one reward ---------- */

export function PointsItem() {
  const app = useApp()
  const { t, demo, points } = app
  const it = itemOf(String(app.params.id ?? "v1"))
  const bal = balanceOf(points)
  const short = it.pts - bal
  const claim = () => {
    const ev = { id: `c${Date.now()}`, kind: it.kind === "cash" ? "cashback" as const : "voucher" as const, label: it.kind === "cash" ? rm(it.value) : it.id, pts: -it.pts, date: stamp() }
    if (it.kind === "cash") {
      app.setPoints((p) => takePoints(p, it.pts, ev))
      app.setBalance(Math.round((app.balance + it.value) * 100) / 100)
      app.notify({ title: t("cashbackDone", { a: rm(it.value) }), body: t("cashbackDoneText"), tone: "success" })
      app.back()
      return
    }
    const d = new Date(Date.now() + 30 * 86400000)
    const v: MyVoucher = { id: `mv${Date.now()}`, item: it.id, code: `BLV-${Math.random().toString(36).slice(2, 6).toUpperCase()}`, validUntil: `${d.getDate()} ${d.toLocaleString("en-US", { month: "short" })} ${d.getFullYear()}` }
    app.setPoints((p) => ({ ...takePoints(p, it.pts, ev), vouchers: [v, ...p.vouchers] }))
    app.notify({ title: t("voucherSaved"), body: t("voucherSavedText"), tone: "success" })
    app.replace("voucherShow", { id: v.id, fresh: v })
  }
  return (
    <Screen
      back
      title={it.kind === "cash" ? t("catCashback") : t("rewardTitle")}
      contentStyle={{ gap: 20 }}
      actions={<Button disabled={short > 0 || !demo.online} onClick={claim}>{it.kind === "cash" ? t("moveForPts", { a: rm(it.value), n: fmt(it.pts) }) : t("claimForPts", { n: fmt(it.pts) })}</Button>}
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, textAlign: "center" }}>
        <RewardArt it={it} size="hero" />
        <span className="t-h3 c-primary">{itemTitle(app, it)}</span>
        <span className="t-b14 c-secondary">{it.kind === "cash" ? t("toOnlineBalance") : `${it.seller}${it.place ? ` · ${it.place}` : ""}`}</span>
        <div style={{ display: "flex", justifyContent: "center" }}><Tag status="info" dot={false}>{t("nPts", { n: fmt(it.pts) })}</Tag></div>
      </div>
      {!demo.online && <Alert type="offline" title={t("claimNeedsNet")}>{t("claimNeedsNetText")}</Alert>}
      {short > 0 && demo.online && <Alert type="info">{t("needMoreText", { n: fmt(short) })}</Alert>}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span className="t-b16sb c-primary">{t("howItWorks")}</span>
        {(it.kind === "cash" ? [t("cashStep1", { a: rm(it.value) }), t("cashStep2")] : it.kind === "fare" ? [t("fareStep1"), t("fareStep2"), t("voucherStep3")] : [t("vStep1"), t("vStep2"), t("voucherStep3")]).map((s, i) => (
          <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
            <span className="t-c12sb c-brand" style={{ width: 24, height: 24, borderRadius: 12, background: "var(--bg-brand-subtle)", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>{i + 1}</span>
            <span className="t-b14 c-primary">{s}</span>
          </div>
        ))}
      </div>
      {it.kind !== "cash" && <span className="t-c12 c-secondary">{t("voucherTerms")}</span>}
    </Screen>
  )
}

/* ---------- a saved voucher ---------- */

export function VoucherShow() {
  const app = useApp()
  const { t, points } = app
  const v = points.vouchers.find((x) => x.id === app.params.id) ?? (app.params.fresh as MyVoucher) ?? points.vouchers[0]
  const it = itemOf(v.item)
  return (
    <Screen back title={t("voucherTitle")} contentStyle={{ gap: 16 }} actions={<Button onClick={() => app.back()}>{t("done")}</Button>}>
      <div style={{ display: "flex", flexDirection: "column", borderRadius: 16, overflow: "hidden", border: "1px solid var(--border-subtle)", background: "var(--bg-surface)", opacity: v.used ? 0.6 : 1 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4, padding: 16, background: "var(--bg-brand)" }}>
          <span className="t-c12 c-on-brand" style={{ opacity: 0.8 }}>{it.seller}{it.place ? ` · ${it.place}` : ""}</span>
          <span className="t-h3 c-on-brand">{itemTitle(app, it)}</span>
          <span className="t-c12 c-on-brand" style={{ opacity: 0.8 }}>{v.used ? t("usedOn", { d: splitDate(v.used, app.lang).day }) : t("validUntil2", { d: longDate(v.validUntil, app) })}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "20px 16px" }}>
          <FakeQr size={160} seed={v.code.charCodeAt(4) + v.code.charCodeAt(5)} />
          <span className="t-b16sb c-primary" style={{ letterSpacing: 2 }}>{v.code}</span>
          {v.used ? <Tag status="info" dot={false}>{t("usedTag")}</Tag> : <Tag status="confirmed">{t("worksOffline")}</Tag>}
        </div>
      </div>
      {!v.used && <Alert type="info" title={it.kind === "fare" ? t("fareVoucherHow") : t("sellerVoucherHow")}>{it.kind === "fare" ? t("fareVoucherHowText") : t("sellerVoucherHowText")}</Alert>}
    </Screen>
  )
}

/* ---------- how points work ---------- */

export function PointsHelp() {
  const app = useApp()
  const { t } = app
  const rows: [IconName, StringKey, StringKey][] = [
    ["gift", "helpEarnT", "helpEarn"],
    ["offline", "helpOfflineT", "helpOffline"],
    ["receive", "helpSpendT", "helpSpend"],
    ["calendar", "helpExpireT", "helpExpire"],
    ["back", "helpRefundT", "helpRefund"],
  ]
  return (
    <Screen back title={t("howPointsWork")} contentStyle={{ gap: 20 }}>
      {rows.map(([icon, ti, tx]) => (
        <div key={ti} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
          <IconTile icon={icon} />
          <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span className="t-b16sb c-primary">{t(ti)}</span>
            <span className="t-b14 c-secondary">{t(tx, { n: PTS_PER_RM })}</span>
          </span>
        </div>
      ))}
    </Screen>
  )
}

/* ---------- pay with points (used on confirm screens) ---------- */

export function UsePoints({ amount, on, onChange }: { amount: number; on: boolean; onChange: (v: boolean) => void }) {
  const app = useApp()
  const { t, points, demo } = app
  const bal = Math.max(0, balanceOf(points))
  const use = Math.min(Math.floor(amount * PTS_PER_RM), bal)
  const off = !demo.online || use <= 0
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: 16, borderRadius: 12, border: "1px solid var(--border-subtle)", opacity: off ? 0.6 : 1 }}>
      <Icon name="gift" size={20} color="var(--icon-brand)" />
      <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
        <span className="t-b14sb c-primary">{t("usePoints")}</span>
        <span className="t-c12 c-secondary">{off ? (demo.online ? t("noPointsYet") : t("pointsNeedNet")) : t("usePointsText", { n: fmt(use), a: rm(rmOf(use)) })}</span>
      </span>
      <Switch on={on && !off} onChange={(v) => !off && onChange(v)} label={t("usePoints")} />
    </div>
  )
}
export function pointsToUse(app: AppState, amount: number) {
  return Math.min(Math.floor(amount * PTS_PER_RM), Math.max(0, balanceOf(app.points)))
}

/* ---------- seller: scan a voucher ---------- */

export function SellerVoucher() {
  const app = useApp()
  const { t, demo } = app
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (done) return
    const id = setTimeout(() => setDone(true), 2400)
    return () => clearTimeout(id)
  }, [done])
  if (!done)
    return (
      <Screen back title={t("scanVoucher")} contentStyle={{ gap: 16 }}>
        <CameraView height={380} onTap={() => setDone(true)} />
        <span className="t-b14sb c-primary">{t("scanVoucherHint")}</span>
        <span className="t-c12 c-secondary">{t("scanVoucherOffline")}</span>
      </Screen>
    )
  const used = demo.voucherScan === "used"
  return (
    <Screen bar={false} contentStyle={{ padding: "64px 16px 8px", gap: 20 }} actions={<Button onClick={() => app.back()}>{t("done")}</Button>}>
      {used ? (
        <ResultHeader type="error" title={t("voucherUsedTitle")}>{t("voucherUsedText")}</ResultHeader>
      ) : (
        <>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, textAlign: "center" }}>
            <Mark />
            <span className="t-h2 c-primary">{t("voucherAccepted")}</span>
            <span className="t-amount c-brand">{t("offRm", { a: rm(2) })}</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", background: "var(--bg-surface)", borderRadius: 12, padding: "4px 16px", border: "1px solid var(--border-subtle)" }}>
            <Details tight rows={[[t("voucherCode"), "BLV-7Q4K"], [t("paidBy"), t("buyerMasked", { n: "89" })], [t("youGetBack"), "RM2.00"]]} />
          </div>
          <Alert type="info" title={t("chargeLess")}>{demo.online ? t("chargeLessText") : t("chargeLessOffline")}</Alert>
        </>
      )}
    </Screen>
  )
}
