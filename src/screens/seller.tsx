import { useEffect, useRef, useState } from "react"
import { OFFLINE_LIMIT, cleanAmount, market, padAmount, parseAmount, parseDate, readState, rm, shiftDate, splitDate, useApp } from "../store"
import type { Sale } from "../store"
import { Centered, Heading, Screen } from "../layout"
import { Alert, Button, Card, CheckList, Chip, CodeBoxes, DateFilter, Details, List, Mark, Segmented, HomeSkeleton, ListSkeleton, Steps, Tabs, Tag, TextField, Timeline, TxRow, useFirstLoad } from "../ui"
import type { DateRange, Step } from "../ui"
import { inRange } from "../ui"
import { Icon } from "../icons"
import { IllustrationBox, formatPhone, useCountdown, useOtp } from "./account"
import { BankField, FakeQr, SelectField, newRef } from "./buyer"
import { CashSheet, stampNow, useSaleRows } from "./market"

export function useSales() {
  const app = useApp()
  const waiting = app.sales.list.filter((s) => s.status === "waiting")
  const waitingSum = waiting.reduce((s, x) => s + x.amount, 0)
  const digital = app.sales.list.reduce((s, x) => s + x.amount, 0)
  return { waiting, waitingSum, digital, collected: digital + app.sales.cash, count: app.sales.list.length + 4 + market.cash.length }
}

/* ---------- seller onboarding ---------- */

export function SellerSignIn() {
  const app = useApp()
  const { t } = app
  const [phone, setPhone] = useState("12-345 6789")
  const otp = useOtp(() => { app.setSellerReady(true); app.setAccount("seller"); app.root("sellerHome") })
  const [n, setN] = useState(0)
  const [left, label] = useCountdown(42, n)
  return (
    <Screen back title={t("sellerAccount")} actions={<Button type="secondary" onClick={() => app.go("sellerSetup")}>{t("setUpSeller")}</Button>}>
      <Heading title={t("sellerSignIn")} text={t("sellerSignInText")} />
      <TextField label={t("phoneNumber")} prefix="+60" value={phone} onChange={(v) => setPhone(formatPhone(v))} inputMode="tel" helper={t("filledFromBuyer")} />
      <CodeBoxes value={otp.code} onChange={otp.setCode} error={otp.bad} shake={otp.shake} />
      {otp.err && <span className="t-c12 c-danger">{otp.err}</span>}
      {left > 0 ? <span className="t-c12 c-tertiary">{t("resendIn", { t: label })}</span> : <button type="button" className="t-b14sb c-brand" onClick={() => setN(n + 1)} style={{ background: "none", border: 0, padding: 0, alignSelf: "flex-start" }}>{t("resendCode")}</button>}
      <Alert type="info" title={t("noSellerYet")}>{t("noSellerYetText")}</Alert>
    </Screen>
  )
}

export function SellerSetup() {
  const app = useApp()
  const { t } = app
  return (
    <Screen back title={t("setUpSeller")} actions={<Button onClick={() => app.go("sellerStep1")}>{t("start")}</Button>}>
      <IllustrationBox icon="receive" height={150} ring={104} border={false} />
      <Heading title={t("sellerPitch")} />
      <Card>
        <span className="t-b14sb c-primary">{t("whatYouGet")}</span>
        <CheckList items={[t("get1"), t("get2"), t("get3")]} />
      </Card>
      <Card tone="subtle" border={false}>
        <span className="t-b14sb c-primary">{t("haveReady")}</span>
        <CheckList icon="check" tone="brand" items={[t("ready1"), t("ready2"), t("ready3"), t("ready4")]} />
      </Card>
    </Screen>
  )
}

const sellerForm = { name: "Tamu Segar", type: 0, where: "Tamu Tamparuli, Sabah", ssm: "", bank: "Bank Islam", account: "1201 2345 6789" }

const PLACES = ["Tamu Tamparuli, Sabah", "Tamu Kota Belud, Sabah", "Gaya Street, Kota Kinabalu", "Satok Weekend Market, Kuching"]

