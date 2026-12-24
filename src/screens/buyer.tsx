import { useEffect, useId, useState } from "react"
import type { ReactNode } from "react"
import { OFFLINE_LIMIT, POCKET_MAX, pocketRefill, cleanAmount, padAmount, parseAmount, parseDate, readState, rm, shiftDate, splitDate, useApp } from "../store"
import type { AppState, Tx } from "../store"
import { Centered, Heading, Screen } from "../layout"
import { Alert, Button, Card, Chip, Details, IconTile, Link, List, Mark, PaymentOption, ProgressBar, ResultHeader, Segmented, Sheet, DateFilter, HomeSkeleton, ListSkeleton, Tabs, Tag, TextField, Timeline, TxRow, useFirstLoad } from "../ui"
import type { DateRange, Step } from "../ui"
import { inRange } from "../ui"
import { Icon } from "../icons"
import { PointsCard, PointsEarned, UsePoints, pointsToUse } from "./points"
import { takePoints } from "../points"
import type { IconName } from "../icons"
import { useCountdown } from "./account"
import { autoRowText } from "./auto"
import { zhTime } from "../strings"
import { GiftCard, claimByText } from "./festive"

const img = (p: string) => `${import.meta.env.BASE_URL}img/${p}`

/* ---------- helpers ---------- */

export function source(app: AppState, tx: Tx) {
  return tx.from === "pocket" ? app.t("noInternetPocket") : app.t("onlineBalance")
}
export function methodLabel(app: AppState, m: Tx["method"], bank?: string) {
  const t = app.t
  if (m === "tap") return t("tapPhones")
  if (m === "scan") return t("scanCode")
  if (m === "duitnow") return t("duitnowQr")
  if (m === "balance") return t("fromOnlineBalance")
  if (m === "agent") return t("cashAgent")
  return bank ? `${t("onlineBanking")} – ${bank}` : t("onlineBanking")
}
/** The demo "paused" state shows one payment that has waited 5 days */
/** Top-up names follow the chosen language; seller names stay as they are */
export function txName(app: AppState, tx: Tx) {
  if (tx.gift && tx.kind === "refund") return app.t("giftBackName", { name: tx.gift.to })
  if (tx.gift) return tx.gift.dir === "out" ? app.t("festiveTo", { name: tx.gift.to }) : app.t("festiveFrom", { name: tx.gift.from ?? tx.name })
  if (tx.kind !== "topup") return tx.name
  if (tx.to === "online") return tx.auto ? app.t("autoTopupName") : app.t("topUpOnlineName")
  return tx.auto ? app.t("refillName") : app.t("topUpPocket")
}
export function viewTx(app: AppState, tx: Tx): Tx {
  if (tx.id === "w3" && tx.status === "waiting" && app.demo.pocketState === "paused") return { ...tx, when: "18 Dec, 7:40 AM", waitingDays: 5 }
  return tx
}
function statusLabel(app: AppState, tx: Tx) {
  if (tx.status === "failed") return app.t("didntSync")
  if (tx.status === "waiting") return tx.waitingDays ? app.t("waitingDays", { n: tx.waitingDays }) : app.t("waitingToSync")
  if (tx.kind === "refund") return app.t("giftReturned")
  if (tx.gift?.claim) return app.t(tx.gift.claim === "open" ? "giftNotOpened" : tx.gift.claim === "opened" ? "giftOpened" : "giftReturned")
  return tx.kind === "topup" ? app.t("added") : app.t("paid")
}
/** Tag colour: festive money nobody has opened yet looks like something still waiting */
const tone = (tx: Tx) => (tx.gift?.claim === "open" ? "waiting" : tx.status)
function sign(tx: Tx) {
  return tx.kind === "topup" || tx.kind === "refund" ? "+ RM" : "– RM"
}
function openTx(app: AppState, tx: Tx) {
  if (tx.status === "failed") return app.go("syncDetails")
  if (tx.waitingDays && tx.waitingDays > 4) return app.go("waitingLong", { tx })
  app.go("paymentDetails", { tx })
}
export function Row({ tx, withSource = true }: { tx: Tx; withSource?: boolean }) {
  const app = useApp()
  const v = viewTx(app, tx)
  const when = v.day === "today" && withSource && !v.when.startsWith("Today") ? `${app.t("today")}, ${v.when}` : v.when
  return (
    <TxRow
      name={txName(app, v)}
      meta={(withSource ? `${localWhen(app, when)} · ${v.kind === "topup" ? app.t("onlineBalance") : source(app, v)}` : `${v.when} · ${methodLabel(app, v.method, v.bank)}`) + (v.cross ? ` · Rp ${v.cross.foreign.toLocaleString("id-ID")}` : "")}
      amount={`${sign(v)}${rm(v.amount)}`}
      status={tone(v)}
      statusLabel={statusLabel(app, v)}
      onClick={() => openTx(app, v)}
    />
  )
}
function localWhen(app: AppState, s: string) {
  if (app.lang === "en") return s
  if (app.lang === "zh") return zhTime(s.replace("Today, ", app.t("today") + " ").replace("Yesterday, ", app.t("yesterday") + " "))
  return s.replace("Today", app.t("today")).replace("Yesterday", app.t("yesterday")).replace(/ AM/g, " PG").replace(/ PM/g, " PTG")
}

export function nowStamp() {
  const d = new Date()
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(/\s/g, " ")
  return { when: `Today, ${time}`, date: `${d.getDate()} ${d.toLocaleString("en-US", { month: "short" })} ${d.getFullYear()}, ${time}` }
}
let seq = 8300
export function newRef(prefix = "#BL-") {
  seq += 7
  return `${prefix}${seq}`
}

function Receipt({ rows, amount }: { rows: [ReactNode, ReactNode][]; amount: number }) {
  const { t } = useApp()
  return (
    <div style={{ display: "flex", flexDirection: "column", background: "var(--bg-surface)", borderRadius: 12, padding: "4px 16px" }}>
      {[...rows, [t("amount"), <span className="t-amount c-brand">RM{rm(amount)}</span>] as [ReactNode, ReactNode]].map(([k, v], i, all) => (
        <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "8px 0", borderBottom: i < all.length - 1 ? "1px solid var(--border-subtle)" : 0 }}>
          <span className="t-b14 c-secondary">{k}</span>
          <span className="t-b14sb c-primary" style={{ textAlign: "right" }}>{v}</span>
        </div>
      ))}
    </div>
  )
}

function share(text: string) {
  if (navigator.share) navigator.share({ title: "BorneoLink receipt", text }).catch(() => {})
}

/* ---------- home ---------- */

export function Home() {
  const app = useApp()
  const { t, demo } = app
  const paused = demo.pocketState === "paused"
  const low = !paused && app.pocket < 10
  const recent = app.txs.filter((x) => x.kind === "payment").slice(0, 2)
  const loading = useFirstLoad("home", demo.online)
  if (loading) return <Screen nav="home" gradient contentStyle={{ gap: 12 }}><HomeSkeleton /></Screen>
  return (
    <Screen nav="home" gradient contentStyle={{ gap: 12 }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span className="t-h4 c-primary">{t("hi", { name: "Iffah" })}</span>
          {!demo.online && (
            <span className="t-c12 c-secondary" style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <Icon name="offline" size={14} color="var(--icon-secondary)" />
              {t("noInternet")}
            </span>
          )}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" aria-label={t("notifications")} onClick={() => app.go("notifications")} style={{ position: "relative", width: 40, height: 40, borderRadius: 20, background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon name="bell" size={20} color="var(--icon-primary)" />
            {(app.gift.state === "new" || !(readState.updates && readState.offers)) && <span style={{ position: "absolute", top: 6, right: 7, width: 10, height: 10, borderRadius: 5, background: "var(--action-danger)", border: "2px solid var(--bg-surface)" }} />}
          </button>
          <button type="button" aria-label={demo.online ? t("profileOnline") : t("profileOffline")} onClick={() => app.root("profile")} className="t-b14sb c-brand" style={{ position: "relative", width: 40, height: 40, borderRadius: 999, background: "var(--bg-brand-subtle)", border: 0 }}>
            IR
            <span aria-hidden="true" style={{ position: "absolute", right: -1, bottom: -1, width: 12, height: 12, borderRadius: 6, background: demo.online ? "var(--icon-success)" : "var(--icon-disabled)", border: "2px solid var(--bg-surface)" }} />
          </button>
        </div>
      </div>

      {paused && (
        <>
          <Alert type="warning" title={t("pocketPausedTitle")}>{t("pocketPausedAlert")}</Alert>
          <div><Button type="tertiary" size="small" full={false} onClick={() => app.root("activity")} style={{ padding: 0 }}>{t("seeWaiting")}</Button></div>
        </>
      )}
      {low && <Alert type="warning" title={t("pocketLowTitle")}>{t("pocketLowText", { a: rm(app.pocket) })}</Alert>}

      <div style={{ display: "flex", flexDirection: "column", gap: 4, padding: 16, borderRadius: 12, background: "var(--bg-brand)" }}>
        <span className="t-c12 c-on-brand" style={{ opacity: 0.8 }}>{t("totalBalance")}</span>
        <span className="t-amount-lg c-on-brand">RM{rm(app.balance)}</span>
        <span className="t-c12 c-on-brand" style={{ opacity: 0.8 }}>{demo.online ? t("useWithInternet") : t("needsInternetUpdated")}</span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: 16, borderRadius: 12, background: "var(--bg-accent)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <span className="t-c12sb c-on-accent">{t("noInternetPocket")}</span>
            <span className="t-amount c-on-accent">RM{rm(app.pocket)}</span>
          </div>
          {paused ? <Tag status="waiting">{t("paused")}</Tag> : <Tag status="info">{t("readyToUse")}</Tag>}
        </div>
        <span className="t-c12 c-on-accent">
          {paused ? t("pocketPausedText", { a: rm(app.pocket) }) : demo.online ? t("pocketSetAside", { a: rm(app.pocket) }) : t("pocketNoInternet")}
        </span>
        <div style={{ display: "flex", gap: 12 }}>
          <Button type="secondary" icon="topUp" onClick={() => app.root("topup")} style={{ flex: 1 }}>{t("addMoney")}</Button>
          <Button icon="pay" disabled={paused} onClick={() => app.go("pay")} style={{ flex: 1 }}>{t("pay")}</Button>
        </div>
      </div>

      <PointsCard />

      <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span className="t-b16sb c-primary">{t("services")}</span>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
          <button type="button" onClick={() => app.go("festive")} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, padding: "8px 4px", border: 0, borderRadius: 12, background: "transparent" }}>
            <span style={{ width: 48, height: 48, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-brand-subtle)" }}>
              <Icon name="envelope" size={24} color="var(--icon-brand)" />
            </span>
            <span className="t-c12 c-primary" style={{ textAlign: "center" }}>{t("festiveMoney")}</span>
          </button>
          <button type="button" onClick={() => app.go("fares")} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, padding: "8px 4px", border: 0, borderRadius: 12, background: "transparent" }}>
            <span style={{ width: 48, height: 48, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-brand-subtle)" }}>
              <Icon name="boat" size={24} color="var(--icon-brand)" />
            </span>
            <span className="t-c12 c-primary" style={{ textAlign: "center" }}>{t("payFare")}</span>
          </button>
          <button type="button" onClick={() => app.go("border")} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, padding: "8px 4px", border: 0, borderRadius: 12, background: "transparent" }}>
            <span style={{ width: 48, height: 48, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-brand-subtle)" }}>
              <Icon name="globe" size={24} color="var(--icon-brand)" />
            </span>
            <span className="t-c12 c-primary" style={{ textAlign: "center" }}>{t("acrossBorder")}</span>
          </button>
        </div>
      </section>

      <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span className="t-b16sb c-primary">{t("offersForYou")}</span>
          <Link small onClick={() => app.go("notifications", { tab: 1 })}>{t("viewAll")}</Link>
        </div>
        <div className="h-scroll">
          {["promo-first-tap", "promo-tamu", "promo-topup"].map((p, i) => (
            <button key={p} type="button" aria-label={t(OFFERS[i].title)} onClick={() => app.go("offer", { id: i })} style={{ width: 196, height: 110, borderRadius: 12, overflow: "hidden", border: 0, padding: 0 }}>
              <img src={img(`${p}.jpg`)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </button>
          ))}
        </div>
      </section>

      <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span className="t-b16sb c-primary">{t("recentPayments")}</span>
          <Link small onClick={() => app.root("activity", { tab: 1 })}>{t("viewAll")}</Link>
        </div>
        <List>{recent.map((x) => <Row key={x.id} tx={x} />)}</List>
      </section>
    </Screen>
  )
}

