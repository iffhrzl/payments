import { useEffect, useState } from "react"
import { TODAY, autoTopup, cleanAmount, parseAmount, pocketRefill, rm, useApp } from "../store"
import type { AppState, Tx } from "../store"
import { Heading, Screen } from "../layout"
import { Alert, Button, Card, Chip, Details, Dialog, Segmented, Tag, TextField } from "../ui"
import { BANKS, BankLogo, ExpandOption, PickRow, Row, newRef, nowStamp } from "./buyer"

/* ---------- helpers shared with the demo panel and Top up ---------- */

function whenText(app: AppState, a = autoTopup) {
  const days = app.t("days7").split(",")
  return a.freq === "weekly" ? app.t("everyWeekday", { d: days[a.weekday - 1] }) : app.t("everyMonthDay", { n: a.day })
}

export function autoSummary(app: AppState, a = autoTopup) {
  const bank = BANKS[a.bank].name
  return a.mode === "low"
    ? app.t("autoSummaryLow", { a: rm(a.amount), bank, b: rm(a.below) })
    : app.t("autoSummarySchedule", { a: rm(a.amount), bank, when: whenText(app, a) })
}

/** Short status for rows on Top up and Profile */
export function autoRowText(app: AppState) {
  if (!autoTopup.on) return app.t("autoRowOff")
  if (autoTopup.paused) return app.t("autoPaused")
  return autoTopup.mode === "low" ? app.t("autoRowOnLow", { b: rm(autoTopup.below) }) : app.t("autoRowOn", { a: rm(autoTopup.amount), when: whenText(app) })
}

function nextDate(app: AppState) {
  const d = new Date(TODAY)
  if (autoTopup.freq === "monthly") {
    d.setDate(autoTopup.day)
    if (d <= TODAY) d.setMonth(d.getMonth() + 1)
  } else {
    const want = autoTopup.weekday % 7 // Monday = 1 … Sunday = 0
    do d.setDate(d.getDate() + 1)
    while (d.getDay() !== want)
  }
  return d.toLocaleDateString(app.lang === "ms" ? "ms-MY" : app.lang === "zh" ? "zh-CN" : "en-GB", { day: "numeric", month: "short", year: "numeric" })
}

/** What the server does on schedule. The demo panel calls this to show it happening. */
export function runAutoTopup(app: AppState) {
  const { t } = app
  if (!autoTopup.on || autoTopup.paused) return app.notify({ title: t("autoTurnedOff"), tone: "info", onClick: () => app.go("autoTopup") })
  const bank = BANKS[autoTopup.bank].name
  if (app.demo.autoTopup === "declined") {
    autoTopup.lastFailed = true
    return app.notify({ title: t("autoFailTitle"), body: t("autoFailText", { bank, a: rm(autoTopup.amount) }), tone: "info", onClick: () => app.go("autoTopup") })
  }
  autoTopup.lastFailed = false
  const s = nowStamp()
  const balance = Math.round((app.balance + autoTopup.amount) * 100) / 100
  const tx: Tx = { id: `a${Date.now()}`, kind: "topup", name: t("autoTopupName"), amount: autoTopup.amount, when: s.when.replace("Today, ", ""), day: "today", method: "fpx", bank, auto: true, from: "online", to: "online", status: "confirmed", ref: newRef("BL-TU-"), date: s.date }
  app.setBalance(balance)
  app.setTxs((txs) => [tx, ...txs])
  app.notify({ title: t("autoDoneTitle", { a: rm(autoTopup.amount) }), body: t("autoDoneText", { bank, b: rm(balance) }), onClick: () => app.go("autoTopup") })
}

/** Runs when the phone comes back online: fill the pocket from the online balance */
export function runPocketRefill(app: AppState) {
  const { t } = app
  if (!pocketRefill.on || app.pocket >= pocketRefill.below || app.demo.pocketState === "paused") return
  const need = Math.round((pocketRefill.to - app.pocket) * 100) / 100
  if (app.balance < need) return app.notify({ title: t("refillFailTitle"), body: t("refillFailText", { b: rm(app.balance) }), tone: "info", onClick: () => app.go("autoTopup") })
  const s = nowStamp()
  const tx: Tx = { id: `r${Date.now()}`, kind: "topup", name: t("refillName"), amount: need, when: s.when.replace("Today, ", ""), day: "today", method: "balance", auto: true, from: "online", to: "pocket", status: "confirmed", ref: newRef("BL-TU-"), date: s.date }
  app.setPocket(pocketRefill.to)
  app.setBalance(Math.round((app.balance - need) * 100) / 100)
  app.setTxs((txs) => [tx, ...txs])
  app.notify({ title: t("refillDoneTitle"), body: t("refillDoneText", { a: rm(need), b: rm(pocketRefill.to) }) })
}

