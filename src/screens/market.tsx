import { useEffect, useRef, useState } from "react"
import { cleanAmount, market, padAmount, parseAmount, rm, splitDate, useApp } from "../store"
import type { Sale } from "../store"
import { zhTime } from "../strings"
import { Screen } from "../layout"
import { Alert, Button, Chip, Details, Dialog, List, Mark, Sheet, Tag, TextField, TxRow } from "../ui"
import { Icon } from "../icons"
import { FakeQr, newRef } from "./buyer"
import { useSales } from "./seller"

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

/** "22 Dec 2026, 10:12 AM" -> Date */
function stamp(date: string) {
  const m = date.match(/^(\d+) (\w{3}) (\d{4}),? ?(\d+):(\d+) (AM|PM)/)
  if (!m) return new Date(2026, 11, 22)
  const h = (Number(m[4]) % 12) + (m[6] === "PM" ? 12 : 0)
  return new Date(Number(m[3]), MONTHS.indexOf(m[2]), Number(m[1]), h, Number(m[5]))
}
function nowDate(d = new Date()) {
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
  return { time, date: `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${time}` }
}
function clock(d: Date, lang: string) {
  const s = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
  return lang === "zh" ? zhTime(s) : s
}
function startSession() {
  if (!market.startedAt) market.startedAt = new Date(Date.now() - 2.5 * 3600_000)
  market.endedAt = null
}

type Row = { id: string; name: string; amount: number; date: string; status: Sale["status"] | "cash"; sale?: Sale }
function useRows(): Row[] {
  const app = useApp()
  const { t } = app
  const digital: Row[] = app.sales.list
    .filter((x) => x.day === "today")
    .map((x) => ({ id: x.id, name: x.buyer.length <= 2 ? t("buyerMasked", { n: x.buyer }) : x.buyer, amount: x.amount, date: x.date, status: x.status, sale: x }))
  const cash: Row[] = market.cash.map((c) => ({ id: c.id, name: t("cashBuyer"), amount: c.amount, date: c.when, status: "cash" }))
  return [...digital, ...cash].sort((a, b) => stamp(b.date).getTime() - stamp(a.date).getTime())
}