/* ---------- notifications ---------- */

export function Notifications() {
  const app = useApp()
  const { t } = app
  const [tab, setTab] = useState(Number(app.params.tab ?? 0))
  const [read, setRead] = useState({ ...readState })
  const loading = useFirstLoad("notifications", app.demo.online)
  const updates: [IconName, string, string, string, boolean, boolean?][] = [
    ["briefcase", t("n1Title"), t("n1Text"), "2h", !read.updates],
    ["pay", t("n2Title"), t("n2Text"), "1d", !read.updates],
    ["calendar", t("n3Title"), t("n3Text"), "3d", false],
    ["warning", t("n4Title"), t("n4Text"), "5d", false, true],
    ["lock", t("n5Title"), t("n5Text"), "1w", false],
  ]
  const offers: [string, string, string, string, boolean][] = [
    ["promo-first-tap", t("o1Title"), t("o1Text"), t("o1Meta"), !read.offers],
    ["promo-tamu", t("o2Title"), t("o2Text"), t("o2Meta"), false],
    ["promo-topup", t("o3Title"), t("o3Text"), t("o3Meta"), false],
  ]
  return (
    <Screen
      back
      title={t("notifications")}
      trailing={
        <button type="button" aria-label={t("notifSettings")} onClick={() => app.go("notifSettings")} style={{ width: 40, height: 40, border: 0, background: "none", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon name="settings" size={24} color="var(--icon-primary)" />
        </button>
      }
    >
      <Tabs tabs={[t("updates"), t("offers")]} active={tab} onChange={setTab} />
      {loading ? (
        <ListSkeleton rows={5} icon heading={false} />
      ) : (
      <>
      {((tab === 0 && !read.updates) || (tab === 1 && !read.offers)) && (
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: -8 }}>
          <Link small onClick={() => { const k = tab === 0 ? "updates" : "offers"; readState[k] = true; setRead({ ...readState }) }}>{t("markAllRead")}</Link>
        </div>
      )}
      {tab === 0 ? (
        <div style={{ display: "flex", flexDirection: "column" }}>
          {app.gift.state !== "opened" && (
            <button type="button" onClick={() => app.go("festiveOpen")} style={{ display: "flex", gap: 12, padding: "16px 0", border: 0, borderBottom: "1px solid var(--border-subtle)", background: "none", textAlign: "left", alignItems: "flex-start" }}>
              <IconTile icon="envelope" iconSize={20} />
              <span style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
                <span className="t-b14sb c-primary">{app.gift.state === "new" ? t("youGotEnvelope", { name: app.gift.from }) : t("giftExpired", { name: app.gift.from })}</span>
                <span className="t-c12 c-secondary">{app.gift.state === "new" ? t("giftOpenByLong", { d: claimByText(app, app.gift.sent), name: app.gift.from }) : t("giftExpiredText", { name: app.gift.from })}</span>
              </span>
              {app.gift.state === "new" && <span style={{ width: 8, height: 8, borderRadius: 4, background: "var(--action-accent)", marginTop: 6, flex: "none", outline: "1px solid var(--border-accent)" }} />}
            </button>
          )}
          {updates.map(([icon, title, text, time, unread, warn]) => (
            <div key={title} style={{ display: "flex", gap: 12, padding: "16px 0", borderBottom: "1px solid var(--border-subtle)", alignItems: "flex-start" }}>
              <IconTile icon={icon} tone={warn ? "warning" : "brand-subtle"} iconSize={20} />
              <div style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                  <span className="t-b14sb c-primary">{title}</span>
                  <span className="t-c10 c-tertiary">{time}</span>
                </div>
                <span className="t-c12 c-secondary">{text}</span>
              </div>
              {unread && <span style={{ width: 8, height: 8, borderRadius: 4, background: "var(--action-accent)", marginTop: 6, flex: "none", outline: "1px solid var(--border-accent)" }} />}
            </div>
          ))}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {offers.map(([p, title, text, meta, isNew], i) => (
            <div key={p} onClick={() => app.go("offer", { id: i })} style={{ display: "flex", gap: 12, padding: 12, borderRadius: 12, background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", cursor: "pointer" }}>
              <img src={img(`${p}.jpg`)} alt="" style={{ width: 120, height: 67, borderRadius: 8, objectFit: "cover", flex: "none" }} />
              <div style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                  <span className="t-b14sb c-primary">{title}</span>
                  {isNew && <Tag status="info">{t("newTag")}</Tag>}
                </div>
                <span className="t-c12 c-secondary">{text}</span>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span className="t-c10 c-tertiary">{meta}</span>
                  <Link small onClick={() => app.go("offer", { id: i })}>{t("seeDetails")}</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      </>
      )}
    </Screen>
  )
}

/* ---------- top up ---------- */

export function TopUp() {
  const app = useApp()
  const { t, demo } = app
  const [tab, setTab] = useState(Number(app.params.tab ?? 0))
  const room = Math.max(0, POCKET_MAX - app.pocket)
  const [pocketAmt, setPocketAmt] = useState(room >= 50 ? "50.00" : room.toFixed(2))
  const [onlineStr, setOnlineStr] = useState("50.00")
  const onlineAmt = parseAmount(onlineStr)
  const onlineErr = onlineStr && onlineAmt < 10 ? t("onlineMin") : onlineAmt > 1000 ? t("onlineMax") : ""
  const [via, setVia] = useState<"fpx" | "agent" | null>(null)
  const [bank, setBank] = useState<number | null>(null)
  const [agent, setAgent] = useState<number | null>(null)
  const [open, setOpen] = useState<"fpx" | "agent" | null>(null)
  const [searching, setSearching] = useState(false)
  const [q, setQ] = useState("")
  const pickBank = (i: number) => { setBank(i); setAgent(null); setVia("fpx") }
  const pickAgent = (i: number) => { setAgent(i); setBank(null); setVia("agent"); setSearching(false); setQ("") }
  const toggle = (k: "fpx" | "agent") => setOpen(open === k ? null : k)
  const shown = agent !== null && agent >= NEARBY ? [agent, ...AGENTS.slice(0, NEARBY).map((_, i) => i)] : AGENTS.slice(0, NEARBY).map((_, i) => i)
  const ql = q.trim().toLowerCase()
  const results = AGENTS.map((g, i) => [g, i] as const).filter(([g, i]) => (ql ? `${g.name} ${g.town}`.toLowerCase().includes(ql) : i >= NEARBY))
  const off = !demo.online
  const a = parseAmount(pocketAmt)
  const pocketErr = a > room ? t("pocketFull", { a: rm(room) }) : a > app.balance ? t("notEnoughOnline", { a: rm(app.balance) }) : ""
  const autoLink = (title: string, value: string, onClick: () => void) => (
    <button type="button" onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderRadius: 12, border: "1px solid var(--border-subtle)", background: "var(--bg-surface)", textAlign: "left", width: "100%" }}>
      <Icon name="calendar" size={20} color="var(--icon-brand)" />
      <span style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1, minWidth: 0 }}>
        <span className="t-b14sb c-primary">{title}</span>
        <span className="t-c12 c-secondary">{value}</span>
      </span>
      <Icon name="chevron" size={20} color="var(--icon-secondary)" stroke={1.67} />
    </button>
  )
  const offlineAlert = <Alert type="offline" title={t("needInternetTopUp")}>{t("needInternetTopUpText", { a: rm(app.pocket) })}</Alert>

  const head = (title: string, text: string) => (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <span className="t-h4 c-primary">{title}</span>
        {off ? <Tag status="offline">{t("noInternet")}</Tag> : <Tag status="confirmed">{t("online")}</Tag>}
      </div>
      <span className="t-b14 c-secondary">{text}</span>
    </div>
  )

  const pocketTab = (
    <>
      {head(t("fillPocket"), t("fillPocketText"))}
      {off && offlineAlert}
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderRadius: 12, border: "1px solid var(--border-default)", background: off ? "var(--bg-disabled)" : "var(--bg-surface)" }}>
        <span style={{ width: 40, height: 40, borderRadius: 8, background: off ? "var(--bg-subtle)" : "var(--bg-brand-subtle)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon name="wallet" size={24} color={off ? "var(--icon-disabled)" : "var(--icon-brand)"} />
        </span>
        <span style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1 }}>
          <span className={`t-c12 ${off ? "c-disabled" : "c-secondary"}`}>{t("from")}</span>
          <span className={`t-b14sb ${off ? "c-disabled" : "c-primary"}`}>{t("onlineBalance")}</span>
        </span>
        {!off && <span className="t-c12sb c-brand">{t("available", { a: rm(app.balance) })}</span>}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span className={`t-c12sb ${off ? "c-disabled" : "c-primary"}`}>{t("chooseAmount")}</span>
        <div style={{ display: "flex", gap: 8 }}>
          {[20, 50, 100].map((v) => (
            <Chip key={v} disabled={off} faded={!off && v > room} selected={!off && a === v} onClick={() => setPocketAmt(v.toFixed(2))}>RM{rm(v)}</Chip>
          ))}
        </div>
      </div>
      <TextField
        label={t("orType")}
        prefix="RM"
        value={off ? "" : pocketAmt}
        placeholder="0.00"
        onChange={(v) => setPocketAmt(cleanAmount(v))}
        onBlur={() => setPocketAmt(padAmount(pocketAmt))}
        inputMode="decimal"
        disabled={off}
        error={!off && pocketErr ? pocketErr : undefined}
        helper={off ? t("availableOnline") : app.balance < room ? t("pocketCanAddBalance", { a: rm(app.balance) }) : t("pocketHolds", { a: rm(room) })}
      />
      {!off && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", borderRadius: 8, background: "var(--bg-brand-subtle)" }}>
          <span className="t-b14 c-primary">{t("pocketAfterAdding")}</span>
          <span className="t-b16sb c-brand">RM{rm(app.pocket + (pocketErr ? 0 : a))}</span>
        </div>
      )}
      {autoLink(t("refillTitle"), pocketRefill.on ? t("refillRowOn", { a: rm(pocketRefill.below) }) : t("refillRowOff"), () => app.go("pocketSettings"))}
    </>
  )

  const onlineTab = (
    <>
      {head(t("addOnline"), t("addOnlineText"))}
      {off && <Alert type="offline" title={t("needInternetTopUp")}>{t("availableOnline")}</Alert>}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span className={`t-c12sb ${off ? "c-disabled" : "c-primary"}`}>{t("chooseAmount")}</span>
        {[[20, 50, 100], [150, 200, 250]].map((row, i) => (
          <div key={i} style={{ display: "flex", gap: 8 }}>
            {row.map((v) => <Chip key={v} disabled={off} selected={!off && onlineAmt === v} onClick={() => setOnlineStr(v.toFixed(2))}>RM{v}</Chip>)}
          </div>
        ))}
      </div>
      <TextField label={t("orType")} prefix="RM" value={onlineStr} onChange={(v) => setOnlineStr(cleanAmount(v))} inputMode="numeric" disabled={off} error={onlineErr || undefined} helper={onlineErr ? undefined : t("onlineAmountHint")} />
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span className={`t-c12sb ${off ? "c-disabled" : "c-primary"}`}>{t("payWith")}</span>
        <ExpandOption icon="fpx" whiteIcon title={t("onlineBanking")} description={t("onlineBankingText")} picked={via === "fpx" && bank !== null ? BANKS[bank].name : undefined} open={!off && open === "fpx"} disabled={off} onToggle={() => toggle("fpx")}>
          {BANKS.map((b, i) => <PickRow key={b.id} lead={<BankLogo b={b} />} name={b.name} picked={bank === i} onClick={() => pickBank(i)} />)}
        </ExpandOption>
        <ExpandOption icon="payout" title={t("cashAgent")} description={t("cashAgentText")} picked={via === "agent" && agent !== null ? AGENTS[agent].name : undefined} open={!off && open === "agent"} disabled={off} onToggle={() => toggle("agent")}>
          <span className="t-c12sb c-secondary" style={{ paddingTop: 12 }}>{t("nearbyAgents")}</span>
          {shown.map((i) => <AgentRow key={i} i={i} picked={agent === i} onClick={() => pickAgent(i)} />)}
          {!searching ? (
            <button type="button" onClick={() => setSearching(true)} className="t-c12sb c-link" style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: 0, padding: "12px 0" }}>
              <Icon name="search" size={16} />
              {t("searchAgent")}
            </button>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", paddingTop: 12 }}>
              <TextField label={t("searchAgentLabel")} value={q} onChange={setQ} placeholder={t("searchAgentPlaceholder")} trailing={q ? "close" : "search"} onTrailing={() => (q ? setQ("") : setSearching(false))} autoFocus />
              {results.length ? results.map(([, i]) => <AgentRow key={i} i={i} picked={agent === i} onClick={() => pickAgent(i)} />) : <span className="t-c12 c-secondary" style={{ padding: "12px 0" }}>{t("noAgents", { q })}</span>}
            </div>
          )}
        </ExpandOption>
      </div>
      {!off && autoLink(t("autoTopup"), autoRowText(app), () => app.go("autoTopup"))}
    </>
  )

  const actions =
    tab === 0 ? (
      <Button
        disabled={off || !a || !!pocketErr}
        onClick={() => {
          app.setPocket(Math.round((app.pocket + a) * 100) / 100)
          app.setBalance(Math.round((app.balance - a) * 100) / 100)
          const s = nowStamp()
          app.setTxs((txs) => [{ id: `t${Date.now()}`, kind: "topup", name: t("topUpPocket"), amount: a, when: s.when.replace("Today, ", ""), day: "today", method: "balance", from: "online", to: "pocket", status: "confirmed", ref: "BL-TU-8302", date: s.date }, ...txs])
          app.go("topupDonePocket", { amount: a, date: s.date })
        }}
      >
        {t("addToPocket", { a: rm(off ? 50 : a || 0) })}
      </Button>
    ) : (
      <>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span className="t-b14 c-secondary">{t("total")}</span>
          <span className="t-amount c-primary">RM{rm(onlineAmt)}</span>
        </div>
        <Button
          disabled={off || !onlineAmt || !!onlineErr || via === null}
          onClick={() => (via === "fpx" && bank !== null ? app.go("topupRedirect", { amount: onlineAmt, bank: BANKS[bank].app, bankName: BANKS[bank].name }) : agent !== null && app.go("topupAgent", { amount: onlineAmt, agent: AGENTS[agent].name }))}
        >
          {via === "fpx" && bank !== null ? t("payAmountBank", { a: rm(onlineAmt), bank: BANKS[bank].name }) : t("continue")}
        </Button>
      </>
    )

  return (
    <Screen title={t("topUp")} nav="money" actions={actions}>
      <Segmented options={[{ label: t("noInternetPocket") }, { label: t("onlineBalance") }]} active={tab} onChange={setTab} />
      {tab === 0 ? pocketTab : onlineTab}
    </Screen>
  )
}