export function SellerStep1() {
  const app = useApp()
  const { t } = app
  const [f, setF] = useState(sellerForm)
  const types = t("sellTypes").split("|")
  const places = [...PLACES, t("placeOther")]
  return (
    <Screen back title={t("setUpSeller")} actions={<Button disabled={!f.name.trim()} onClick={() => { Object.assign(sellerForm, f); app.go("sellerStep2") }}>{t("continue")}</Button>}>
      <Steps total={4} current={1} label={t("sStep", { n: 1, label: t("sStep1") })} />
      <TextField label={t("businessName")} value={f.name} onChange={(v) => setF({ ...f, name: v })} helper={t("businessNameHint")} />
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span className="t-c12sb c-secondary">{t("whatSell")}</span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {types.map((x, i) => <Chip key={x} grow={false} selected={f.type === i} onClick={() => setF({ ...f, type: i })}>{x}</Chip>)}
        </div>
      </div>
      <SelectField label={t("whereSell")} options={places.map((name) => ({ name }))} value={Math.max(0, places.indexOf(f.where))} onChange={(i) => setF({ ...f, where: places[i] })} />
      <TextField label={t("ssm")} value={f.ssm} onChange={(v) => setF({ ...f, ssm: v.replace(/\D/g, "").slice(0, 12) })} placeholder="e.g. 202301012345" inputMode="numeric" helper={t("ssmHint")} />
    </Screen>
  )
}

export function SellerStep2() {
  const app = useApp()
  const { t } = app
  const [acc, setAcc] = useState(sellerForm.account)
  const [bank, setBank] = useState(sellerForm.bank)
  return (
    <Screen back title={t("setUpSeller")} actions={<Button disabled={acc.replace(/\D/g, "").length < 8} onClick={() => { Object.assign(sellerForm, { account: acc, bank }); app.go("sellerStep3") }}>{t("continue")}</Button>}>
      <Steps total={4} current={2} label={t("sStep", { n: 2, label: t("sStep2") })} />
      <Heading title={t("whereMoney")} />
      <BankField value={bank} onChange={setBank} />
      <TextField label={t("accountNumber")} value={acc} onChange={(v) => setAcc(v.replace(/[^\d ]/g, ""))} inputMode="numeric" />
      <TextField label={t("accountHolder")} value="IFFAH BINTI REZALI" readOnly helper={t("accountHolderHint")} />
      <Alert type="info" title={t("rm001")}>{t("rm001Text")}</Alert>
    </Screen>
  )
}

export function SellerStep3() {
  const app = useApp()
  const { t } = app
  return (
    <Screen
      back
      title={t("setUpSeller")}
      actions={
        <>
          <Button onClick={() => app.go("sellerStep4")}>{t("takePhoto")}</Button>
          <Button type="secondary" onClick={() => app.go("sellerStep4")}>{t("uploadGallery")}</Button>
        </>
      }
    >
      <Steps total={4} current={3} label={t("sStep", { n: 3, label: t("sStep3") })} />
      <Heading title={t("stallPhoto")} text={t("stallPhotoText")} />
      <IllustrationBox icon="home" height={220} ring={104} />
      <Alert type="info" title={t("tips")}>{t("stallTips")}</Alert>
    </Screen>
  )
}

