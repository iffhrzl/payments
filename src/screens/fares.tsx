import { useEffect, useState } from "react"
import { OFFLINE_LIMIT, rm, splitDate, useApp } from "../store"
import type { Tx } from "../store"
import type { StringKey } from "../strings"
import { Screen } from "../layout"
import { Alert, Button, Details, PaymentOption, Segmented, Tag } from "../ui"
import { Icon } from "../icons"
import { FakeQr, newRef, nowStamp } from "./buyer"
import { PointsEarned, UsePoints, itemOf, pointsToUse } from "./points"
import { markVoucherUsed, takePoints } from "../points"
import { Switch } from "../ui"

/* ---------- routes (sample fares for the prototype) ---------- */

export type Kind = "boat" | "taxi" | "bus"
export type Route = { id: string; kind: Kind; operator: string; from: string; to: string; fare: number; mins: number }
export const ROUTES: Route[] = [
  { id: "b1", kind: "boat", operator: "Rejang Express", from: "Sibu", to: "Kapit", fare: 35, mins: 180 },
  { id: "b2", kind: "boat", operator: "Rejang Express", from: "Sibu", to: "Kanowit", fare: 15, mins: 75 },
  { id: "b3", kind: "boat", operator: "Rejang Express", from: "Kapit", to: "Belaga", fare: 45, mins: 270 },
  { id: "t1", kind: "taxi", operator: "Kapit Jetty Taxi", from: "Kapit jetty", to: "Rumah Panjai", fare: 8, mins: 25 },
  { id: "t2", kind: "taxi", operator: "Kapit Jetty Taxi", from: "Kapit", to: "Song", fare: 12, mins: 50 },
  { id: "r1", kind: "bus", operator: "Bas Kampung Kapit", from: "Kapit town", to: "Nanga Baleh", fare: 6, mins: 40 },
  { id: "r2", kind: "bus", operator: "Keningau Rural Bus", from: "Keningau", to: "Tambunan", fare: 8, mins: 55 },
]
const KINDS: [Kind, StringKey][] = [["boat", "expressBoat"], ["taxi", "riverTaxi"], ["bus", "ruralBus"]]
export const routeOf = (id?: string) => ROUTES.find((r) => r.id === id) ?? ROUTES[0]
function dur(app: ReturnType<typeof useApp>, m: number) {
  return m >= 60 && m % 60 === 0 ? app.t("durH", { h: m / 60 }) : m >= 60 ? app.t("durHM", { h: Math.floor(m / 60), m: m % 60 }) : app.t("durM", { m })
}

/* ---------- choose a ride ---------- */

export function Fares() {
  const app = useApp()
  const { t } = app
  const [kind, setKind] = useState<Kind>("boat")
  const [sel, setSel] = useState("b1")
  const [pax, setPax] = useState(1)
  const list = ROUTES.filter((r) => r.kind === kind)
  const route = routeOf(sel)
  const total = route.fare * pax
  return (
    <Screen
      back
      title={t("fareTitle")}
      contentStyle={{ gap: 20 }}
      actions={
        <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="t-b14 c-secondary">{t("fareTotal")}</span>
            <span className="t-amount c-primary">RM{rm(total)}</span>
          </div>
          <Button onClick={() => app.go("farePay", { route: route.id, pax })}>{t("continue")}</Button>
        </>
      }
    >
      <p className="t-b14 c-secondary" style={{ margin: 0 }}>{t("fareIntro")}</p>
      <Segmented
        box
        options={KINDS.map(([kd, k]) => ({ label: t(k), icon: kd === "boat" ? "boat" as const : kd === "bus" ? "bus" as const : "riverTaxi" as const }))}
        active={KINDS.findIndex(([k]) => k === kind)}
        onChange={(i) => { const k = KINDS[i][0]; setKind(k); setSel(ROUTES.find((r) => r.kind === k)!.id) }}
      />
      <div role="radiogroup" aria-label={t("routeLabel")} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span className="t-c12sb c-primary">{t("routeLabel")}</span>
        {list.map((r) => (
          <button key={r.id} type="button" role="radio" aria-checked={r.id === sel} onClick={() => setSel(r.id)} style={{ display: "flex", alignItems: "center", gap: 12, padding: 16, borderRadius: 12, textAlign: "left", background: r.id === sel ? "var(--bg-brand-subtle)" : "var(--bg-surface)", border: r.id === sel ? "2px solid var(--border-brand)" : "1px solid var(--border-subtle)" }}>
            <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
              <span className="t-b14sb c-primary">{r.from} → {r.to}</span>
              <span className="t-c12 c-secondary">{r.operator} · {dur(app, r.mins)}</span>
            </span>
            <span className="t-b16sb c-primary">RM{rm(r.fare)}</span>
          </button>
        ))}
        <span className="t-c12 c-secondary">{t("sampleFares")}</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <span className="t-b14sb c-primary">{t("passengers")}</span>
          <span className="t-c12 c-secondary">{t("fareEach", { a: rm(route.fare) })}</span>
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button type="button" aria-label="−" disabled={pax <= 1} onClick={() => setPax(pax - 1)} className="t-h4" style={stepBtn(pax <= 1)}>−</button>
          <span className="t-b16sb c-primary" aria-live="polite" style={{ minWidth: 20, textAlign: "center" }}>{pax}</span>
          <button type="button" aria-label="+" disabled={pax >= 5} onClick={() => setPax(pax + 1)} className="t-h4" style={stepBtn(pax >= 5)}>+</button>
        </span>
      </div>
    </Screen>
  )
}
const stepBtn = (off: boolean) => ({ width: 40, height: 40, borderRadius: 20, border: "1px solid var(--border-default)", background: "var(--bg-surface)", color: off ? "var(--text-disabled)" : "var(--text-primary)", display: "flex", alignItems: "center", justifyContent: "center" })