export function TopUpDone({ online }: { online?: boolean }) {
  const app = useApp()
  const { t } = app
  const amount = Number(app.params.amount ?? 50)
  const agentTx = online && app.params.via === "agent"
  useEffect(() => {
    app.notify({ title: t("topUpSuccess"), body: online ? t("topUpOnlineNote", { a: rm(amount) }) : t("topUpPocketNote", { a: rm(amount) }) })
  }, [])
  return (
    <Screen title={t("topUpDetails")} actions={<Button onClick={() => app.root("home")}>{online ? t("done") : t("ok")}</Button>}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, textAlign: "center", paddingTop: 8 }}>
        <span className="t-c12 c-secondary">{t("addedTo")}</span>
        <span className="t-amount-lg c-primary">RM{rm(amount)}</span>
        <span className="t-b14 c-secondary">{online ? t("onlineBalance") : t("noInternetPocket")}</span>
      </div>
      <Details
        rows={[
          [t("transactionId"), online ? (agentTx ? "BL-TU-8304" : "BL-TU-8303") : "BL-TU-8302"],
          [t("dateTime"), String(app.params.date ?? "21 Dec 2026, 10:42 AM")],
          [t("amount"), `RM${rm(amount)}`],
          ...(online
            ? ([
                [t("paidWith"), agentTx ? t("cashAgent") : app.params.bank ? `${t("onlineBanking")} – ${app.params.bank}` : t("onlineBanking")],
                ...(agentTx ? [[t("paidTo"), String(app.params.agent ?? AGENTS[0].name)]] : []),
                [t("addedTo"), t("onlineBalance")],
                [t("balanceNow"), <span className="t-amount c-brand">RM{rm(app.balance)}</span>],
              ] as [ReactNode, ReactNode][])
            : ([[t("from"), t("onlineBalance")], [t("addedTo"), t("noInternetPocket")], [t("pocketNow"), <span className="t-amount c-brand">RM{rm(app.pocket)}</span>]] as [ReactNode, ReactNode][])),
        ]}
      />
    </Screen>
  )
}

/* ---------- pay with no internet ---------- */