export function SellerStep4() {
  const app = useApp()
  const { t } = app
  const [agree, setAgree] = useState(true)
  const types = t("sellTypes").split("|")
  return (
    <Screen
      back
      title={t("setUpSeller")}
      actions={
        <>
          <Button disabled={!agree} onClick={() => { app.setSellerReady(true); app.go("sellerReady") }}>{t("submit")}</Button>
          <Button type="secondary" onClick={() => app.go("sellerStep1")}>{t("edit")}</Button>
        </>
      }
    >
      <Steps total={4} current={4} label={t("sStep", { n: 4, label: t("sStep4") })} />
      <Details
        rows={[
          [t("business"), sellerForm.name],
          [t("type"), types[sellerForm.type]],
          [t("where"), sellerForm.where.split(",")[0]],
          ["SSM", sellerForm.ssm || t("notAdded")],
          [t("payoutTo"), `${sellerForm.bank} •••• ${sellerForm.account.replace(/\D/g, "").slice(-4)}`],
          [t("stallPhotoLabel"), <Tag status="confirmed">{t("added")}</Tag>],
        ]}
      />
      <button type="button" onClick={() => setAgree(!agree)} style={{ display: "flex", gap: 12, background: "none", border: 0, padding: 0, textAlign: "left", alignItems: "flex-start" }}>
        <span style={{ width: 22, height: 22, borderRadius: 4, flex: "none", display: "flex", alignItems: "center", justifyContent: "center", background: agree ? "var(--bg-brand)" : "var(--bg-surface)", border: agree ? 0 : "1.5px solid var(--border-strong)" }}>
          {agree && <Icon name="check" size={16} color="var(--icon-on-brand)" />}
        </span>
        <span className="t-c12 c-primary">{t("agreeTerms")}</span>
      </button>
    </Screen>
  )
}