/** Full-screen shop code with today's total and sales coming in live. */
export function Market() {
  const app = useApp()
  const { t, demo } = app
  const s = useSales()
  const rows = useRows()
  const [ending, setEnding] = useState(false)
  const [cashOpen, setCashOpen] = useState(false)
  const [flash, setFlash] = useState<{ a: number; name: string; key: number } | null>(null)
  const appRef = useRef(app)
  appRef.current = app
  startSession()

  // Keep the screen on while the seller is selling.
  useEffect(() => {
    let lock: { release: () => Promise<void> } | null = null
    const nav = navigator as Navigator & { wakeLock?: { request: (k: "screen") => Promise<{ release: () => Promise<void> }> } }
    nav.wakeLock?.request("screen").then((l) => { lock = l }).catch(() => {})
    return () => { lock?.release().catch(() => {}) }
  }, [])

  // Demo: a buyer pays every few seconds while market mode is open.
  useEffect(() => {
    const amounts = [3.5, 6, 8, 12, 4.5, 15, 7]
    let i = 0
    const id = setInterval(() => {
      const a = appRef.current
      const amount = amounts[i++ % amounts.length]
      const { time, date } = nowDate()
      const online = a.demo.buyerPays === "online"
      const sale: Sale = {
        id: `m${Date.now()}`, buyer: String(10 + Math.floor(Math.random() * 89)), amount, when: time, date, day: "today",
        method: online ? "online" : i % 2 ? "scan" : "tap", status: online || a.demo.online ? "confirmed" : "waiting", ref: newRef(),
      }
      a.setSales({ list: [sale, ...a.sales.list], ready: a.sales.ready + (sale.status === "confirmed" ? amount : 0) })
      setFlash({ a: amount, name: a.t("buyerMasked", { n: sale.buyer }), key: Date.now() })
    }, 8000)
    return () => clearInterval(id)
  }, [])
  useEffect(() => {
    if (!flash) return
    const id = setTimeout(() => setFlash(null), 3000)
    return () => clearTimeout(id)
  }, [flash])

  return (
    <Screen bar={false} nav="none" contentStyle={{ padding: "16px 16px 24px", gap: 16 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span aria-hidden="true" className={demo.online ? "live-dot" : undefined} style={{ width: 10, height: 10, borderRadius: 5, background: demo.online ? "var(--icon-success)" : "var(--icon-disabled)" }} />
          <span className="t-h4 c-primary">{t("marketMode")}</span>
        </span>
        <Button type="secondary" size="small" full={false} onClick={() => setEnding(true)}>{t("endMarket")}</Button>
      </div>
      {!demo.online && <Alert type="offline">{t("marketOffline")}</Alert>}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: "20px 16px", borderRadius: 16, background: "var(--bg-surface)", border: "1px solid var(--border-subtle)" }}>
        <span className="t-b16sb c-primary">Tamu Segar</span>
        <FakeQr size={232} seed={11} />
        <span className="t-b14 c-secondary" style={{ textAlign: "center" }}>{t("scanToPayType")}</span>
      </div>
      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "flex-end", padding: 16, borderRadius: 12, background: "var(--bg-brand)", overflow: "hidden" }}>
        <span style={{ display: "flex", flexDirection: "column", gap: 2, visibility: flash ? "hidden" : undefined }}>
          <span className="t-c12 c-on-brand" style={{ opacity: 0.8 }}>{t("todayTotal")}</span>
          <span className="t-amount-lg c-on-brand">RM{rm(s.collected)}</span>
        </span>
        <span className="t-c12sb c-on-brand" style={{ opacity: 0.8, visibility: flash ? "hidden" : undefined }}>{t("nSales", { n: s.count })}</span>
        {flash && (
          <span key={flash.key} role="status" className="t-b16sb market-flash" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, background: "var(--bg-success)", color: "var(--text-success)" }}>
            <Icon name="checkCircle" size={24} />
            {t("newSaleFrom", { a: rm(flash.a), name: flash.name })}
          </span>
        )}
      </div>
      <Button type="secondary" icon="topUp" onClick={() => setCashOpen(true)}>{t("addCashSale")}</Button>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <span className="t-c12sb c-secondary">{t("liveSales")}</span>
        {rows.length ? (
          <List>
            {rows.map((r) => (
              <TxRow
                key={r.id}
                name={r.name}
                meta={splitDate(r.date, app.lang).time}
                amount={`+ RM${rm(r.amount)}`}
                status={r.status === "cash" ? "confirmed" : r.status}
                statusLabel={r.status === "cash" ? t("cash") : r.status === "confirmed" ? t("paid") : t("waitingToSync")}
                onClick={r.sale ? () => app.go("received", { sale: r.sale }) : undefined}
              />
            ))}
          </List>
        ) : (
          <p className="t-b14 c-secondary" style={{ margin: 0 }}>{t("noSalesYet")}</p>
        )}
      </div>
      <span className="t-c12 c-secondary" style={{ textAlign: "center" }}>{t("screenStaysOn")}</span>
      {cashOpen && <CashSheet onClose={() => setCashOpen(false)} />}
      {ending && (
        <Dialog
          title={t("endMarketTitle")}
          onClose={() => setEnding(false)}
          actions={<>
            <Button onClick={() => { market.endedAt = new Date(); app.replace("marketSummary") }}>{t("endAndSummary")}</Button>
            <Button type="secondary" onClick={() => setEnding(false)}>{t("keepSelling")}</Button>
          </>}
        >
          {t("endMarketText")}
        </Dialog>
      )}
    </Screen>
  )
}