export function CameraView({ height = 516, onTap, status }: { height?: number; onTap?: () => void; status?: ReactNode }) {
  return (
    <button type="button" onClick={onTap} aria-label="camera" style={{ position: "relative", height, borderRadius: 16, background: "var(--bg-inverse)", border: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, overflow: "hidden", flex: "none" }}>
      <span style={{ position: "relative", width: 200, height: 200 }}>
        {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y]) => (
          <span key={`${x}${y}`} style={{ position: "absolute", width: 40, height: 40, [x ? "right" : "left"]: 0, [y ? "bottom" : "top"]: 0, borderColor: "var(--border-accent)", borderStyle: "solid", borderWidth: `${y ? 0 : 3}px ${x ? 3 : 0}px ${y ? 3 : 0}px ${x ? 0 : 3}px`, borderRadius: 6 }} />
        ))}
        <span className="scanline" />
      </span>
      {status && <span style={{ display: "block" }}>{status}</span>}
    </button>
  )
}

export function Pay() {
  const app = useApp()
  const { t, demo } = app
  const [mode, setMode] = useState(Number(app.params.mode ?? 0))
  useEffect(() => {
    const id = setTimeout(found, mode === 0 ? 2600 : 3000)
    return () => clearTimeout(id)
  }, [mode])
  function found() {
    if (mode === 0) {
      if (demo.scan === "expired") return app.go("codeExpired")
      if (demo.scan === "unreadable") return app.go("cantRead")
      return app.go("payAmount", { method: "scan" })
    }
    if (demo.tap === "fail") return app.go("tapFail")
    app.go("payAmount", { method: "tap" })
  }
  return (
    <Screen
      back
      title={t("pay")}
      nav="home"
      actions={
        <>
          <Segmented options={[{ label: t("scanCode"), icon: "pay" }, { label: t("tapPhones"), icon: "tap" }]} active={mode} onChange={setMode} />
          {demo.online && <Button type="tertiary" size="small" onClick={() => app.replace("payOnline")}>{t("payWithInternet")}</Button>}
        </>
      }
      contentStyle={{ padding: "24px 16px", gap: mode === 0 ? 20 : 24 }}
    >
      {mode === 0 ? (
        <>
          <p className="t-b14 c-secondary" style={{ margin: 0 }}>{t("pointCamera")}</p>
          <CameraView onTap={found} status={<Tag status="offline">{t("lookingForCode")}</Tag>} />
        </>
      ) : (
        <>
          <p className="t-b16 c-secondary" style={{ margin: 0 }}>{t("holdBack")}</p>
          <button type="button" onClick={found} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, padding: "16px 0", background: "none", border: 0 }}>
            <span className="pulse" style={{ position: "relative", width: 184, height: 184, borderRadius: 999, background: "var(--bg-accent-subtle)", border: "1px solid var(--border-accent)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name="tap" size={72} color="var(--icon-brand)" stroke={1.5} />
            </span>
            <Tag status="info" center>{t("keepStill")}</Tag>
          </button>
        </>
      )}
    </Screen>
  )
}

export function PayAmount() {
  const app = useApp()
  const { t, demo } = app
  const method = (app.params.method as Tx["method"]) ?? "scan"
  const paused = demo.pocketState === "paused"
  const [value, setValue] = useState("15.00")
  const a = parseAmount(value)
  const cap = Math.min(OFFLINE_LIMIT, app.pocket)
  const err = a > OFFLINE_LIMIT ? t("overLimit") : a > app.pocket ? t("pocketTooLow", { a: rm(app.pocket) }) : ""
  const pay = () => {
    const s = nowStamp()
    const tx: Tx = { id: `p${Date.now()}`, kind: "payment", name: "Tamu Segar", amount: a, when: s.when, day: "today", method, from: "pocket", status: demo.online ? "confirmed" : "waiting", ref: newRef(), date: s.date }
    app.setPocket(Math.round((app.pocket - a) * 100) / 100)
    app.setTxs((txs) => [tx, ...txs])
    app.replace("paySuccess", { tx })
  }
  return (
    <Screen
      back
      title={t("enterAmount")}
      contentStyle={{ padding: "20px 16px 16px", gap: 20 }}
      actions={
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Icon name="shield" size={16} color="var(--icon-brand)" />
            <span className="t-c12 c-secondary">{t("secureNote")}</span>
          </div>
          <Button onClick={pay} disabled={!a || !!err || paused}>{t("payAmount", { a: rm(a) })}</Button>
        </>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
        <span className="t-h4 c-on-brand" style={{ width: 64, height: 64, borderRadius: 12, background: "var(--bg-brand)", display: "flex", alignItems: "center", justifyContent: "center" }}>TS</span>
        <span className="t-b16sb c-primary">Tamu Segar</span>
        <span className="t-c12 c-secondary">{method === "tap" ? t("phonesConnected") : t("codeRead")}</span>
      </div>
      {paused && <Alert type="warning" title={t("pocketPausedWarn")}>{t("pocketPausedWarnText")}</Alert>}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <TextField label={t("amountToPay")} prefix="RM" value={value} onChange={(v) => setValue(cleanAmount(v))} onBlur={() => setValue(padAmount(value))} inputMode="numeric" error={err || undefined} autoFocus />
        <div style={{ display: "flex", gap: 8 }}>
          {[15, 30, 50].map((v) => <Chip key={v} selected={a === v && !err} faded={v > cap} onClick={() => setValue(v.toFixed(2))}>RM{rm(v)}</Chip>)}
        </div>
        {!err && <span className="t-c12 c-secondary">{cap < OFFLINE_LIMIT ? t("canPayUpTo", { a: rm(cap) }) : t("canPayUpToLimit")}</span>}
      </div>
      <Details
        rows={[
          [t("payFrom"), `${t("noInternetPocket")} · RM${rm(app.pocket)}`],
          [t("pocketAfterPaying"), err || !a ? "—" : `RM${rm(app.pocket - a)}`],
        ]}
      />
    </Screen>
  )
}

export function PaySuccess() {
  const app = useApp()
  const { t } = app
  const tx = app.params.tx as Tx
  const online = tx.from === "online"
  return (
    <Screen
      bar={false}
      contentStyle={{ padding: "64px 16px 8px" }}
      actions={
        <>
          <Button onClick={() => app.root("home")}>{t("done")}</Button>
          <Button type="secondary" icon="share" onClick={() => share(`${tx.ref} RM${rm(tx.amount)} → ${tx.name}`)}>{t("shareReceipt")}</Button>
        </>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        <Mark />
        <span className="t-h2 c-primary">{t("paymentSuccess")}</span>
      </div>
      <Receipt
        amount={tx.amount}
        rows={[
          [t("receiptNo"), tx.ref],
          [t("dateTime"), tx.date],
          [t("paidFrom"), source(app, tx)],
          [t("paidTo"), tx.name],
          [t("method"), methodLabel(app, tx.method)],
          ...(tx.ptsUsed ? [[t("pointsUsedRow"), t("ptsWorth", { n: tx.ptsUsed, a: rm(tx.ptsUsed / 100) })] as [string, string]] : []),
          [t("status"), tx.status === "confirmed" ? <Tag status="confirmed">{t("paid")}</Tag> : <Tag status="waiting">{t("waitingToSync")}</Tag>],
        ]}
      />
      <PointsEarned tx={tx} />
      {!online && tx.status === "waiting" && <Alert type="info" title={t("syncsItself")}>{t("syncsItselfText")}</Alert>}
    </Screen>
  )
}

export function TapFail() {
  const app = useApp()
  const { t } = app
  return (
    <Screen
      onBack={() => app.root("home")}
      title={t("tapPhones")}
      contentStyle={{ padding: "32px 16px 24px", gap: 24 }}
      actions={
        <>
          <Button onClick={() => app.replace("pay", { mode: 1 })}>{t("tryAgain")}</Button>
          <Button type="secondary" icon="pay" onClick={() => app.replace("pay", { mode: 0 })}>{t("useQr")}</Button>
        </>
      }
    >
      <ResultHeader type="error" title={t("phonesNoConnect")}>{t("phonesNoConnectText")}</ResultHeader>
      <Alert type="info" title={t("checkBefore")}>{t("checkBeforeText")}</Alert>
    </Screen>
  )
}

export function CodeExpired() {
  const app = useApp()
  const { t } = app
  return (
    <Screen onBack={() => app.root("home")} title={t("scanCode")} contentStyle={{ padding: "32px 16px 24px", gap: 24 }} actions={<Button icon="pay" onClick={() => app.replace("pay", { mode: 0 })}>{t("scanAgain")}</Button>}>
      <ResultHeader type="error" title={t("codeExpired")}>{t("codeExpiredText")}</ResultHeader>
    </Screen>
  )
}

export function CantRead() {
  const app = useApp()
  const { t } = app
  return (
    <Screen
      onBack={() => app.root("home")}
      title={t("scanCode")}
      contentStyle={{ padding: "32px 16px 24px", gap: 24 }}
      actions={
        <>
          <Button onClick={() => app.replace("pay", { mode: 0 })}>{t("scanAgain")}</Button>
          <Button type="secondary" icon="tap" onClick={() => app.replace("pay", { mode: 1 })}>{t("tapInstead")}</Button>
        </>
      }
    >
      <ResultHeader type="error" title={t("cantRead")}>{t("cantReadText")}</ResultHeader>
      <Card border={false}>
        <span className="t-b14sb c-primary">{t("tryThis")}</span>
        {[t("tip1"), t("tip2"), t("tip3")].map((s) => (
          <div key={s} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Icon name="check" size={20} color="var(--icon-success)" />
            <span className="t-b14 c-primary">{s}</span>
          </div>
        ))}
      </Card>
    </Screen>
  )
}

/* ---------- pay with internet ---------- */

function PayingFrom({ from, onChange }: { from: "online" | "pocket"; onChange: () => void }) {
  const app = useApp()
  const { t } = app
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderRadius: 12, background: "var(--bg-surface)", border: "1px solid var(--border-subtle)" }}>
      <IconTile icon={from === "online" ? "wallet" : "offline"} />
      <span style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1 }}>
        <span className="t-b14sb c-primary">{from === "online" ? t("payingFromOnline") : `${t("payFrom")} ${t("noInternetPocket")}`}</span>
        <span className="t-c12 c-secondary">{t("available", { a: rm(from === "online" ? app.balance : app.pocket) })}</span>
      </span>
      <Link onClick={onChange}>{t("change")}</Link>
    </div>
  )
}