/* ---------- auto top-up: set up and manage ---------- */

export function AutoTopup() {
  const app = useApp()
  const [editing, setEditing] = useState(!autoTopup.on || !!app.params.edit)
  return editing ? <AutoSetup onCancel={autoTopup.on ? () => setEditing(false) : undefined} /> : <AutoManage onEdit={() => setEditing(true)} />
}

function AutoSetup({ onCancel }: { onCancel?: () => void }) {
  const app = useApp()
  const { t } = app
  const [d, setD] = useState({ ...autoTopup })
  const [bankPicked, setBankPicked] = useState(autoTopup.on)
  const [open, setOpen] = useState(!autoTopup.on)
  const [amt, setAmt] = useState(d.amount.toFixed(2))
  const a = parseAmount(amt)
  const err = amt && a < 10 ? t("onlineMin") : a > 1000 ? t("onlineMax") : ""
  const short = t("days7short").split(",")
  const ready = bankPicked && a >= 10 && !err
  const draft = { ...d, amount: a }
  return (
    <Screen
      back
      title={t("autoTopup")}
      actions={
        <>
          {ready && <span className="t-c12 c-secondary" style={{ textAlign: "center" }}>{autoSummary(app, draft)}</span>}
          <Button disabled={!ready} onClick={() => app.go("autoTopupApprove", { draft })}>{autoTopup.on ? t("autoSave") : t("autoSetUp")}</Button>
          {onCancel && <Button type="tertiary" onClick={onCancel}>{t("cancel")}</Button>}
        </>
      }
    >
      <Heading title={t("autoTopup")} text={t("autoTopupIntro")} />
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span className="t-c12sb c-primary">{t("autoWhen")}</span>
        <Segmented options={[{ label: t("autoSchedule") }, { label: t("autoLow") }]} active={d.mode === "low" ? 1 : 0} onChange={(i) => setD({ ...d, mode: i ? "low" : "schedule" })} />
      </div>
      {d.mode === "schedule" ? (
        <>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <span className="t-c12sb c-primary">{t("autoHowOften")}</span>
            <div style={{ display: "flex", gap: 8 }}>
              <Chip selected={d.freq === "weekly"} onClick={() => setD({ ...d, freq: "weekly" })}>{t("weekly")}</Chip>
              <Chip selected={d.freq === "monthly"} onClick={() => setD({ ...d, freq: "monthly" })}>{t("monthly")}</Chip>
            </div>
          </div>
          {d.freq === "weekly" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <span className="t-c12sb c-primary">{t("autoWhichDay")}</span>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
                {short.map((s, i) => (
                  <button key={s} type="button" aria-pressed={d.weekday === i + 1} aria-label={t("days7").split(",")[i]} onClick={() => setD({ ...d, weekday: i + 1 })} className="t-c12sb" style={{ height: 40, borderRadius: 8, padding: 0, background: d.weekday === i + 1 ? "var(--bg-brand-subtle)" : "var(--bg-surface)", border: d.weekday === i + 1 ? "1.5px solid var(--border-brand)" : "1px solid var(--border-default)", color: d.weekday === i + 1 ? "var(--text-brand)" : "var(--text-primary)" }}>{s}</button>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <span className="t-c12sb c-primary">{t("autoDayOfMonth")}</span>
              <div style={{ display: "flex", gap: 8 }}>
                {[1, 15, 25, 28].map((n) => <Chip key={n} selected={d.day === n} onClick={() => setD({ ...d, day: n })}>{n}</Chip>)}
              </div>
            </div>
          )}
        </>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span className="t-c12sb c-primary">{t("autoBelowLabel")}</span>
          <div style={{ display: "flex", gap: 8 }}>
            {[20, 50, 100].map((v) => <Chip key={v} selected={d.below === v} onClick={() => setD({ ...d, below: v })}>RM{v}</Chip>)}
          </div>
        </div>
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span className="t-c12sb c-primary">{t("autoAmountLabel")}</span>
        <div style={{ display: "flex", gap: 8 }}>
          {[50, 100, 200].map((v) => <Chip key={v} selected={a === v} onClick={() => setAmt(v.toFixed(2))}>RM{v}</Chip>)}
        </div>
      </div>
      <TextField label={t("orType")} prefix="RM" value={amt} onChange={(v) => setAmt(cleanAmount(v))} inputMode="numeric" error={err || undefined} helper={err ? undefined : t("onlineAmountHint")} />
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span className="t-c12sb c-primary">{t("autoFrom")}</span>
        <ExpandOption icon="fpx" whiteIcon title={t("onlineBanking")} description={t("autoPickBank")} picked={bankPicked ? BANKS[d.bank].name : undefined} open={open} onToggle={() => setOpen(!open)}>
          {BANKS.map((b, i) => <PickRow key={b.id} lead={<BankLogo b={b} />} name={b.name} picked={bankPicked && d.bank === i} onClick={() => { setD({ ...d, bank: i }); setBankPicked(true) }} />)}
        </ExpandOption>
      </div>
      <Alert type="info" title="DuitNow AutoDebit">{t("autoApproveNote")}</Alert>
    </Screen>
  )
}

export function AutoTopupApprove() {
  const app = useApp()
  const { t } = app
  const draft = (app.params.draft ?? autoTopup) as typeof autoTopup
  const bank = BANKS[draft.bank]
  useEffect(() => {
    const id = setTimeout(() => {
      Object.assign(autoTopup, draft, { on: true, paused: false, lastFailed: false })
      app.back()
      app.replace("autoTopup")
      app.notify({ title: t("autoOnTitle"), body: autoSummary(app) })
    }, 2600)
    return () => clearTimeout(id)
  }, [])
  return (
    <Screen title={t("autoTopup")}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, paddingTop: 80, textAlign: "center" }}>
        <span className="spin" style={{ width: 48, height: 48, borderRadius: 24, border: "4px solid var(--bg-brand-subtle)", borderTopColor: "var(--action-primary)" }} />
        <span className="t-h4 c-primary">{t("autoApproveTitle", { bank: bank.app })}</span>
        <span className="t-b14 c-secondary">{t("autoApproveText", { a: rm(draft.amount) })}</span>
      </div>
      <Alert type="info" title={t("dontClose")}>{t("dontCloseText")}</Alert>
    </Screen>
  )
}

function AutoManage({ onEdit }: { onEdit: () => void }) {
  const app = useApp()
  const { t } = app
  const [, render] = useState(0)
  const [ask, setAsk] = useState(false)
  const bank = BANKS[autoTopup.bank]
  const recent = app.txs.filter((x) => x.auto && x.to === "online").slice(0, 3)
  return (
    <Screen
      back
      title={t("autoTopup")}
      actions={
        <>
          <div style={{ display: "flex", gap: 12 }}>
            <Button type="secondary" onClick={onEdit} style={{ flex: 1 }}>{t("autoEdit")}</Button>
            <Button type="secondary" onClick={() => { autoTopup.paused = !autoTopup.paused; render((n) => n + 1) }} style={{ flex: 1 }}>{autoTopup.paused ? t("autoResume") : t("autoPause")}</Button>
          </div>
          <Button type="tertiary" onClick={() => setAsk(true)}><span className="c-danger">{t("autoTurnOff")}</span></Button>
        </>
      }
    >
      {autoTopup.lastFailed && !autoTopup.paused && <Alert type="warning" title={t("autoFailTitle")}>{t("autoFailText", { bank: bank.name, a: rm(autoTopup.amount) })}</Alert>}
      <Card style={{ gap: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span className="t-b16sb c-primary">{t("autoTopup")}</span>
          {autoTopup.paused ? <Tag status="waiting">{t("autoPaused")}</Tag> : <Tag status="confirmed">{t("autoOn")}</Tag>}
        </div>
        <span className="t-b14 c-secondary">{autoTopup.paused ? t("autoPausedText") : autoSummary(app)}</span>
      </Card>
      <Details
        rows={[
          [t("amount"), `RM${rm(autoTopup.amount)}`],
          [t("autoWhenRow"), autoTopup.mode === "low" ? t("autoNextLow", { b: rm(autoTopup.below) }) : whenText(app).replace(/^./, (c) => c.toUpperCase())],
          [t("autoFrom"), <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}><BankLogo b={bank} />{bank.name}</span>],
          ...(autoTopup.mode === "schedule" && !autoTopup.paused ? [[t("autoNext"), nextDate(app)] as [string, string]] : []),
        ]}
      />
      {recent.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span className="t-c12sb c-secondary">{t("autoRecent")}</span>
          {recent.map((x) => <Row key={x.id} tx={x} />)}
        </div>
      )}
      {ask && (
        <Dialog
          title={t("autoTurnOffTitle")}
          onClose={() => setAsk(false)}
          actions={
            <>
              <Button type="danger" onClick={() => { autoTopup.on = false; autoTopup.paused = false; autoTopup.lastFailed = false; app.back(); app.notify({ title: t("autoTurnedOff"), body: t("autoTurnedOffText") }) }}>{t("autoTurnOff")}</Button>
              <Button type="secondary" onClick={() => setAsk(false)}>{t("cancel")}</Button>
            </>
          }
        >
          {t("autoTurnOffText", { bank: bank.name })}
        </Dialog>
      )}
    </Screen>
  )
}