/* ---------- pay ---------- */

export function FarePay() {
  const app = useApp()
  const { t, demo } = app
  const route = routeOf(app.params.route as string)
  const pax = Number(app.params.pax ?? 1)
  const full = route.fare * pax
  const [how, setHow] = useState<"tap" | "scan" | "online">("tap")
  // A fare voucher for this kind of ride, saved on the phone, works with or without internet.
  const voucher = app.points.vouchers.find((v) => !v.used && itemOf(v.item).kind === "fare" && itemOf(v.item).fare === route.kind)
  const [useV, setUseV] = useState(!!voucher)
  const [usePts, setUsePts] = useState(false)
  const vOff = voucher && useV ? Math.min(itemOf(voucher.item).value, full) : 0
  const ptsUsed = how === "online" && usePts && demo.online ? pointsToUse(app, full - vOff) : 0
  const total = Math.round((full - vOff - ptsUsed / 100) * 100) / 100
  const [busy, setBusy] = useState(false)
  const paused = demo.pocketState === "paused"
  const offline = how !== "online"
  const err = offline
    ? paused ? t("pocketPausedTitle") : total > OFFLINE_LIMIT ? t("fareOverLimit") : total > app.pocket ? t("pocketTooLow", { a: rm(app.pocket) }) : null
    : !demo.online ? t("festiveNeedsNetText") : total > app.balance ? t("festiveOver", { a: rm(app.balance) }) : null
  useEffect(() => {
    if (!busy) return
    const id = setTimeout(() => {
      const s = nowStamp()
      const tx: Tx = {
        id: `f${Date.now()}`, kind: "payment", name: `${route.operator}`, amount: total, when: s.when, day: "today",
        method: how === "online" ? "duitnow" : how, from: offline ? "pocket" : "online",
        status: offline && !demo.online ? "waiting" : "confirmed", ref: newRef(), date: s.date,
        fare: { route: route.id, pax, ticket: `TK-${Math.floor(100000 + Math.random() * 899999)}` }, ptsUsed: ptsUsed || undefined,
      }
      if (voucher && vOff) app.setPoints((p) => markVoucherUsed(p, voucher.id))
      if (ptsUsed) app.setPoints((p) => takePoints(p, ptsUsed, { id: `s${tx.id}`, kind: "spend", label: route.operator, pts: -ptsUsed, date: s.date }))
      if (offline) app.setPocket(Math.round((app.pocket - total) * 100) / 100)
      else app.setBalance(Math.round((app.balance - total) * 100) / 100)
      app.setTxs((txs) => [tx, ...txs])
      app.replace("fareTicket", { tx })
    }, offline ? 2200 : 900)
    return () => clearTimeout(id)
  }, [busy])
  if (busy)
    return (
      <Screen back title={t("payFare")} contentStyle={{ gap: 24, alignItems: "center", justifyContent: "center", textAlign: "center" }}>
        <span className="live-dot" style={{ width: 120, height: 120, borderRadius: 60, background: "var(--bg-brand-subtle)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon name={how === "tap" ? "tap" : how === "scan" ? "receive" : "wallet"} size={48} color="var(--icon-brand)" />
        </span>
        <span className="t-h4 c-primary">{t("connecting")}</span>
        <span className="t-b14 c-secondary">{how === "tap" ? t("holdToConductor") : how === "scan" ? t("scanJettyHint") : t("payingTo", { a: rm(total), name: route.operator })}</span>
      </Screen>
    )
  return (
    <Screen
      back
      title={t("payFare")}
      contentStyle={{ gap: 20 }}
      actions={<Button disabled={!!err} onClick={() => setBusy(true)}>{t("payAmount", { a: rm(total) })}</Button>}
    >
      <div style={{ display: "flex", flexDirection: "column", background: "var(--bg-surface)", borderRadius: 12, padding: "4px 16px", border: "1px solid var(--border-subtle)" }}>
        <Details
          tight
          rows={[
            [t("operatorLabel"), route.operator],
            [t("routeLabel"), `${route.from} → ${route.to}`],
            [t("passengers"), String(pax)],
            ...(vOff ? [[t("voucherLabel"), `− RM${rm(vOff)}`] as [string, string]] : []),
            ...(ptsUsed ? [[t("pointsUsedRow"), `− RM${rm(ptsUsed / 100)}`] as [string, string]] : []),
            [t("fareTotal"), <span className="t-amount c-brand">RM{rm(total)}</span>],
          ]}
        />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span className="t-c12sb c-primary">{t("howToPay")}</span>
        <PaymentOption icon="tap" title={t("tapConductor")} description={t("fromPocketNoNet", { a: rm(app.pocket) })} selected={how === "tap"} onClick={() => setHow("tap")} />
        <PaymentOption icon="receive" title={t("scanJetty")} description={t("fromPocketNoNet", { a: rm(app.pocket) })} selected={how === "scan"} onClick={() => setHow("scan")} />
        <PaymentOption icon="wallet" title={t("onlineBalance")} description={t("onlineNoLimit")} selected={how === "online"} disabled={!demo.online} onClick={() => setHow("online")} />
      </div>
      {voucher && (
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: 16, borderRadius: 12, border: "1px solid var(--border-subtle)" }}>
          <Icon name="gift" size={20} color="var(--icon-brand)" />
          <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
            <span className="t-b14sb c-primary">{t("useVoucherX", { a: rm(itemOf(voucher.item).value) })}</span>
            <span className="t-c12 c-secondary">{voucher.code} · {t("worksOffline")}</span>
          </span>
          <Switch on={useV} onChange={setUseV} label={t("voucherLabel")} />
        </div>
      )}
      {how === "online" && <UsePoints amount={full - vOff} on={usePts} onChange={setUsePts} />}
      {err && <Alert type="error">{err}</Alert>}
    </Screen>
  )
}