export function PayOnline() {
  const app = useApp()
  const { t } = app
  const [from, setFrom] = useState<"online" | "pocket">("online")
  useEffect(() => {
    const id = setTimeout(() => app.go("payConfirm", { from }), 2800)
    return () => clearTimeout(id)
  }, [from])
  return (
    <Screen
      back
      title={t("pay")}
      actions={
        <>
          <Button type="secondary" onClick={() => app.replace("payShowCode")}>{t("showMyCode")}</Button>
          <Button type="tertiary" onClick={() => app.replace("pay")}>{t("noSignalPay")}</Button>
        </>
      }
    >
      <Tag status="confirmed">{t("online")}</Tag>
      <CameraView height={320} onTap={() => app.go("payConfirm", { from })} />
      <span className="t-b14sb c-primary">{t("scanAny")}</span>
      <PayingFrom from={from} onChange={() => setFrom(from === "online" ? "pocket" : "online")} />
    </Screen>
  )
}

export function PayConfirm() {
  const app = useApp()
  const { t } = app
  const [from, setFrom] = useState<"online" | "pocket">((app.params.from as "online" | "pocket") ?? "online")
  const [value, setValue] = useState("45.00")
  const [usePts, setUsePts] = useState(false)
  const a = parseAmount(value)
  const ptsUsed = from === "online" && usePts && app.demo.online ? pointsToUse(app, a) : 0
  const net = Math.round((a - ptsUsed / 100) * 100) / 100
  const err = from === "online" ? (net > app.balance ? t("notEnoughOnline", { a: rm(app.balance) }) : "") : a > OFFLINE_LIMIT ? t("overLimit") : a > app.pocket ? t("pocketTooLow", { a: rm(app.pocket) }) : ""
  const go = () => {
    if (from === "online") return app.go("payPin", { amount: net, ptsUsed })
    const s = nowStamp()
    const tx: Tx = { id: `p${Date.now()}`, kind: "payment", name: "Kedai Runcit Ah Seng", amount: a, when: s.when, day: "today", method: "duitnow", from: "pocket", status: app.demo.online ? "confirmed" : "waiting", ref: newRef(), date: s.date }
    app.setPocket(Math.round((app.pocket - a) * 100) / 100)
    app.setTxs((txs) => [tx, ...txs])
    app.replace("paySuccess", { tx })
  }
  return (
    <Screen
      back
      title={t("confirmPayment")}
      actions={
        <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="t-b14 c-secondary">{t("total")}</span>
            <span className="t-amount c-primary">RM{rm(net)}</span>
          </div>
          <Button onClick={go} disabled={!a || !!err}>{t("payAmount", { a: rm(net) })}</Button>
        </>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span className="t-c12sb c-primary">{t("transferTo")}</span>
        <div aria-disabled="true" style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderRadius: 8, background: "var(--bg-disabled)", border: "1px solid var(--border-subtle)" }}>
          <span className="t-b14sb c-on-brand" style={{ width: 40, height: 40, borderRadius: 8, background: "var(--bg-brand)", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>KR</span>
          <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
            <span className="t-b14sb c-primary">Kedai Runcit Ah Seng</span>
            <span className="t-c12 c-secondary">{t("scannedDuitNow")}</span>
          </span>
        </div>
      </div>
      <TextField label={t("amountToPay")} prefix="RM" value={value} onChange={(v) => setValue(cleanAmount(v))} onBlur={() => setValue(padAmount(value))} inputMode="numeric" error={err || undefined} />
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span className="t-c12sb c-secondary">{t("payFrom")}</span>
        <PaymentOption icon="wallet" title={t("onlineBalance")} description={t("available", { a: rm(app.balance) })} selected={from === "online"} onClick={() => setFrom("online")} />
        <PaymentOption icon="offline" title={t("noInternetPocket")} description={t("pocketUpTo", { a: rm(app.pocket) })} selected={from === "pocket"} onClick={() => setFrom("pocket")} disabled={app.demo.pocketState === "paused"} />
      </div>
      {from === "online" ? <UsePoints amount={a} on={usePts} onChange={setUsePts} /> : <span className="t-c12 c-secondary">{t("pointsNotPocket")}</span>}
    </Screen>
  )
}

export function PayPin() {
  const app = useApp()
  const { t } = app
  const amount = Number(app.params.amount ?? 45)
  const name = String(app.params.name ?? "Kedai Runcit Ah Seng")
  const festive = app.params.festive as { theme: string; message: string } | undefined
  const cross = app.params.cross as Tx["cross"]
  const ptsUsed = Number(app.params.ptsUsed ?? 0)
  const [pin, setPin] = useState("")
  const [err, setErr] = useState(false)
  const [shake, setShake] = useState(0)
  useEffect(() => {
    if (pin.length < 6) return
    if (pin !== "123456") {
      setErr(true)
      setShake((n) => n + 1)
      const id = setTimeout(() => setPin(""), 600)
      return () => clearTimeout(id)
    }
    const id = setTimeout(() => {
      const s = nowStamp()
      const tx: Tx = { id: `p${Date.now()}`, kind: "payment", name, amount, when: s.when, day: "today", method: festive ? "balance" : "duitnow", from: "online", status: "confirmed", ref: newRef(), date: s.date, gift: festive ? { theme: festive.theme, message: festive.message, to: name, dir: "out", claim: "open" } : undefined, cross, ptsUsed: ptsUsed || undefined }
      app.setBalance(Math.round((app.balance - amount) * 100) / 100)
      app.setTxs((txs) => [tx, ...txs])
      if (ptsUsed) app.setPoints((p) => takePoints(p, ptsUsed, { id: `s${tx.id}`, kind: "spend", label: name, pts: -ptsUsed, date: s.date }))
      app.replace(festive ? "festiveSent" : cross ? "borderDone" : "paySuccess", { tx })
    }, 500)
    return () => clearTimeout(id)
  }, [pin])
  const key = (k: string) => { if (pin.length === 6) return; setErr(false); k === "del" ? setPin(pin.slice(0, -1)) : setPin(pin + k) }
  return (
    <Screen
      back
      title={t("enterPin")}
      contentStyle={{ gap: 24, alignItems: "center" }}
      actions={
        <>
          <Button type="secondary" onClick={() => setPin("123456")}>{t("useFingerprint")}</Button>
          <Button type="tertiary">{t("forgotPin")}</Button>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
            {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"].map((k, i) =>
              k === "" ? <span key={i} /> : (
                <button key={i} type="button" onClick={() => key(k)} aria-label={k === "del" ? "delete" : k} className="t-h3 c-primary" style={{ height: 60, borderRadius: 12, border: 0, background: k === "del" ? "transparent" : "var(--bg-subtle)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {k === "del" ? <Icon name="back" size={24} /> : k}
                </button>
              ),
            )}
          </div>
        </>
      }
    >
      <p className="t-b14 c-secondary" style={{ margin: 0, alignSelf: "stretch" }}>{festive ? t("sendingTo", { a: rm(amount), name }) : t("payingTo", { a: rm(amount), name })}</p>
      <div key={shake} className={shake ? "shake" : undefined} style={{ display: "flex", gap: 16 }}>
        {Array.from({ length: 6 }, (_, i) => <span key={i} style={{ width: 14, height: 14, borderRadius: 7, background: err && pin.length === 6 ? "var(--icon-danger)" : i < pin.length ? "var(--action-primary)" : "var(--bg-subtle)" }} />)}
      </div>
      <span role="alert" className="t-c12 c-danger" style={{ minHeight: 17, textAlign: "center" }}>{err ? t("wrongPayPin") : ""}</span>
    </Screen>
  )
}

function FakeQr({ size = 200, seed = 7 }: { size?: number; seed?: number }) {
  const n = 25
  const cells: [number, number][] = []
  let x = seed
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) {
      x = (Math.imul(x, 1103515245) + 12345) & 0x7fffffff
      const finder = (r < 8 && c < 8) || (r < 8 && c >= n - 8) || (r >= n - 8 && c < 8)
      if (!finder && (x >> 16) & 1) cells.push([r, c])
    }
  const f = (cx: number, cy: number) => (
    <g key={`${cx}${cy}`}>
      <rect x={cx} y={cy} width={7} height={7} fill="#14142b" />
      <rect x={cx + 1} y={cy + 1} width={5} height={5} fill="#fff" />
      <rect x={cx + 2} y={cy + 2} width={3} height={3} fill="#14142b" />
    </g>
  )
  return (
    <svg width={size} height={size} viewBox={`0 0 ${n} ${n}`} shapeRendering="crispEdges" aria-label="QR code">
      {cells.map(([r, c]) => <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#14142b" />)}
      {f(0, 0)}{f(n - 7, 0)}{f(0, n - 7)}
    </svg>
  )
}
export { FakeQr }

export function PayShowCode() {
  const app = useApp()
  const { t } = app
  const [n, setN] = useState(0)
  const [left, label] = useCountdown(45, n)
  const [from, setFrom] = useState<"online" | "pocket">("online")
  useEffect(() => { if (left <= 0) setN(n + 1) }, [left])
  return (
    <Screen
      back
      title={t("pay")}
      actions={
        <>
          <Button type="secondary" onClick={() => app.replace("payOnline")}>{t("scanInstead")}</Button>
          <Button type="tertiary" onClick={() => app.replace("pay")}>{t("noSignalPay")}</Button>
        </>
      }
    >
      <Tag status="confirmed">{t("online")}</Tag>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, padding: 24, borderRadius: 16, background: "var(--bg-surface)", border: "1px solid var(--border-subtle)" }}>
        <FakeQr size={176} seed={n + 3} />
        <svg width={240} height={52} aria-hidden="true">
          {Array.from({ length: 46 }, (_, i) => <rect key={i} x={i * 5.2} y={0} width={[2, 4, 1, 3][(i + n) % 4]} height={52} fill="#14142b" />)}
        </svg>
        <span className="t-b14sb c-primary">1234 5678 9012 34{String(56 + n).slice(-2)}</span>
      </div>
      <span className="t-c12 c-secondary" style={{ textAlign: "center" }}>{t("newCodeIn", { t: label })}</span>
      <PayingFrom from={from} onChange={() => setFrom(from === "online" ? "pocket" : "online")} />
    </Screen>
  )
}

/* ---------- activity ---------- */

export function Activity() {
  const app = useApp()
  const { t, demo } = app
  const [tab, setTab] = useState(Number(app.params.tab ?? 0))
  const [filter, setFilter] = useState(0)
  const [range, setRange] = useState<DateRange>({ kind: "thisMonth" })
  const waiting = app.txs.filter((x) => x.status !== "confirmed").map((x) => viewTx(app, x))
  const failed = waiting.some((x) => x.status === "failed")
  const kinds = [null, "payment", "topup", "refund"]
  const history = app.txs.filter((x) => x.status === "confirmed" && (!kinds[filter] || x.kind === kinds[filter]) && inRange(range, parseDate(x.date)))
  const loading = useFirstLoad("activity", demo.online)
  if (loading)
    return (
      <Screen title={t("activity")} nav="activity" contentStyle={{ padding: "16px 16px 24px", gap: 16 }}>
        <Tabs tabs={[t("waitingN", { n: waiting.length }), t("history")]} active={tab} onChange={setTab} />
        <ListSkeleton rows={4} />
      </Screen>
    )
  return (
    <Screen title={t("activity")} nav="activity" contentStyle={{ padding: "16px 16px 24px", gap: 16 }}>
      <GiftCard />
      <Tabs tabs={[t("waitingN", { n: waiting.length }), t("history")]} active={tab} onChange={setTab} />
      {tab === 0 ? (
        <>
          <p className="t-b14 c-secondary" style={{ margin: 0 }}>{t("waitingIntro")}</p>
          {failed ? (
            <Alert type="error" title={t("oneDidntSync")} onClick={() => app.go("syncDetails")}>{t("oneDidntSyncText")}</Alert>
          ) : !demo.online && waiting.length ? (
            <Alert type="offline" title={t("noInternet")}>{t("waitingNoNet")}</Alert>
          ) : null}
          {waiting.length ? <DayGroups txs={waiting} /> : <p className="t-b14 c-secondary" style={{ margin: 0 }}>{t("nothingWaiting")}</p>}
        </>
      ) : (
        <>
          <div className="h-scroll" style={{ gap: 8 }}>
            {[t("filterAll"), t("filterPayments"), t("filterTopUps"), t("filterRefunds")].map((f, i) => <Chip key={i} grow={false} selected={filter === i} onClick={() => setFilter(i)}>{f}</Chip>)}
          </div>
          <DateFilter value={range} onChange={setRange} />
          {history.length === 0 && <p className="t-b14 c-secondary" style={{ margin: 0 }}>{t("nothingHere")}</p>}
          {history.length > 0 && <DayGroups txs={history} history />}
        </>
      )}
    </Screen>
  )
}

/** Waiting payments grouped under Today / Yesterday / a date, each row showing its full date */
function DayGroups({ txs, history }: { txs: Tx[]; history?: boolean }) {
  const app = useApp()
  const { t } = app
  const groups: { key: string; label: string; items: Tx[] }[] = []
  for (const x of txs) {
    const key = x.waitingDays ? "older" : x.day
    const label = key === "today" ? t("today") : key === "yesterday" ? t("yesterday") : splitDate(x.waitingDays ? "18 Dec 2026, 7:40 AM" : x.date, app.lang).day
    let g = groups.find((g) => g.key === key)
    if (!g) groups.push((g = { key, label, items: [] }))
    g.items.push(x)
  }
  return (
    <>
      {groups.map((g) => (
        <div key={g.key} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span className="t-c12sb c-secondary">{g.label}</span>
          <List>
            {g.items.map((x) => {
              const d = splitDate(x.waitingDays ? "18 Dec 2026, 7:40 AM" : x.date, app.lang)
              return (
                <TxRow key={x.id} name={txName(app, x)} meta={`${d.day}, ${d.time} · ${history && x.kind !== "refund" ? methodLabel(app, x.method, x.bank) : source(app, x)}`} amount={`${sign(x)}${rm(x.amount)}`} status={tone(x)} statusLabel={statusLabel(app, x)} onClick={() => openTx(app, x)} />
              )
            })}
          </List>
        </div>
      ))}
    </>
  )
}

export function PaymentDetails() {
  const app = useApp()
  const { t } = app
  // The latest copy, because festive money can be opened or returned after this screen was linked.
  const tx = app.txs.find((x) => x.id === (app.params.tx as Tx).id) ?? (app.params.tx as Tx)
  const isTopUp = tx.kind === "topup"
  const isRefund = tx.kind === "refund"
  const sentGift = tx.gift?.claim ? tx.gift : undefined
  const toOnline = isTopUp && tx.to === "online"
  const how = methodLabel(app, tx.method, tx.bank)
  const [tab, setTab] = useState(0)
  const at = (date: string) => { const d = splitDate(date, app.lang); return `${d.day}, ${d.time}` }
  const done = tx.status === "confirmed"
  const syncedAt = shiftDate(tx.date, 38)
  const giftSteps = (g: NonNullable<Tx["gift"]>): Step[] => {
    const sentAt = isRefund ? shiftDate(tx.date, -48 * 60) : tx.date
    const by = claimByText(app, sentAt)
    return [
      { title: t("tlGiftSent"), time: at(sentAt), state: "done" },
      ...(g.claim === "opened"
        ? [{ title: t("tlGiftOpened", { name: g.to }), time: g.openedAt && at(g.openedAt), state: "done" } as Step]
        : g.claim === "returned"
          ? [{ title: t("tlGiftMissed"), time: by, state: "failed" } as Step, { title: t("tlGiftBack"), time: by, state: "done" } as Step]
          : [{ title: t("tlGiftWait", { name: g.to }), note: t("giftRule", { name: g.to, d: by, a: rm(tx.amount) }), state: "current" } as Step]),
    ]
  }
  const steps: Step[] = sentGift
    ? giftSteps(sentGift)
    : isTopUp
    ? [
        { title: t("tlRequested"), time: at(tx.date), note: toOnline ? how : t("tlRequestedNote"), state: "done" },
        { title: toOnline ? t("tlAddedOnline") : t("tlAddedPocket"), time: at(tx.date), state: "done" },
      ]
    : tx.from === "online"
      ? [
          { title: t("paid"), time: at(tx.date), note: t("tlPaidOnlineNote"), state: "done" },
          { title: t("tlSellerReceived"), time: at(tx.date), state: "done" },
        ]
      : [
          { title: t("paid"), time: at(tx.date), note: t("tlPaidNote"), state: "done" },
          done
            ? { title: t("tlSynced"), time: at(syncedAt), state: "done" }
            : tx.status === "failed"
              ? { title: t("didntSync"), note: t("tlFailedNote"), state: "failed" }
              : { title: t("tlSynced"), note: t("tlWaitSignal"), state: "current" },
          done ? { title: t("tlSellerReceived"), time: at(syncedAt), state: "done" } : { title: t("tlSellerReceived"), state: "todo" },
        ]
  return (
    <Screen
      back
      title={t("paymentDetails")}
      actions={
        <>
          {tx.fare && <Button onClick={() => app.go("fareTicket", { tx })}>{t("seeTicket")}</Button>}
          <Button type="secondary" icon="share" onClick={() => share(`${tx.ref} RM${rm(tx.amount)} → ${tx.name}`)}>{t("shareReceipt")}</Button>
          <Button type="tertiary">{t("reportProblem")}</Button>
        </>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, textAlign: "center" }}>
        <span className="t-c12 c-secondary">{isRefund ? t("returnedTo") : isTopUp ? t("addedTo") : sentGift ? t("youSent") : t("youPaid")}</span>
        <span className="t-amount-lg c-primary">RM{rm(tx.amount)}</span>
        <span className="t-b14 c-secondary">{isRefund ? t("onlineBalance") : isTopUp ? (toOnline ? t("onlineBalance") : t("noInternetPocket")) : t("toName", { name: tx.name })}</span>
      </div>
      <Tabs tabs={[t("progress"), t("detailsTitle")]} active={tab} onChange={setTab} />
      {tab === 0 ? (
        <Timeline steps={steps} />
      ) : (
      <Receipt
        amount={tx.amount}
        rows={[
          [t("receiptNo"), tx.ref],
          [t("paidFrom"), tx.gift?.dir === "in" ? tx.gift.from : toOnline ? (tx.method === "agent" ? t("cashWord") : tx.bank || t("onlineBanking")) : isTopUp ? t("onlineBalance") : source(app, tx)],
          ...(tx.agent ? [[t("paidTo"), tx.agent] as [string, string]] : []),
          [isRefund ? t("returnedTo") : isTopUp ? t("addedTo") : t("paidTo"), isRefund ? t("onlineBalance") : isTopUp ? (toOnline ? t("onlineBalance") : t("noInternetPocket")) : tx.name],
          [t("method"), how],
          ...(tx.gift ? [[t("messageLabel"), tx.gift.message] as [string, string]] : []),
          ...(tx.ptsUsed ? [[t("pointsUsedRow"), t("ptsWorth", { n: tx.ptsUsed, a: rm(tx.ptsUsed / 100) })] as [string, string]] : []),
          ...(tx.cross ? [[t("priceLabel"), `Rp ${tx.cross.foreign.toLocaleString("id-ID")}`] as [string, string], [t("rateLabel"), `RM1 = Rp ${tx.cross.rate.toLocaleString("id-ID")}`] as [string, string]] : []),
          [t("dateTime"), at(tx.date)],
        ]}
      />
      )}
    </Screen>
  )
}