export function SellerReady() {
  const app = useApp()
  const { t } = app
  return (
    <Centered
      actions={
        <>
          <Button onClick={() => { app.setAccount("seller"); app.root("sellerHome") }}>{t("goSellerHome")}</Button>
          <Button type="secondary" onClick={() => { app.setAccount("seller"); app.root("receive", { mode: 1 }) }}>{t("printCode")}</Button>
        </>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        <Mark />
        <Heading center size="h3" title={t("sellerReady")} text={t("sellerReadyText")} />
      </div>
      <Details rows={[[t("sellerName"), sellerForm.name], [t("payouts"), <Tag status="waiting">{t("checking")}</Tag>], [t("switchBack"), t("switchBackValue")]]} />
    </Centered>
  )
}

/* ---------- seller home + receive ---------- */

export function SellerHome() {
  const app = useApp()
  const { t, demo } = app
  const s = useSales()
  const loading = useFirstLoad("sellerHome", demo.online)
  if (loading) return <Screen nav="home" contentStyle={{ padding: "20px 16px 24px" }}><HomeSkeleton seller /></Screen>
  return (
    <Screen nav="home" contentStyle={{ padding: "20px 16px 24px" }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span className="t-h4 c-primary">{t("hi", { name: "Iffah" })}</span>
          <Tag status="info">{t("seller")}</Tag>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" aria-label={t("notifications")} onClick={() => app.go("notifications")} style={{ position: "relative", width: 40, height: 40, borderRadius: 20, background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon name="bell" size={20} color="var(--icon-primary)" />
            {!(readState.updates && readState.offers) && <span style={{ position: "absolute", top: 6, right: 7, width: 10, height: 10, borderRadius: 5, background: "var(--action-danger)", border: "2px solid var(--bg-surface)" }} />}
          </button>
          <button type="button" aria-label={demo.online ? t("profileOnline") : t("profileOffline")} onClick={() => app.root("profile")} className="t-b14sb c-brand" style={{ position: "relative", width: 40, height: 40, borderRadius: 999, background: "var(--bg-brand-subtle)", border: 0 }}>
            IR
            <span aria-hidden="true" style={{ position: "absolute", right: -1, bottom: -1, width: 12, height: 12, borderRadius: 6, background: demo.online ? "var(--icon-success)" : "var(--icon-disabled)", border: "2px solid var(--bg-surface)" }} />
          </button>
        </div>
      </div>
      {!demo.online && <Alert type="offline" title={t("noInternet")}>{t("getOnlineCollect")}</Alert>}
      <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: 16, borderRadius: 12, background: "var(--bg-brand)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <span className="t-c12 c-on-brand" style={{ opacity: 0.8 }}>{t("collectedToday")}</span>
            <span className="t-amount-lg c-on-brand">RM{rm(s.collected)}</span>
          </div>
          <span className="t-c12sb c-on-brand" style={{ opacity: 0.8 }}>{t("nPayments", { n: s.count })}</span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {[[t("cash"), app.sales.cash], [t("digital"), s.digital]].map(([k, v]) => (
            <div key={String(k)} style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2, padding: 12, borderRadius: 8, background: "var(--bg-surface)" }}>
              <span className="t-c12 c-secondary">{k}</span>
              <span className="t-b16sb c-primary">RM{rm(Number(v))}</span>
            </div>
          ))}
        </div>
      </div>
      {s.waiting.length > 0 && (
        <Card border={false} style={{ gap: 8 }} onClick={() => app.root("sellerActivity")}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <span className="t-c12 c-secondary">{t("waitingForInternet")}</span>
              <span className="t-amount c-primary">RM{rm(s.waitingSum)}</span>
            </div>
            <Tag status="waiting">{t("nPayments", { n: s.waiting.length })}</Tag>
          </div>
          <span className="t-c12 c-secondary">{t("yoursOnceSync")}</span>
        </Card>
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <Button icon="receive" onClick={() => app.go("receive")}>{t("receivePayment")}</Button>
        <Button type="tertiary" onClick={() => { app.setAccount("buyer"); app.root("home") }}>{t("switchBuyerView")}</Button>
      </div>
    </Screen>
  )
}

export function Receive() {
  const app = useApp()
  const { t } = app
  const [mode, setMode] = useState(Number(app.params.mode ?? 0))
  const [value, setValue] = useState("15.00")
  const a = parseAmount(value)
  return (
    <Screen
      title={t("receive")}
      nav="home"
      contentStyle={{ padding: "24px 16px", gap: 20 }}
      actions={<Button disabled={mode === 0 && !a} onClick={() => app.go("receiveCode", { amount: mode === 0 ? a : 0 })}>{mode === 0 ? t("createCode") : t("showStaticCode")}</Button>}
    >
      <Segmented options={[{ label: t("iEnter") }, { label: t("buyerEnters") }]} active={mode} onChange={setMode} />
      {mode === 0 && (
        <TextField label={t("amountToCollect")} prefix="RM" value={value} onChange={(v) => setValue(cleanAmount(v))} onBlur={() => setValue(padAmount(value))} inputMode="decimal" autoFocus helper={t("buyerLimitHint")} error={a > OFFLINE_LIMIT && app.demo.buyerPays === "pocket" ? t("buyerLimitHint") : undefined} />
      )}
      <Alert type="info">{mode === 0 ? t("receiveInfo") : t("receiveInfoStatic")}</Alert>
    </Screen>
  )
}

export function ReceiveCode() {
  const app = useApp()
  const { t, demo } = app
  const amount = Number(app.params.amount ?? 15)
  const fixed = amount > 0
  const [n, setN] = useState(0)
  const [left, label] = useCountdown(fixed ? 120 : 0, n)
  const [paid, setPaid] = useState(false)
  const [cashOpen, setCashOpen] = useState(false)
  const rows = useSaleRows()
  const expired = fixed && left <= 0 && !paid
  if (!fixed && !market.startedAt) market.startedAt = new Date()
  const appRef = useRef(app)
  appRef.current = app
  // Demo buyers pay a few seconds after the code shows. A one-time code is paid once; the shop code keeps
  // taking payments, like a market day. The seller stays on this screen and gets a pop-down notification.
  useEffect(() => {
    if (expired || paid) return
    const amounts = [18, 6, 3.5, 12, 8, 4.5]
    let i = 0
    const pay = () => {
      const a = appRef.current
      const value = fixed ? amount : amounts[i++ % amounts.length]
      const { time, date } = stampNow()
      const online = a.demo.buyerPays === "online"
      const sale: Sale = { id: `s${Date.now()}`, buyer: fixed ? "Aminah" : String(10 + Math.floor(Math.random() * 89)), amount: value, when: time, date, day: "today", method: online ? "online" : fixed || i % 2 ? "tap" : "scan", status: online || a.demo.online ? "confirmed" : "waiting", ref: newRef() }
      a.setSales({ list: [sale, ...a.sales.list], ready: a.sales.ready + (sale.status === "confirmed" ? value : 0) })
      if (fixed) setPaid(true)
      const who = sale.buyer.length <= 2 ? a.t("buyerMasked", { n: sale.buyer }) : sale.buyer
      a.notify({
        title: a.t("paymentReceived"),
        body: `${a.t("receivedNote", { a: rm(value), name: who, status: sale.status === "confirmed" ? a.t("paid") : a.t("waitingToSync") })}. ${a.t("tapToView")}`,
        onClick: () => a.go("received", { sale }),
      })
    }
    if (fixed) { const id = setTimeout(pay, 5000); return () => clearTimeout(id) }
    const first = setTimeout(pay, 5000)
    const id = setInterval(pay, 12000)
    return () => { clearTimeout(first); clearInterval(id) }
  }, [n, expired])
  // Keep the screen on while the shop code is showing.
  useEffect(() => {
    if (fixed) return
    let lock: { release: () => Promise<void> } | null = null
    const nav = navigator as Navigator & { wakeLock?: { request: (k: "screen") => Promise<{ release: () => Promise<void> }> } }
    nav.wakeLock?.request("screen").then((l) => { lock = l }).catch(() => {})
    return () => { lock?.release().catch(() => {}) }
  }, [])
  return (
    <Screen
      back
      title={fixed ? t("receive") : t("myShopCodeTitle")}
      nav="home"
      contentStyle={{ padding: "24px 16px", gap: 20, alignItems: "center" }}
      actions={expired ? <Button onClick={() => setN(n + 1)}>{t("newCode")}</Button> : fixed ? <Button type="secondary" onClick={app.back}>{t("changeAmount")}</Button> : <Button type="secondary" onClick={() => app.root("sellerHome")}>{t("done")}</Button>}
    >
      {!fixed && !demo.online && <div style={{ alignSelf: "stretch" }}><Alert type="offline">{t("marketOffline")}</Alert></div>}
      <div style={{ alignSelf: "stretch", display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: fixed ? "24px 16px" : "20px 16px", borderRadius: 12, opacity: expired ? 0.35 : 1, border: fixed ? undefined : "1px solid var(--border-subtle)" }}>
        <span className="t-b14sb c-primary">{t("qrFor", { name: "Tamu Segar" })}</span>
        <FakeQr size={fixed ? 200 : 220} seed={n + 11} />
        {fixed ? <span className="t-amount-lg c-primary">RM{rm(amount)}</span> : <span className="t-c12 c-secondary" style={{ textAlign: "center" }}>{t("scanToPayType")}</span>}
      </div>
      {expired ? (
        <Alert type="error">{t("codeExpiredSeller")}</Alert>
      ) : fixed && !paid ? (
        <span className="t-c12sb c-primary" style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", borderRadius: 999, background: "var(--bg-elevated)" }}>
          <Icon name="activity" size={16} />
          {t("codeValid", { t: label })}
        </span>
      ) : null}
      {fixed && <span className="t-c12 c-secondary">{t("oneUse")}</span>}
      {!fixed && (
        <div style={{ alignSelf: "stretch", display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", gap: 8 }}>
            <Button type="secondary" icon="topUp" onClick={() => setCashOpen(true)} style={{ flex: 1, padding: "0 12px" }}>{t("addCashSale")}</Button>
            <Button type="secondary" icon="gift" onClick={() => app.go("sellerVoucher")} style={{ flex: 1, padding: "0 12px" }}>{t("scanVoucher")}</Button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <span className="t-c12sb c-secondary">{t("todaysSalesN", { n: rows.length })}</span>
              <span className="t-b14sb c-primary">RM{rm(rows.reduce((x, r) => x + r.amount, 0))}</span>
            </div>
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
          <Button type="tertiary" onClick={() => app.go("marketSummary")}>{t("seeTodaySummary")}</Button>
          <span className="t-c12 c-secondary" style={{ textAlign: "center" }}>{t("noExpiry")} {t("screenStaysOn")}</span>
        </div>
      )}
      {cashOpen && <CashSheet onClose={() => setCashOpen(false)} />}
    </Screen>
  )
}

export function Received() {
  const app = useApp()
  const { t } = app
  const sale = app.params.sale as Sale
  const online = sale.method === "online"
  const d = splitDate(sale.date, app.lang)
  const at = (date: string) => { const x = splitDate(date, app.lang); return `${x.day}, ${x.time}` }
  const who = sale.buyer.length <= 2 ? t("buyerMasked", { n: sale.buyer }) : sale.buyer
  const done = sale.status === "confirmed"
  const [tab, setTab] = useState(0)
  const synced = shiftDate(sale.date, 52)
  const steps: Step[] = online
    ? [
        { title: t("tlBuyerPaid"), time: at(sale.date), note: t("tlPaidOnlineNote"), state: "done" },
        { title: t("tlInSales"), time: at(sale.date), state: "done" },
        { title: t("tlPaidOut"), note: t("tlPaidOutNote"), state: "todo" },
      ]
    : [
        { title: t("tlBuyerPaid"), time: at(sale.date), note: t("tlBuyerPaidNote"), state: "done" },
        done ? { title: t("tlSynced"), time: at(synced), state: "done" } : { title: t("tlSynced"), note: t("tlWaitSignal"), state: "current" },
        done ? { title: t("tlInSales"), time: at(synced), state: "done" } : { title: t("tlInSales"), state: "todo" },
        { title: t("tlPaidOut"), note: t("tlPaidOutNote"), state: "todo" },
      ]
  return (
    <Screen
      back
      title={t("paymentDetails")}
      actions={<Button type="secondary" icon="share">{t("shareReceipt")}</Button>}
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, textAlign: "center" }}>
        <span className="t-c12 c-secondary">{t("youReceived")}</span>
        <span className="t-amount-lg c-primary">RM{rm(sale.amount)}</span>
        <span className="t-b14 c-secondary">{t("fromName", { name: who })}</span>
      </div>
      <Tabs tabs={[t("progress"), t("detailsTitle")]} active={tab} onChange={setTab} />
      {tab === 0 ? (
        <Timeline steps={steps} />
      ) : (
      <div style={{ display: "flex", flexDirection: "column", background: "var(--bg-surface)", borderRadius: 12, padding: "4px 16px", border: "1px solid var(--border-subtle)" }}>
        <Details
          tight
          rows={[
            [t("receiptNo"), sale.ref ?? "#BL-8241"],
            [t("dateTime"), `${d.day} 2026, ${d.time}`],
            [t("paidBy"), who],
            [t("method"), online ? t("onlineBalance") : t("tapPhones")],
            [t("amount"), <span className="t-amount c-brand">RM{rm(sale.amount)}</span>],
          ]}
        />
      </div>
      )}
    </Screen>
  )
}

/* ---------- payout ---------- */

export function PayoutS() {
  const app = useApp()
  const { t, demo } = app
  const s = useSales()
  const ready = app.sales.ready
  if (ready <= 0)
    return (
      <Screen title={t("payout")} nav="money">
        <IllustrationBox icon="payout" height={220} ring={120} border={false} />
        <Heading title={t("nothingPayout")} text={t("nothingPayoutText")} />
        {s.waiting.length > 0 && <Alert type="offline" title={t("waitingSettle", { a: rm(s.waitingSum) })}>{t("waitingSettleText", { n: s.waiting.length })}</Alert>}
        <Button type="tertiary" onClick={() => app.root("sellerActivity")}>{t("seeWaiting")}</Button>
      </Screen>
    )
  return (
    <Screen
      title={t("payout")}
      nav="money"
      contentStyle={{ padding: "24px 16px" }}
      actions={
        <Button disabled={!demo.online} onClick={() => { app.setSales({ ready: 0 }); app.go("payoutDone", { amount: ready }) }}>
          {t("moveAmount", { a: rm(ready) })}
        </Button>
      }
    >
      <p className="t-b14 c-secondary" style={{ margin: 0 }}>{t("payoutIntro")}</p>
      <Card border={false} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <span className="t-c12 c-secondary">{t("readyToMove")}</span>
          <span className="t-amount-lg c-primary">RM{rm(ready)}</span>
        </div>
        <Tag status="confirmed">{t("ready")}</Tag>
      </Card>
      {s.waiting.length > 0 && (
        <Card border={false} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <span className="t-c12 c-secondary">{t("stillWaitingConfirm")}</span>
            <span className="t-amount c-secondary">RM{rm(s.waitingSum)}</span>
          </div>
          <Tag status="waiting">{t("nPayments", { n: s.waiting.length })}</Tag>
        </Card>
      )}
      {!demo.online && <Alert type="offline" title={t("needInternetMove")}>{t("needInternetMoveText")}</Alert>}
    </Screen>
  )
}

export function PayoutDone() {
  const app = useApp()
  const { t } = app
  return (
    <Centered actions={<Button onClick={() => app.root("sellerHome")}>{t("done")}</Button>}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        <Mark />
        <Heading center size="h3" title={t("payoutOnWay")} text={t("payoutOnWayText")} />
      </div>
      <Details
        rows={[
          [t("transactionId"), "BL-PO-11872"],
          [t("dateTime"), new Date().toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true }).replace(" at", ",")],
          [t("to"), `${sellerForm.bank} •••• ${sellerForm.account.replace(/\D/g, "").slice(-4)}`],
          [t("fee"), "RM0.00"],
          [t("amount"), <span className="t-amount c-primary">RM{rm(Number(app.params.amount ?? 0))}</span>],
        ]}
      />
    </Centered>
  )
}