function CashSheet({ onClose }: { onClose: () => void }) {
  const app = useApp()
  const { t } = app
  const [value, setValue] = useState("")
  const a = parseAmount(value)
  const add = () => {
    const { date } = nowDate()
    market.cash = [...market.cash, { id: `c${Date.now()}`, amount: a, when: date }]
    app.setSales({ cash: app.sales.cash + a })
    app.notify({ title: t("cashSaleAdded"), body: `RM${rm(a)}`, tone: "success" })
    onClose()
  }
  return (
    <Sheet title={t("addCashSale")} onClose={onClose}>
      <p className="t-b14 c-secondary" style={{ margin: 0 }}>{t("cashSaleHint")}</p>
      <div style={{ display: "flex", gap: 8 }}>
        {[5, 10, 20].map((v) => <Chip key={v} selected={a === v} onClick={() => setValue(v.toFixed(2))}>RM{v}</Chip>)}
      </div>
      <TextField label={t("amount")} prefix="RM" value={value} onChange={(v) => setValue(cleanAmount(v))} onBlur={() => setValue(padAmount(value))} inputMode="decimal" />
      <Button disabled={!a} onClick={add}>{t("addAmount", { a: rm(a) })}</Button>
    </Sheet>
  )
}

/** End-of-day summary after market mode. */
export function MarketSummary() {
  const app = useApp()
  const { t } = app
  const s = useSales()
  const rows = useRows()
  startSession()
  // The day starts with the first sale or when market mode was opened, whichever is earlier.
  // Every row here is from today, so compare by time of day.
  const start = market.startedAt!
  const firstRow = rows.length ? stamp(rows[rows.length - 1].date) : null
  const first = firstRow ? new Date(start.getFullYear(), start.getMonth(), start.getDate(), firstRow.getHours(), firstRow.getMinutes()) : null
  const from = first && first < start ? first : start
  const to = market.endedAt ?? new Date()
  const mins = Math.max(1, Math.round((to.getTime() - from.getTime()) / 60000))
  const dur = mins >= 60 ? t("durHM", { h: Math.floor(mins / 60), m: mins % 60 }) : t("durM", { m: mins })
  // Busiest hour from today's sales, cash included
  const byHour = new Map<number, number>()
  for (const r of rows) { const h = stamp(r.date).getHours(); byHour.set(h, (byHour.get(h) ?? 0) + 1) }
  const top = [...byHour.entries()].sort((a, b) => b[1] - a[1])[0]
  const hourLabel = top ? `${clock(new Date(2026, 0, 1, top[0]), app.lang)} – ${clock(new Date(2026, 0, 1, top[0] + 1), app.lang)}` : "—"
  const confirmed = s.digital - s.waitingSum
  return (
    <Screen
      title={t("marketSummary")}
      onBack={() => app.root("sellerHome")}
      actions={<>
        {app.sales.ready > 0 && <Button onClick={() => app.root("payoutS")}>{t("goToPayout")}</Button>}
        <Button type={app.sales.ready > 0 ? "secondary" : "primary"} onClick={() => app.root("sellerHome")}>{t("done")}</Button>
      </>}
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, textAlign: "center" }}>
        <Mark icon="checkCircle" tone="brand-subtle" size={72} />
        <span className="t-c12 c-secondary">{t("todayAtMarket")}</span>
        <span className="t-amount-lg c-primary">RM{rm(s.collected)}</span>
        <span className="t-b14 c-secondary">{t("nSales", { n: s.count })} · {t("marketHours", { from: clock(from, app.lang), to: clock(to, app.lang) })}</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", background: "var(--bg-surface)", borderRadius: 12, padding: "4px 16px", border: "1px solid var(--border-subtle)" }}>
        <Details
          tight
          rows={[
            [t("digital"), `RM${rm(s.digital)}`],
            [t("cash"), `RM${rm(app.sales.cash)}`],
            [t("confirmedLabel"), `RM${rm(confirmed)}`],
            [t("waitingToSync"), s.waitingSum > 0 ? <Tag status="waiting">RM{rm(s.waitingSum)}</Tag> : "RM0.00"],
            [t("openFor"), dur],
            [t("busiestHour"), hourLabel],
          ]}
        />
      </div>
      {s.waitingSum > 0 && <Alert type="info">{t("summaryWaiting", { a: rm(s.waitingSum) })}</Alert>}
      <Button type="tertiary" icon="share">{t("shareSummary")}</Button>
    </Screen>
  )
}