export function SyncDetails() {
  const app = useApp()
  const { t } = app
  const failed = app.txs.filter((x) => x.status === "failed")
  const ids = lastSync.length ? lastSync : failed.map((x) => x.id)
  const rows = app.txs.filter((x) => ids.includes(x.id) || x.status === "failed")
  const synced = rows.filter((x) => x.status === "confirmed").length
  return (
    <Screen
      back
      title={t("syncDetails")}
      contentStyle={{ padding: "24px 16px", gap: 16 }}
      actions={
        <>
          <Button onClick={() => { app.setDemo({ sync: "ok" }); app.replace("syncing") }} disabled={!app.demo.online}>{t("syncNow")}</Button>
          <Button type="tertiary">{t("contactHelp")}</Button>
        </>
      }
    >
      <ResultHeader type="error" title={t("syncFailTitle", { a: synced, b: rows.length })}>{t("syncFailText")}</ResultHeader>
      <List>
        {rows.map((x) => (
          <TxRow key={x.id} name={x.name} meta={`${localWhen(app, x.when)} · ${source(app, x)}`} amount={`– RM${rm(x.amount)}`} status={x.status === "confirmed" ? "confirmed" : "waiting"} statusLabel={x.status === "confirmed" ? t("paid") : t("waitingToSync")} />
        ))}
      </List>
      <Card tone="brand-subtle" border={false} style={{ gap: 8 }}>
        {[t("moneySafe"), t("receiptBoth"), t("whicheverFirst")].map((s) => (
          <div key={s} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Icon name="shield" size={16} color="var(--icon-brand)" />
            <span className="t-c12sb c-brand">{s}</span>
          </div>
        ))}
      </Card>
    </Screen>
  )
}