/* ---------- seller activity ---------- */

export function SellerActivity() {
  const app = useApp()
  const { t } = app
  const [tab, setTab] = useState(0)
  const [filter, setFilter] = useState(0)
  const s = useSales()
  const list = tab === 0 ? s.waiting : app.sales.list.filter((x) => x.status === "confirmed")
  const [range, setRange] = useState<DateRange>({ kind: "thisMonth" })
  const shown = filter === 0 || filter === 1 ? list.filter((x) => inRange(range, parseDate(x.date))) : []
  const loading = useFirstLoad("sellerActivity", app.demo.online)
  if (loading)
    return (
      <Screen title={t("activity")} nav="activity">
        <Tabs tabs={[t("waitingN", { n: s.waiting.length }), t("history")]} active={tab} onChange={setTab} />
        <ListSkeleton rows={4} />
      </Screen>
    )
  return (
    <Screen title={t("activity")} nav="activity">
      <Tabs tabs={[t("waitingN", { n: s.waiting.length }), t("history")]} active={tab} onChange={setTab} />
      <div className="h-scroll" style={{ gap: 8 }}>
        {[t("filterAll"), t("filterSales"), t("filterPayouts"), t("filterRefunds")].map((f, i) => <Chip key={i} grow={false} selected={filter === i} onClick={() => setFilter(i)}>{f}</Chip>)}
      </div>
      <DateFilter value={range} onChange={setRange} />
      {shown.length ? (
        (["today", "yesterday", "older"] as const).map((day) => {
          const items = shown.filter((x) => x.day === day)
          if (!items.length) return null
          return (
            <div key={day} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span className="t-c12sb c-secondary">{day === "today" ? t("today") : day === "yesterday" ? t("yesterday") : splitDate(items[0].date, app.lang).day}</span>
              <List>
                {items.map((x) => {
                  const d = splitDate(x.date, app.lang)
                  return (
                    <TxRow
                      key={x.id}
                      name={x.buyer.length <= 2 ? t("buyerMasked", { n: x.buyer }) : x.buyer}
                      meta={`${d.day}, ${d.time} · ${x.method === "tap" ? t("tapPhones") : x.method === "scan" ? t("scanCode") : t("onlineBalance")}`}
                      amount={`+ RM${rm(x.amount)}`}
                      status={x.status}
                      statusLabel={x.status === "confirmed" ? t("paid") : t("waitingToSync")}
                      onClick={() => app.go("received", { sale: x })}
                    />
                  )
                })}
              </List>
            </div>
          )
        })
      ) : (
        <p className="t-b14 c-secondary" style={{ margin: 0 }}>{tab === 0 ? t("nothingWaiting") : t("nothingHere")}</p>
      )}
      {tab === 0 && <Alert type="info" title={t("sellerWaitTitle")}>{t("sellerWaitText")}</Alert>}
    </Screen>
  )
}