/* ---------- ticket ---------- */

export function FareTicket() {
  const app = useApp()
  const { t } = app
  const tx = app.params.tx as Tx
  const f = tx.fare!
  const route = routeOf(f.route)
  const d = splitDate(tx.date, app.lang)
  return (
    <Screen
      onBack={() => app.root("home")}
      title={t("ticketTitle")}
      contentStyle={{ gap: 16 }}
      actions={<Button onClick={() => app.root("home")}>{t("done")}</Button>}
    >
      <div style={{ display: "flex", flexDirection: "column", borderRadius: 16, overflow: "hidden", border: "1px solid var(--border-subtle)", background: "var(--bg-surface)" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4, padding: 16, background: "var(--bg-brand)" }}>
          <span className="t-c12 c-on-brand" style={{ opacity: 0.8 }}>{route.operator} · {t(KINDS.find(([k]) => k === route.kind)![1])}</span>
          <span className="t-h3 c-on-brand">{route.from} → {route.to}</span>
          <span className="t-c12 c-on-brand" style={{ opacity: 0.8 }}>{d.day}, {d.time}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "20px 16px", borderBottom: "2px dashed var(--border-subtle)" }}>
          <FakeQr size={150} seed={Number(f.ticket.slice(3)) % 97} />
          <span className="t-b14sb c-primary">{f.ticket}</span>
          <span className="t-c12 c-secondary" style={{ textAlign: "center" }}>{t("showConductor")}</span>
        </div>
        <div style={{ padding: "4px 16px" }}>
          <Details
            tight
            rows={[
              [t("passengers"), String(f.pax)],
              [t("method"), tx.method === "tap" ? t("tapPhones") : tx.method === "scan" ? t("scanCode") : t("onlineBalance")],
              [t("status"), tx.status === "confirmed" ? <Tag status="confirmed">{t("paid")}</Tag> : <Tag status="waiting">{t("waitingToSync")}</Tag>],
              [t("amount"), <span className="t-amount c-brand">RM{rm(tx.amount)}</span>],
            ]}
          />
        </div>
      </div>
      {tx.status === "waiting" && <Alert type="info" title={t("ticketWorksOffline")}>{t("ticketWorksOfflineText")}</Alert>}
      <PointsEarned tx={tx} />
    </Screen>
  )
}