export function WaitingLong() {
  const app = useApp()
  const { t } = app
  return (
    <Screen
      back
      title={t("paymentDetails")}
      contentStyle={{ padding: "32px 16px 24px", gap: 24 }}
      actions={
        <>
          <Button onClick={() => app.root("activity", { tab: 0 })}>{t("seeInHistory")}</Button>
          <Button type="secondary" icon="help">{t("contactHelp")}</Button>
        </>
      }
    >
      <ResultHeader type="warning" title={t("stillWaiting")}>{t("stillWaitingText")}</ResultHeader>
      <Alert type="warning" title={t("pocketPausedWarn")}>{t("pocketPausedWarnText")}</Alert>
    </Screen>
  )
}

let lastSync: string[] = []
export function Syncing() {
  const app = useApp()
  const { t } = app
  const [list] = useState(() => app.txs.filter((x) => x.status !== "confirmed"))
  const n = list.length
  useEffect(() => {
    const id = setTimeout(() => {
      const fail = app.demo.sync === "fail" && n > 1
      lastSync = list.map((x) => x.id)
      const failId = fail ? (list.find((x) => x.name === "Abang Rahim") ?? list[list.length - 1]).id : ""
      app.setTxs((txs) => txs.map((x) => (list.some((w) => w.id === x.id) ? { ...x, status: x.id === failId ? "failed" : "confirmed" } : x)))
      if (fail) return app.replace("syncDetails")
      app.setDemo({ pocketState: "normal" })
      app.replace("activity", { tab: 1 })
      app.notify({ title: t("allConfirmed"), body: n === 1 ? t("allConfirmedText1") : t("allConfirmedText", { n }) })
    }, 2600)
    return () => clearTimeout(id)
  }, [])
  const [step, setStep] = useState(0)
  useEffect(() => {
    if (step >= n - 1) return
    const id = setTimeout(() => setStep(step + 1), 900)
    return () => clearTimeout(id)
  }, [step])
  return (
    <Screen title={t("activity")} nav="activity">
      <Alert type="info" title={t("backOnline")}>{t("backOnlineText", { n })}</Alert>
      <ProgressBar value={n ? (step + 1) / (n + 0.5) : 1} label={t("nOfConfirmed", { a: step, b: n })} />
      <List>
        {list.map((x, i) => (
          <TxRow key={x.id} name={x.name} meta={`${localWhen(app, x.when)} · ${methodLabel(app, x.method)}`} amount={`– RM${rm(x.amount)}`} status={i < step ? "confirmed" : "waiting"} statusLabel={i < step ? t("paid") : t("waitingToSync")} />
        ))}
      </List>
    </Screen>
  )
}

/* ---------- top up online: bank and agent ---------- */

/** Bank tiles use each bank's colours. Drop a real logo at public/img/banks/<id>.png and it shows instead. */
export const BANKS = [
  { id: "maybank", name: "Maybank", app: "Maybank2u", bg: "#FFC72C", fg: "#000000", mark: "M" },
  { id: "cimb", name: "CIMB", app: "CIMB Clicks", bg: "#EC1C24", fg: "#FFFFFF", mark: "C" },
  { id: "publicbank", name: "Public Bank", app: "PBe", bg: "#D71920", fg: "#FFFFFF", mark: "PB" },
  { id: "rhb", name: "RHB", app: "RHB Now", bg: "#0067B1", fg: "#FFFFFF", mark: "RHB" },
  { id: "hongleong", name: "Hong Leong Bank", app: "HLB Connect", bg: "#00205B", fg: "#FFFFFF", mark: "HL" },
  { id: "bankislam", name: "Bank Islam", app: "GO by Bank Islam", bg: "#8B1E41", fg: "#FFFFFF", mark: "BI" },
  { id: "bsn", name: "BSN", app: "myBSN", bg: "#0072BC", fg: "#FFFFFF", mark: "BSN" },
  { id: "ambank", name: "AmBank", app: "AmOnline", bg: "#E21836", fg: "#FFDD00", mark: "Am" },
] as const

export function BankLogo({ b }: { b: (typeof BANKS)[number] }) {
  const [img, setImg] = useState(true)
  return img ? (
    <img src={`${import.meta.env.BASE_URL}img/banks/${b.id}.png`} alt="" onError={() => setImg(false)} style={{ width: 32, height: 32, borderRadius: 8, objectFit: "contain", flex: "none", border: "1px solid var(--border-subtle)", boxSizing: "border-box" }} />
  ) : (
    <span aria-hidden="true" style={{ width: 32, height: 32, borderRadius: 8, background: b.bg, color: b.fg, fontSize: b.mark.length > 2 ? 9 : 12, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flex: "none", letterSpacing: -0.2 }}>{b.mark}</span>
  )
}

const AGENTS = [
  { name: "Kedai Runcit Ah Seng", town: "Kapit", meta: ["BSN agent · 350 m · Open until 10 PM", "Ejen BSN · 350 m · Buka sehingga 10 mlm", "BSN 代理 · 350 米 · 营业至晚上 10 点"] },
  { name: "Pos Malaysia Kapit", town: "Kapit", meta: ["1.2 km · Open until 5 PM", "1.2 km · Buka sehingga 5 ptg", "1.2 公里 · 营业至下午 5 点"] },
  { name: "Kedai Kopi Lim", town: "Kapit", meta: ["1.6 km · Open until 6 PM", "1.6 km · Buka sehingga 6 ptg", "1.6 公里 · 营业至下午 6 点"] },
  { name: "Kapit Mini Market", town: "Kapit", meta: ["2.1 km · Open until 9 PM", "2.1 km · Buka sehingga 9 mlm", "2.1 公里 · 营业至晚上 9 点"] },
  { name: "Kedai Telefon Song", town: "Song", meta: ["38 km · Open until 8 PM", "38 km · Buka sehingga 8 mlm", "38 公里 · 营业至晚上 8 点"] },
  { name: "Pos Malaysia Sibu", town: "Sibu", meta: ["140 km · Open until 5 PM", "140 km · Buka sehingga 5 ptg", "140 公里 · 营业至下午 5 点"] },
  { name: "Kedai Runcit Belaga", town: "Belaga", meta: ["160 km · Open until 9 PM", "160 km · Buka sehingga 9 mlm", "160 公里 · 营业至晚上 9 点"] },
] as const
const NEARBY = 2

/** A payment method that opens to show its choices, e.g. banks or agents */
export function ExpandOption({ icon, whiteIcon, title, description, picked, open, disabled, onToggle, children }: { icon: IconName; whiteIcon?: boolean; title: ReactNode; description: ReactNode; picked?: string; open: boolean; disabled?: boolean; onToggle: () => void; children: ReactNode }) {
  const active = !!picked && !disabled
  return (
    <div style={{ borderRadius: 12, background: disabled ? "var(--bg-disabled)" : active ? "var(--bg-brand-subtle)" : "var(--bg-surface)", border: disabled ? "1px solid var(--border-subtle)" : active ? "2px solid var(--border-brand)" : "1px solid var(--border-default)", overflow: "hidden" }}>
      <button type="button" aria-expanded={open} disabled={disabled} onClick={onToggle} style={{ display: "flex", alignItems: "center", gap: 12, padding: 16, width: "100%", textAlign: "left", background: "none", border: 0 }}>
        <span style={{ width: 44, height: 44, borderRadius: 8, flex: "none", display: "flex", alignItems: "center", justifyContent: "center", background: whiteIcon ? "#fff" : disabled ? "var(--bg-subtle)" : active ? "var(--bg-brand)" : "var(--bg-brand-subtle)", border: whiteIcon ? "1px solid var(--border-default)" : 0 }}>
          <Icon name={icon} size={icon === "fpx" ? 36 : 24} color={disabled ? "var(--icon-disabled)" : active ? "var(--icon-on-brand)" : "var(--icon-brand)"} />
        </span>
        <span style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1, minWidth: 0 }}>
          <span className="t-b16sb" style={{ color: disabled ? "var(--text-disabled)" : "var(--text-primary)" }}>{title}</span>
          {active ? <span className="t-c12sb c-brand">{picked}</span> : <span className="t-c12" style={{ color: disabled ? "var(--text-disabled)" : "var(--text-secondary)" }}>{description}</span>}
        </span>
        <span style={{ display: "flex", transform: open ? "rotate(180deg)" : "none", transition: "transform 200ms" }}>
          <Icon name="chevronDown" size={20} color={disabled ? "var(--icon-disabled)" : "var(--icon-secondary)"} stroke={1.67} />
        </span>
      </button>
      {open && <div style={{ display: "flex", flexDirection: "column", margin: "0 16px", paddingBottom: 4, borderTop: "1px solid var(--border-subtle)" }}>{children}</div>}
    </div>
  )
}

