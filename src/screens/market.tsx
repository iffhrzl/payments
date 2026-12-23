import { useState } from "react"
import { cleanAmount, market, padAmount, parseAmount, rm, splitDate, useApp } from "../store"
import type { Sale } from "../store"
import { zhTime } from "../strings"
import { Screen } from "../layout"
import { Alert, Button, Chip, Details, Mark, Sheet, Tag, TextField } from "../ui"
import { useSales } from "./seller"

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

/** "22 Dec 2026, 10:12 AM" -> Date */
function stamp(date: string) {
  const m = date.match(/^(\d+) (\w{3}) (\d{4}),? ?(\d+):(\d+) (AM|PM)/)
  if (!m) return new Date(2026, 11, 22)
  const h = (Number(m[4]) % 12) + (m[6] === "PM" ? 12 : 0)
  return new Date(Number(m[3]), MONTHS.indexOf(m[2]), Number(m[1]), h, Number(m[5]))
}
export function stampNow(d = new Date()) {
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
  return { time, date: `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${time}` }
}
function clock(d: Date, lang: string) {
  const s = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
  return lang === "zh" ? zhTime(s) : s
}
function startSession() {
  if (!market.startedAt) market.startedAt = new Date()
}

type Row = { id: string; name: string; amount: number; date: string; status: Sale["status"] | "cash"; sale?: Sale }
export function useSaleRows(): Row[] {
  const app = useApp()
  const { t } = app
  const digital: Row[] = app.sales.list
    .filter((x) => x.day === "today")
    .map((x) => ({ id: x.id, name: x.buyer.length <= 2 ? t("buyerMasked", { n: x.buyer }) : x.buyer, amount: x.amount, date: x.date, status: x.status, sale: x }))
  const cash: Row[] = market.cash.map((c) => ({ id: c.id, name: t("cashBuyer"), amount: c.amount, date: c.when, status: "cash" }))
  return [...digital, ...cash].sort((a, b) => stamp(b.date).getTime() - stamp(a.date).getTime())
}

export function CashSheet({ onClose }: { onClose: () => void }) {
  const app = useApp()
  const { t } = app
  const [value, setValue] = useState("")
  const a = parseAmount(value)
  const add = () => {
    const { date } = stampNow()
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

/** Summary of today’s sales, opened from the shop code screen. */
export function MarketSummary() {
  const app = useApp()
  const { t } = app
  const s = useSales()
  const rows = useSaleRows()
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
      back
      actions={<>
        {app.sales.ready > 0 && <Button onClick={() => app.root("payoutS")}>{t("goToPayout")}</Button>}
        <Button type={app.sales.ready > 0 ? "secondary" : "primary"} onClick={app.back}>{t("done")}</Button>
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