export function PickRow({ lead, name, meta, picked, onClick }: { lead: ReactNode; name: ReactNode; meta?: ReactNode; picked: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-pressed={picked} onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", background: "none", border: 0, borderBottom: "1px solid var(--border-subtle)", textAlign: "left", width: "100%" }}>
      {lead}
      <span style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1, minWidth: 0 }}>
        <span className={picked ? "t-b14sb c-primary" : "t-b14 c-primary"}>{name}</span>
        {meta && <span className="t-c12 c-secondary">{meta}</span>}
      </span>
      {picked && <Icon name="check" size={20} color="var(--icon-brand)" />}
    </button>
  )
}

/** A field that opens a list to pick from. The chevron points down, because the list opens on this screen. */
export function SelectField({ label, placeholder, options, value, onChange }: { label: ReactNode; placeholder?: string; options: readonly { name: string; lead?: ReactNode }[]; value: number | null; onChange: (i: number) => void }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const picked = value === null ? undefined : options[value]
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <span id={id} className="t-c12sb c-primary">{label}</span>
      <button type="button" aria-haspopup="dialog" aria-expanded={open} aria-labelledby={`${id} ${id}v`} onClick={() => setOpen(true)} style={{ display: "flex", alignItems: "center", gap: 12, height: 48, padding: "0 16px", width: "100%", borderRadius: 8, border: "1px solid var(--border-default)", background: "var(--bg-surface)", textAlign: "left" }}>
        {picked?.lead}
        <span id={`${id}v`} className={`t-b16 ${picked ? "c-primary" : "c-secondary"}`} style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{picked?.name ?? placeholder}</span>
        <Icon name="chevronDown" size={20} color="var(--icon-secondary)" stroke={1.67} />
      </button>
      {open && (
        <Sheet title={placeholder ?? label} onClose={() => setOpen(false)}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {options.map((o, i) => <PickRow key={o.name} lead={o.lead} name={o.name} picked={value === i} onClick={() => { onChange(i); setOpen(false) }} />)}
          </div>
        </Sheet>
      )}
    </div>
  )
}

/** Bank dropdown with each bank's logo. `value` is the bank's name, or empty before one is picked. */
export function BankField({ value, onChange }: { value: string; onChange: (name: string) => void }) {
  const { t } = useApp()
  const i = BANKS.findIndex((b) => b.name === value)
  return <SelectField label={t("bank")} placeholder={t("selectBank")} options={BANKS.map((b) => ({ name: b.name, lead: <BankLogo key={b.id} b={b} /> }))} value={i < 0 ? null : i} onChange={(n) => onChange(BANKS[n].name)} />
}

function AgentRow({ i, picked, onClick }: { i: number; picked: boolean; onClick: () => void }) {
  const app = useApp()
  const g = AGENTS[i]
  return <PickRow lead={<IconTile icon="payout" iconSize={18} />} name={g.name} meta={g.meta[app.lang === "en" ? 0 : app.lang === "ms" ? 1 : 2]} picked={picked} onClick={onClick} />
}

export function TopupRedirect() {
  const app = useApp()
  const { t } = app
  const amount = Number(app.params.amount ?? 50)
  const bank = String(app.params.bank ?? "Maybank2u")
  useEffect(() => {
    const id = setTimeout(() => {
      app.setBalance(Math.round((app.balance + amount) * 100) / 100)
      const s = nowStamp()
      app.setTxs((txs) => [{ id: `o${Date.now()}`, kind: "topup", name: t("topUpOnlineName"), amount, when: s.when.replace("Today, ", ""), day: "today", method: "fpx", bank: String(app.params.bankName ?? ""), from: "online", to: "online", status: "confirmed", ref: "BL-TU-8303", date: s.date }, ...txs])
      app.replace("topupDoneOnline", { amount, via: "fpx", bank: app.params.bankName, date: s.date })
    }, 2600)
    return () => clearTimeout(id)
  }, [])
  return (
    <Screen title={t("onlineBanking")}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, paddingTop: 80, textAlign: "center" }}>
        <span className="spin" style={{ width: 48, height: 48, borderRadius: 24, border: "4px solid var(--bg-brand-subtle)", borderTopColor: "var(--action-primary)" }} />
        <span className="t-h4 c-primary">{t("openingBank", { bank })}</span>
        <span className="t-b14 c-secondary">{t("openingBankText")}</span>
        <span className="t-amount c-primary">RM{rm(amount)}</span>
      </div>
      <Alert type="info" title={t("dontClose")}>{t("dontCloseText")}</Alert>
    </Screen>
  )
}

export function TopupAgent() {
  const app = useApp()
  const { t } = app
  const amount = Number(app.params.amount ?? 50)
  const agentName = String(app.params.agent ?? AGENTS[0].name)
  const ag = AGENTS.find((g) => g.name === agentName) ?? AGENTS[0]
  const [left, label] = useCountdown(30 * 60)
  useEffect(() => {
    const id = setTimeout(() => {
      app.setBalance(Math.round((app.balance + amount) * 100) / 100)
      const s = nowStamp()
      app.setTxs((txs) => [{ id: `o${Date.now()}`, kind: "topup", name: t("topUpOnlineName"), amount, when: s.when.replace("Today, ", ""), day: "today", method: "agent", agent: agentName, from: "online", to: "online", status: "confirmed", ref: "BL-TU-8304", date: s.date }, ...txs])
      app.replace("topupDoneOnline", { amount, via: "agent", agent: agentName, date: s.date })
    }, 9000)
    return () => clearTimeout(id)
  }, [])
  return (
    <Screen back title={t("cashAgent")} actions={<><Button type="secondary" onClick={() => app.back()}>{t("findAgent")}</Button><Button type="tertiary" onClick={() => app.back()}>{t("cancelCode")}</Button></>}>
      <Heading title={t("agentTitle")} text={t("agentText")} />
      <Card style={{ alignItems: "center", gap: 8 }}>
        <FakeQr size={160} seed={11} />
        <span className="t-c12 c-secondary">{t("agentCode")}</span>
        <span className="t-display c-primary" style={{ letterSpacing: 6, fontSize: 32, fontWeight: 700 }}>841 027</span>
        <Tag status="waiting">{t("validFor", { t: left > 0 ? label : "0:00" })}</Tag>
        <span className="t-c12 c-tertiary">{t("waitingAgent")}</span>
      </Card>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span className="t-b14 c-secondary">{t("cashToPay")}</span>
        <span className="t-amount c-primary">RM{rm(amount)}</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <span className="t-c12sb c-secondary">{t("payAt")}</span>
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: 12, borderRadius: 12, border: "1px solid var(--border-subtle)", background: "var(--bg-surface)" }}>
          <IconTile icon="payout" iconSize={20} />
          <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <span className="t-b14sb c-primary">{ag.name}</span>
            <span className="t-c12 c-secondary">{ag.meta[app.lang === "en" ? 0 : app.lang === "ms" ? 1 : 2]}</span>
          </span>
        </div>
      </div>
    </Screen>
  )
}

/* ---------- offers ---------- */

const OFFERS = [
  { img: "promo-first-tap", title: "o1Title", meta: "o1Meta", long: "o1Long", steps: ["o1Step1", "o1Step2", "o1Step3"], terms: "o1Terms", cta: "o1Cta", go: "pay" },
  { img: "promo-tamu", title: "o2Title", meta: "o2Meta", long: "o2Long", steps: ["o2Step1", "o2Step2", "o2Step3"], terms: "o2Terms", cta: "o1Cta", go: "pay" },
  { img: "promo-topup", title: "o3Title", meta: "o3Meta", long: "o3Long", steps: ["o3Step1", "o3Step2", "o3Step3"], terms: "o3Terms", cta: "o3Cta", go: "topup" },
] as const

export function OfferDetails() {
  const app = useApp()
  const { t } = app
  const o = OFFERS[Number(app.params.id ?? 0)] ?? OFFERS[0]
  return (
    <Screen back title={t("offerDetails")} actions={<Button onClick={() => (o.go === "pay" ? app.go("pay") : app.root("topup", { tab: 1 }))}>{t(o.cta)}</Button>}>
      <img src={img(`${o.img}.jpg`)} alt="" style={{ width: "100%", aspectRatio: "16 / 9", objectFit: "cover", borderRadius: 12 }} />
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span className="t-h3 c-primary">{t(o.title)}</span>
        <div><Tag status="info">{t(o.meta)}</Tag></div>
        <span className="t-b14 c-secondary">{t(o.long)}</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <span className="t-b16sb c-primary">{t("howItWorks")}</span>
        {o.steps.map((k, i) => (
          <div key={k} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
            <span className="t-c12sb c-brand" style={{ width: 24, height: 24, borderRadius: 12, background: "var(--bg-brand-subtle)", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>{i + 1}</span>
            <span className="t-b14 c-primary" style={{ paddingTop: 2 }}>{t(k)}</span>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 4, padding: 12, borderRadius: 8, background: "var(--bg-subtle)" }}>
        <span className="t-c12sb c-primary">{t("termsShort")}</span>
        <span className="t-c12 c-secondary">{t(o.terms)}</span>
      </div>
    </Screen>
  )
}
